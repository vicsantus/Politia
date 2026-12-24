import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { canColonial } from '../engine/systems/colonies.ts';
import { crisisOf } from '../engine/systems/crises.ts';
import type { Archetype, GameEvent, GameState, Geometry, Scenario, World } from '../engine/types.ts';
import { playable } from '../engine/unlock.ts';
import type { Clock, FromWorker, PlayerData, SaveMeta, SlotKey, Speed, ToWorker } from '../worker/protocol.ts';
import { CountryCard } from './CountryCard.tsx';
import { CrisisCard } from './CrisisCard.tsx';
import { Action, Diplomacy } from './Diplomacy.tsx';
import { HandoverCard } from './HandoverCard.tsx';
import { emptyLegacy } from '../engine/systems/modern.ts';
import { LENSES, paint, politicalColors, type Lens } from './lenses.ts';
import { WorldMap } from './Map.tsx';
import { PlayerPanel, type Tab } from './PlayerPanel.tsx';
import { HALF, Sheet } from './Sheet.tsx';
import { ARCH, COLONIAL, eventText, fmtDate, NEWS } from './text.ts';

const SPEEDS: Speed[] = [1, 2, 4, 8];
const randomSeed = () => Math.floor(Math.random() * 1e9);
/** Os cenários e por onde se começa em cada um: os soberanos, e as colônias no caminho da independência. */
const SCENARIOS: Record<Scenario, { title: string; about: string; year: number; starts: Archetype[] }> = {
  1771: { title: '1771 — Campanha Completa', about: 'Era 0: economia orgânica e capitalismo mercantil. 34 a 38 entidades.', year: 1771, starts: ['maritimo', 'continental', 'agrario', 'cidade', 'colonia'] },
  1950: { title: '1950 — Guerra Fria', about: 'Dois blocos com a bomba, Bretton Woods e os últimos impérios. 34 a 38 entidades, já com impostos, moeda e gasto social modernos.', year: 1950, starts: ['superCapital', 'superPlano', 'ocidental', 'satelite', 'asiatico', 'semiperiferia', 'oligarquia', 'recente', 'colonia'] },
};
/** Lentes que só fazem sentido a partir de certo ponto do mundo. */
const lensOpen = (id: Lens, { global: g }: World) => (id !== 'petroleo' || g.front >= 3.5) && (id !== 'blocos' || g.conference >= 0);

interface Loaded { seed: number; scenario: Scenario; geometry: Geometry; world: World }

export function App() {
  const worker = useRef<Worker>(null);
  const [data, setData] = useState<Loaded | null>(null);
  const [playerId, setPlayerId] = useState(-1);
  const [clock, setClock] = useState<Clock | null>(null);
  const [handover, setHandover] = useState<GameState['handover']>(null);
  const [events, setEvents] = useState<GameEvent[]>([]);
  const [mine, setMine] = useState<PlayerData>({ queue: [], history: [], quarters: [], legacy: emptyLegacy() });
  const [tab, setTab] = useState<Tab>('pais');
  const [news, setNews] = useState<GameEvent[]>([]); // aviso na tela
  const [saves, setSaves] = useState<Partial<Record<SlotKey, SaveMeta>>>({});
  const [selected, setSelected] = useState(-1);
  const [lens, setLens] = useState<Lens>('politico');
  const [seedText, setSeedText] = useState('');
  const [error, setError] = useState('');
  const [sheet, setSheet] = useState(HALF); // altura do painel no celular: 0 só a alça, 1 cobre o mapa
  const lastSheet = useRef(HALF);
  if (sheet > 0) lastSheet.current = sheet;

  const me = useRef(-1);
  me.current = playerId;
  const side = useRef<HTMLDivElement>(null);
  const seen = useRef(Infinity); // 1º tick ainda não avisado; Infinity = mundo recém-carregado, nada a avisar

  const send = (m: ToWorker) => worker.current?.postMessage(m);
  const newGame = (seed: number, scenario: Scenario = data?.scenario ?? '1771') => {
    setSeedText(String(seed));
    send({ type: 'newGame', seed, scenario });
  };

  useEffect(() => {
    const w = new Worker(new URL('../worker/engine.worker.ts', import.meta.url), { type: 'module' });
    worker.current = w;
    w.onmessage = (e: MessageEvent<FromWorker>) => {
      const m = e.data;
      if (m.type === 'world') {
        setData({ seed: m.seed, scenario: m.scenario, geometry: m.geometry, world: m.world });
        setLens((l) => (lensOpen(l, m.world) ? l : 'politico')); // o mundo novo pode não ter a lente que estava ligada
        setSeedText(String(m.seed));
        setPlayerId(m.playerId);
        setSelected(m.playerId);
        setError('');
        setNews([]);
        seen.current = Infinity;
      } else if (m.type === 'snapshot') {
        setClock(m.clock);
        setHandover(m.handover);
        // O país do jogador muda na secessão e depois de uma anexação; o selecionado pode ter deixado de existir
        const moved = m.playerId !== me.current;
        me.current = m.playerId;
        setPlayerId(m.playerId);
        setSelected((k) => (moved ? m.playerId : m.countries[k]?.alive === false ? -1 : k));
        setEvents(m.events);
        setMine({ queue: m.queue, history: m.history, quarters: m.quarters, legacy: m.legacy });
        const fresh = m.events.filter((e) => e.t >= seen.current && (e.c === me.current || e.other === me.current || e.first || e.kind === 'wave' || e.kind === 'conference' || e.kind === 'bretton' || e.kind === 'bloc' || e.kind === 'nuke' || e.kind === 'strike' || e.kind === 'oil' || e.kind === 'plague') && NEWS.includes(e.kind));
        if (fresh.length) setNews(fresh);
        seen.current = m.clock.tickIndex;
        setData((d) => d && { ...d, world: { ...d.world, countries: m.countries, global: m.global, dip: m.dip, war: m.war, hegemony: m.hegemony, bloc: m.bloc, provinces: m.provinces ?? d.world.provinces } });
      }
      else if (m.type === 'saves') setSaves(m.saves);
      else setError(m.message);
    };
    w.postMessage({ type: 'listSaves' } satisfies ToWorker);
    const seed = randomSeed();
    setSeedText(String(seed));
    w.postMessage({ type: 'newGame', seed, scenario: '1771' } satisfies ToWorker);
    return () => w.terminate();
  }, []);

  useEffect(() => {
    if (!news.length) return;
    const t = setTimeout(() => setNews([]), 6000);
    return () => clearTimeout(t);
  }, [news]);

  const inGame = playerId >= 0, year = clock?.year ?? SCENARIOS[data?.scenario ?? '1771'].year;
  const mineNow = inGame ? data?.world.countries[playerId] : undefined, player = mineNow?.alive ? mineNow : undefined; // anexado: só o card da escolha
  const crisis = crisisOf(player), waiting = !!crisis || !!handover;
  const foreign = selected >= 0 && selected !== playerId; // tocar no mar (−1) volta ao painel do jogador

  // Atalhos: espaço pausa/continua; 1–4 escolhem a velocidade
  useEffect(() => {
    if (!inGame) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input, textarea, select')) return;
      if (e.code === 'Space') {
        e.preventDefault();
        if (!waiting) send({ type: clock?.running ? 'pause' : 'play' });
      } else if (/^[1-4]$/.test(e.key)) send({ type: 'speed', speed: SPEEDS[Number(e.key) - 1] });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [inGame, clock?.running, waiting]);

  const legend = useMemo(
    () => (data ? paint(lens, data.world, politicalColors(data.world, data.geometry), data.seed, year).legend : []),
    [data, lens, year],
  );

  const select = (id: number) => {
    setSelected(id);
    if (id >= 0) setSheet((h) => h || lastSheet.current);
  };

  return (
    <div className="app">
      <header className="topbar">
        <strong className="brand">Politia</strong>
        {inGame && clock && (
          <>
            <span className="date" aria-live="polite">{fmtDate(clock.year, clock.month)}</span>
            <button className="primary" disabled={waiting} onClick={() => send({ type: clock.running ? 'pause' : 'play' })} aria-label={clock.running ? 'Pausar' : 'Continuar'}>
              {clock.running ? '❚❚' : '▶'}
            </button>
            <div className="speeds" role="group" aria-label="Velocidade">
              {SPEEDS.map((s) => (
                <button key={s} aria-pressed={clock.speed === s} onClick={() => send({ type: 'speed', speed: s })}>
                  {s}×
                </button>
              ))}
            </div>
            <span className="spacer" />
            <button onClick={() => send({ type: 'save' })}>Salvar</button>
            <button disabled={!saves.slot1} onClick={() => send({ type: 'load', slot: 'slot1' })}>Carregar</button>
            <button onClick={() => (send({ type: 'pause' }), newGame(randomSeed()))}>Novo jogo</button>
          </>
        )}
      </header>

      <main className="main" style={{ '--sheet': sheet } as CSSProperties}>
        {data ? (
          <div className="map-area">
            <WorldMap seed={data.seed} year={year} geometry={data.geometry} world={data.world} lens={lens} selected={selected} focus={selected >= 0 ? selected : playerId} onSelect={select} />
            <div className="lenses" role="group" aria-label="Lente do mapa">
              {LENSES.filter((l) => lensOpen(l.id, data.world)).map((l) => (
                <button key={l.id} aria-pressed={lens === l.id} onClick={() => setLens(l.id)}>
                  {l.label}
                </button>
              ))}
            </div>
            <div className="notice" role="status">
              {news.map((e, i) => (
                <p key={i}>{eventText(e, data.world.countries[e.c].name, data.world.countries[e.other ?? -1]?.name)}</p>
              ))}
            </div>
            {legend.length > 0 && (
              <ul className="legend">
                {legend.map((l) => (
                  <li key={l.label}>
                    <span className="swatch" style={{ background: l.color }} />
                    {l.label}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : (
          <p className="loading">Gerando o mundo…</p>
        )}

        <Sheet height={sheet} onHeight={setSheet} body={side}>
          {error && <p className="error" role="alert">{error}</p>}
          {!inGame && data && (
            <section className="card">
              <h2>Novo jogo</h2>
              <div role="group" aria-label="Cenário">
                {(Object.keys(SCENARIOS) as Scenario[]).map((k) => (
                  <button key={k} type="button" className="scenario" aria-pressed={data.scenario === k} onClick={() => data.scenario !== k && newGame(data.seed, k)}>
                    <strong>{SCENARIOS[k].title}</strong>
                    <span className="muted">{SCENARIOS[k].about}</span>
                  </button>
                ))}
              </div>
              <form
                className="seed"
                onSubmit={(e) => {
                  e.preventDefault();
                  const n = Number(seedText);
                  if (Number.isInteger(n) && n >= 0) newGame(n);
                  else setError('A semente deve ser um número inteiro ≥ 0.');
                }}
              >
                <label>
                  Semente
                  <input inputMode="numeric" value={seedText} onChange={(e) => setSeedText(e.target.value)} />
                </label>
                <button type="submit">Gerar</button>
                <button type="button" onClick={() => newGame(randomSeed())}>Aleatória</button>
              </form>
              {(saves.slot1 || saves.auto) && (
                <div className="continue">
                  {(['slot1', 'auto'] as SlotKey[]).map((k) =>
                    saves[k] ? (
                      <button key={k} onClick={() => send({ type: 'load', slot: k })}>
                        Continuar{k === 'auto' ? ' (automático)' : ''}: {saves[k]!.country}, {fmtDate(saves[k]!.year, saves[k]!.month)}
                      </button>
                    ) : null,
                  )}
                </div>
              )}
              <p className="muted">Escolha um país na lista ou tocando no mapa. Uma colônia começa sem governo próprio: o jogo dela é conquistar ou negociar a independência.</p>
              {selected >= 0 && !playable(data.world.countries[selected]) && <p className="muted">{data.world.countries[selected].name} é uma fronteira sem Estado: não há quem governar.</p>}
              {selected >= 0 && playable(data.world.countries[selected]) && (
                <button
                  className="primary wide"
                  onClick={() => {
                    send({ type: 'choose', playerId: selected });
                    setPlayerId(selected);
                  }}
                >
                  Começar com {data.world.countries[selected].name}
                </button>
              )}
              <div className="country-list">
                {SCENARIOS[data.scenario].starts.map((a) => (
                  <div key={a}>
                    <h3>{a === 'colonia' ? 'Colônia (modo independência)' : ARCH[a]}</h3>
                    {data.world.countries
                      .filter((c) => c.archetype === a)
                      .map((c) => (
                        <button key={c.id} aria-pressed={selected === c.id} onClick={() => setSelected(c.id)}>
                          {c.name}
                        </button>
                      ))}
                  </div>
                ))}
              </div>
            </section>
          )}
          {data && player && clock && !foreign && (
            <PlayerPanel
              view={{ seed: data.seed, scenario: data.scenario, world: data.world, clock, c: player, data: mine }}
              events={events}
              tab={tab}
              onTab={(t) => (setTab(t), side.current?.scrollTo(0, 0))}
              onOrder={(body) => send({ type: 'command', body })}
              onSelect={select}
            />
          )}
          {data && player && clock && foreign && player.pol && data.world.countries[selected].pol && (
            <Diplomacy view={{ seed: data.seed, scenario: data.scenario, world: data.world, clock, c: player, data: mine }} other={data.world.countries[selected]} onOrder={(body) => send({ type: 'command', body })} />
          )}
          {data && player?.pol && clock && foreign && data.world.countries[selected].archetype === 'fronteira' && (
            <section className="card" aria-label="Colonizar">
              <ul className="orders">
                <Action {...COLONIAL.colonize} lock={canColonial({ seed: data.seed, tickIndex: clock.tickIndex, year: clock.year, world: data.world }, player, 'colonize', data.world.countries[selected])} when={mine.queue.find((q) => q.kind === 'colonial' && q.action === 'colonize' && q.target === selected)?.tickIndex} onClick={() => send({ type: 'command', body: { kind: 'colonial', action: 'colonize', target: selected } })} />
              </ul>
            </section>
          )}
          {data && foreign && <CountryCard world={data.world} id={selected} seed={data.seed} year={year} />}
          {player && foreign && (
            <button className="wide" onClick={() => setSelected(playerId)}>
              Voltar para {player.name}
            </button>
          )}
        </Sheet>
      </main>
      {crisis && player && data && clock && (
        <CrisisCard
          key={`${crisis.id}-${crisis.opened}`}
          world={data.world}
          year={clock.year}
          country={player}
          onChoose={(option) => send({ type: 'command', body: { kind: 'crisisChoice', option } })}
        />
      )}
      {handover && data && <HandoverCard world={data.world} handover={handover} onChoose={(countryId) => send({ type: 'command', body: { kind: 'chooseCountry', countryId } })} />}
    </div>
  );
}
