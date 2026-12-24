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
import { dbGet, dbPut } from './db.ts';
import type { FromWorker, SaveMeta, SlotKey, Speed, ToWorker } from './protocol.ts';

const MS_PER_MONTH = 2000; // em 1× (docs/specs/ritmo.md)
const SLOTS: SlotKey[] = ['slot1', 'auto'];

let state: GameState | null = null;
let queue: Command[] = [];
let running = false;
/** Estado do ▶ quando a crise do jogador, ou a perda do país, pausou o jogo: a escolha retoma só se ele estava rodando. */
let wasRunning = false;
let speed: Speed = 1;
let timer: ReturnType<typeof setTimeout> | undefined;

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
  step(state, takeDue(queue, state.tickIndex));
  if (state.playerId !== playerId || state.handover || ruled() !== free) queue = []; // as ordens eram do país antigo, ou do governo que ele tinha
  if (pending()) {
    wasRunning = running;
    running = false; // crise do jogador ou país perdido: pausa até a escolha
  }
  if (state.month === 1) void save('auto');
  postClock(state.month === 2); // janeiro acabou de rodar e mexeu nas províncias
  schedule();
}

async function save(slot: SlotKey) {
  if (!state) return;
  const meta: SaveMeta = { year: state.year, month: state.month, seed: state.seed, country: state.world.countries[state.playerId]?.name ?? '', savedAt: Date.now() };
  await dbPut(slot, { meta, data: serialize(state), queue }); // a fila tem ordens que só valem no próximo trimestre
  await listSaves();
}

async function listSaves() {
  const saves: Partial<Record<SlotKey, SaveMeta>> = {};
  for (const k of SLOTS) {
    const v = await dbGet<{ meta: SaveMeta }>(k);
    if (v) saves[k] = v.meta;
  }
  post({ type: 'saves', saves });
}

async function handle(m: ToWorker) {
  switch (m.type) {
    case 'newGame':
      running = wasRunning = false;
      queue = [];
      state = (m.scenario === '1950' ? newGame1950 : newGame1771)(m.seed);
      postWorld(state);
      break;
    case 'choose':
      if (!state) return;
      state.playerId = m.playerId; // a UI já tem o mundo; só registra a escolha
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
      await save('slot1');
      return;
    case 'load': {
      const v = await dbGet<{ data: string; queue?: Command[] }>(m.slot);
      if (!v) return post({ type: 'error', message: 'Nenhum jogo salvo nesse espaço.' });
      running = wasRunning = false; // save com crise pendente começa pausado e não retoma sozinho
      state = deserialize(v.data);
      queue = v.queue ?? []; // saves da 2b não tinham fila
      postWorld(state);
      break;
    }
    case 'listSaves':
      await listSaves();
      return;
  }
  postClock();
  schedule();
}

self.onmessage = (e: MessageEvent<ToWorker>) => handle(e.data).catch((err) => post({ type: 'error', message: String(err?.message ?? err) }));
