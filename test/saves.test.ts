// Saves por partida: o worker de verdade, com IndexedDB e postMessage em memória.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { newGame1771 } from '../src/engine/gen/world1771.ts';
import { serialize } from '../src/engine/save.ts';
import type { FromWorker, SaveMeta, ToWorker } from '../src/worker/protocol.ts';
import { fakeIdb } from './fakeIdb.ts';

/** Um aparelho: liga o worker sobre o banco dado e devolve como falar com ele. */
async function boot(db = fakeIdb()) {
  const out: FromWorker[] = [], scope: { onmessage?: (e: { data: ToWorker }) => void } = {};
  vi.resetModules();
  vi.stubGlobal('self', scope);
  vi.stubGlobal('postMessage', (m: FromWorker) => out.push(structuredClone(m)));
  vi.stubGlobal('indexedDB', db.indexedDB);
  await import('../src/worker/engine.worker.ts');
  const last = <T extends FromWorker['type']>(type: T) => out.filter((m) => m.type === type).at(-1) as Extract<FromWorker, { type: T }>;
  /** Envia e espera a resposta do tipo pedido. */
  const ask = async <T extends FromWorker['type']>(m: ToWorker, type: T) => {
    const n = out.filter((x) => x.type === type).length;
    scope.onmessage!({ data: m });
    await vi.waitFor(() => expect(out.filter((x) => x.type === type).length).toBeGreaterThan(n), { timeout: 5000, interval: 5 });
    return last(type);
  };
  const start = async (seed: number, playerId = 0) => (await ask({ type: 'newGame', seed, scenario: '1771' }, 'snapshot'), (await ask({ type: 'choose', playerId }, 'saves')).saves);
  return { db, out, ask, last, start, tell: (m: ToWorker) => scope.onmessage!({ data: m }) };
}
const games = (saves: SaveMeta[]) => new Set(saves.map((m) => m.game)).size;
afterEach(() => vi.unstubAllGlobals());

describe('saves por partida', () => {
  it('começar uma partida já a grava, e duas partidas não se sobrescrevem', async () => {
    const w = await boot();
    const [first] = await w.start(1);
    expect(first).toMatchObject({ auto: true, seed: 1, year: 1771, scenario: '1771' });
    const saves = await w.start(2, 3);
    expect(games(saves)).toBe(2);
    expect(saves.map((m) => m.seed)).toEqual([2, 1]); // do mais recente ao mais antigo
  });

  it('Salvar guarda um ponto novo a cada vez; o automático é um só, e só regrava se algo mudou', async () => {
    const w = await boot();
    await w.start(1);
    expect((await w.ask({ type: 'save' }, 'saves')).saved).toBe(true);
    const { saves } = await w.ask({ type: 'save' }, 'saves');
    expect(saves.map((m) => m.auto).sort()).toEqual([false, false, true]);
    expect(games(saves)).toBe(1);
    const n = w.out.length;
    w.tell({ type: 'save', auto: true }); // nada mudou: não grava nem responde
    await new Promise((r) => setTimeout(r, 100));
    expect(w.out.length).toBe(n);
  });

  it('carregar restaura a partida e a fila de ordens, com o jogo parado', async () => {
    const w = await boot();
    await w.start(1, 2);
    await w.ask({ type: 'command', body: { kind: 'setLever', lever: 'customs', value: 7 } }, 'snapshot');
    const id = (await w.ask({ type: 'save' }, 'saves')).saves[0].id;
    await w.start(2);
    const snap = await w.ask({ type: 'load', id }, 'snapshot');
    expect(w.last('world')).toMatchObject({ seed: 1, playerId: 2 });
    expect(snap.queue).toMatchObject([{ lever: 'customs', value: 7 }]);
    expect(snap.clock.running).toBe(false);
  });

  it('voltar a um ponto antigo não apaga o que a partida já tinha avançado', async () => {
    const w = await boot();
    await w.start(1);
    const old = (await w.ask({ type: 'save' }, 'saves')).saves.find((m) => !m.auto)!.id;
    const order = (value: number) => w.ask({ type: 'command', body: { kind: 'setLever', lever: 'customs', value } }, 'snapshot');
    await order(7);
    await w.ask({ type: 'load', id: old }, 'world'); // guarda o jogo de agora no automático antes de sair
    await order(9);
    const { saves } = await w.ask({ type: 'save', auto: true }, 'saves');
    const kept = saves.map((m) => (w.db.box.stores.saves.get(m.id) as { queue: { value: number }[] }).queue[0]?.value);
    expect(kept.sort()).toEqual([7, 9, undefined]);
  });

  it('reabrir o próprio automático guarda antes o jogo de agora', async () => {
    const w = await boot();
    const [auto] = await w.start(1);
    await w.ask({ type: 'command', body: { kind: 'setLever', lever: 'customs', value: 7 } }, 'snapshot');
    expect((await w.ask({ type: 'load', id: auto.id }, 'snapshot')).queue).toEqual([]);
    await w.ask({ type: 'command', body: { kind: 'setLever', lever: 'customs', value: 9 } }, 'snapshot');
    expect((await w.ask({ type: 'save', auto: true }, 'saves')).saves).toHaveLength(2);
  });

  it('o legado é da partida: não passa para o jogo novo nem para o carregado', async () => {
    const w = await boot();
    await w.start(1);
    const { id } = (await w.ask({ type: 'save' }, 'saves')).saves.find((m) => !m.auto)!;
    const body = w.db.box.stores.saves.get(id) as { data: string }, s = JSON.parse(body.data);
    s.legacy.got = [{ id: 'democracy', year: 1948 }];
    body.data = JSON.stringify(s);
    expect((await w.ask({ type: 'load', id }, 'snapshot')).legacy.got).toHaveLength(1);
    const [other] = await w.start(2);
    expect(w.last('snapshot').legacy.got).toEqual([]);
    await w.ask({ type: 'load', id }, 'snapshot');
    expect((await w.ask({ type: 'load', id: other.id }, 'snapshot')).legacy.got).toEqual([]);
  });

  it('apagar tira o save da lista e do aparelho', async () => {
    const w = await boot();
    const [m] = await w.start(1);
    expect((await w.ask({ type: 'delete', ids: [m.id] }, 'saves')).saves).toEqual([]);
    expect(w.db.box.stores.saves.size).toBe(0);
    expect((await w.ask({ type: 'load', id: m.id }, 'error')).message).toBe('Esse save não existe mais.');
  });

  it('os saves da versão anterior continuam no lugar, na mesma partida, e carregam', async () => {
    const s = newGame1771(5);
    s.playerId = 1;
    const meta = { year: 1998, month: 3, seed: 5, country: 'Lorgois', savedAt: 10 }, data = serialize(s);
    const db = fakeIdb(1, { saves: new Map<string, unknown>([['auto', { meta: { ...meta, month: 1, savedAt: 5 }, data, queue: [] }], ['slot1', { meta, data }]]) });
    const w = await boot(db), { saves } = await w.ask({ type: 'listSaves' }, 'saves');
    expect(saves.map((m) => m.id)).toEqual(['slot1', 'auto']);
    expect(games(saves)).toBe(1);
    expect(saves[0]).toMatchObject({ country: 'Lorgois', scenario: '1771', size: data.length });
    expect((await w.ask({ type: 'load', id: 'slot1' }, 'snapshot')).playerId).toBe(1);
    expect([...db.box.stores.saves.keys()]).toEqual(['auto', 'slot1']);
  });

  it('sem espaço no aparelho: avisa, deixa jogar e não abandona a partida atual', async () => {
    const w = await boot();
    await w.ask({ type: 'newGame', seed: 1, scenario: '1771' }, 'snapshot');
    w.db.box.full = true;
    expect((await w.ask({ type: 'choose', playerId: 0 }, 'error')).message).toBe('Não foi possível salvar a partida: sem espaço');
    expect(w.last('snapshot').playerId).toBe(0);
    const worlds = w.out.filter((m) => m.type === 'world').length;
    await w.ask({ type: 'newGame', seed: 2, scenario: '1771' }, 'error');
    expect(w.out.filter((m) => m.type === 'world')).toHaveLength(worlds);
  });
});
