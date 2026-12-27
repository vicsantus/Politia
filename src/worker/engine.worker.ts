/// <reference lib="webworker" />
// Segura o estado do jogo. O ritmo em tempo real fica aqui: o motor nunca lê relógio.
import { dropStale, issue, takeDue, type Command } from '../engine/commands.ts';
import { CRISES } from '../engine/content/crises.ts';
import { generateGeography } from '../engine/gen/geography.ts';
import { newGame1771 } from '../engine/gen/world1771.ts';
import { newGame1950 } from '../engine/gen/world1950.ts';
import { deserialize, serialize } from '../engine/save.ts';
import { crisisOf, resolveCrisis } from '../engine/systems/crises.ts';
import { chooseCountry } from '../engine/systems/territory.ts';
import { step } from '../engine/tick.ts';
import type { GameState } from '../engine/types.ts';
import { dropSaves, getSave, listMetas, putSave } from './db.ts';
import type { FromWorker, SaveMeta, Speed, ToWorker } from './protocol.ts';

const MS_PER_MONTH = 2000; // em 1× (docs/specs/ritmo.md)

let state: GameState | null = null;
let queue: Command[] = [];
let running = false;
/** Estado do ▶ quando a crise do jogador, ou a perda do país, pausou o jogo: a escolha retoma só se ele estava rodando. */
let wasRunning = false;
let speed: Speed = 1;
let timer: ReturnType<typeof setTimeout> | undefined;
/** Partida em jogo, e o save automático dela. Vazios até o jogador escolher um país. */
let game = '', autoId = '';
/** Algo mudou desde o último save. */
let dirty = false;

/** Fronteiras que a tela já tem (Global.borderVersion). */
let sentBorders = -1;

const post = (m: FromWorker) => postMessage(m);
/** A paz e a secessão mudam o mapa em qualquer mês, e também entre dois ticks, na escolha de uma crise. */
function postClock(map = false) {
  if (!state) return;
  const { borderVersion } = state.world.global, moved = map || borderVersion !== sentBorders;
  sentBorders = borderVersion;
  post({
    type: 'snapshot',
    clock: { tickIndex: state.tickIndex, year: state.year, month: state.month, running, speed },
    playerId: state.playerId,
    handover: state.handover,
    countries: state.world.countries,
    global: state.world.global,
    dip: state.world.dip,
    war: state.world.war,
    hegemony: state.world.hegemony,
    bloc: state.world.bloc,
    comecon: state.world.comecon,
    ...(moved && { provinces: state.world.provinces }),
    events: state.events,
    queue,
    history: state.history,
    quarters: state.quarters,
    legacy: state.legacy,
  });
}
const pending = () => !!state?.handover || !!crisisOf(state?.world.countries[state.playerId]);
/** O país do jogador tem governo próprio, ou é uma dependência. */
const ruled = () => !!state?.world.countries[state.playerId]?.pol;
function postWorld(s: GameState) {
  sentBorders = s.world.global.borderVersion;
  post({ type: 'world', seed: s.seed, scenario: s.scenario, playerId: s.playerId, geometry: generateGeography(s.seed).geometry, world: s.world });
}
/** Depois de uma resposta do jogador: retoma se o jogo rodava e nada mais espera por ele. */
function resume() {
  running = wasRunning && !pending();
  if (!pending()) wasRunning = false;
}

function schedule() {
  clearTimeout(timer);
  if (running && state) timer = setTimeout(tick, MS_PER_MONTH / speed);
}

function tick() {
  if (!state) return;
  const { playerId } = state, free = ruled();
  dirty = true;
  step(state, takeDue(queue, state.tickIndex));
  if (state.playerId !== playerId || state.handover || ruled() !== free) queue = []; // as ordens eram do país antigo, ou do governo que ele tinha
  if (pending()) {
    wasRunning = running;
    running = false; // crise do jogador ou país perdido: pausa até a escolha
  }
  if (state.month === 1) save(true).catch(fail);
  postClock(state.month === 2); // janeiro acabou de rodar e mexeu nas províncias
  schedule();
}

const newId = () => `${game}/${crypto.randomUUID()}`;
/** O estado é copiado na chamada, antes de qualquer espera: o jogo pode seguir, ou ser trocado, enquanto o aparelho grava. */
async function save(auto: boolean) {
  if (!state || !game || (auto && !dirty)) return;
  const data = serialize(state), id = auto ? autoId : newId();
  const meta: SaveMeta = { id, game, auto, scenario: state.scenario, year: state.year, month: state.month, seed: state.seed, country: state.world.countries[state.playerId]?.name ?? '', savedAt: Date.now(), size: data.length };
  dirty = false;
  try {
    await putSave(meta, { data, queue: [...queue] }); // a fila tem ordens que só valem no próximo trimestre
  } catch (err) {
    dirty = true;
    throw new Error(`Não foi possível salvar a partida: ${(err as Error)?.message ?? err}`);
  }
  await listSaves(!auto);
}

async function listSaves(saved = false) {
  post({ type: 'saves', saves: (await listMetas()).sort((a, b) => b.savedAt - a.savedAt), saved });
}

/** Antes de trocar de partida: para o relógio e guarda a atual. Se não der para gravar, a troca não acontece. */
async function leave() {
  running = wasRunning = false;
  clearTimeout(timer);
  await save(true);
}

async function handle(m: ToWorker) {
  switch (m.type) {
    case 'newGame':
      await leave();
      game = autoId = '';
      queue = [];
      state = (m.scenario === '1950' ? newGame1950 : newGame1771)(m.seed);
      postWorld(state);
      break;
    case 'choose':
      if (!state) return;
      state.playerId = m.playerId; // a UI já tem o mundo; só registra a escolha
      game = crypto.randomUUID();
      autoId = newId();
      dirty = true;
      save(true).catch(fail); // sem esperar: um aparelho que não grava ainda deixa jogar
      break;
    case 'play':
      running = !pending(); // com crise aberta, só a escolha retoma
      break;
    case 'pause':
      running = false;
      break;
    case 'speed':
      speed = m.speed;
      break;
    case 'command': {
      const c = state?.world.countries[state.playerId];
      if (!state || !c) return;
      dirty = true;
      if (m.body.kind === 'chooseCountry') {
        if (!chooseCountry(state, m.body.countryId)) return;
        queue = [];
        resume();
        break;
      }
      if (m.body.kind !== 'crisisChoice') {
        issue(queue, m.body, state.tickIndex, c.policy.rates);
        return void postClock(); // sem schedule(): ele reinicia o mês, e clicar em −/+ travaria o relógio
      }
      // A escolha vale na hora, entre dois ticks (mesmo pausado): o card fecha no próximo snapshot
      const before = { ...c.policy.rates }, crisis = crisisOf(c), bread = !!crisis && !!CRISES[crisis.id].options[m.body.option]?.bread, free = ruled();
      if (!resolveCrisis(state, m.body.option)) return;
      queue = state.handover || ruled() !== free ? [] : dropStale(queue, before, c.policy.rates, bread); // uma paz aceita pode ter custado o país
      resume();
      break;
    }
    case 'save':
      return save(!!m.auto);
    case 'load': {
      const v = await getSave(m.id), meta = (await listMetas()).find((x) => x.id === m.id);
      if (!v || !meta) return post({ type: 'error', message: 'Esse save não existe mais.' });
      const next = deserialize(v.data); // antes de largar a partida atual: um save ilegível não a derruba
      const rewind = m.id === autoId && dirty; // volta ao próprio automático, que leave() vai regravar com o jogo de agora
      await leave(); // save com crise pendente começa pausado e não retoma sozinho
      state = next;
      queue = v.queue ?? [];
      game = meta.game;
      // De um ponto do passado, o automático recomeça ao lado: regravar o antigo apagaria o que a partida já tinha avançado
      autoId = meta.auto && !rewind ? meta.id : newId();
      dirty = false;
      postWorld(state);
      break;
    }
    case 'leave':
      await leave();
      postClock();
      return post({ type: 'left' });
    case 'delete':
      await dropSaves(m.ids);
      return listSaves();
    case 'listSaves':
      return listSaves();
  }
  postClock();
  schedule();
}

const fail = (err: unknown) => post({ type: 'error', message: String((err as Error)?.message ?? err) });
self.onmessage = (e: MessageEvent<ToWorker>) => handle(e.data).catch(fail);
