import { initIndustry } from './economy/industry.ts';
import { NO_INDUSTRY } from './economy/organic.ts';
import { initSfc } from './economy/sfc.ts';
import { SERIES, shown, VALUE, type Series } from './explain.ts';
import { generateGeography } from './gen/geography.ts';
import { addFinance, addSociety, initColonies, initPolitics, newGame1771 } from './gen/world1771.ts';
import { isSeen } from './observed.ts';
import { mulberry32 } from './rng.ts';
import { emptyDip } from './systems/diplomacy.ts';
import { COALITION, target, weigh } from './systems/groups.ts';
import { emptyHegemony } from './systems/hegemony.ts';
import { initIdeology } from './systems/ideology.ts';
import { traits } from './systems/leaders.ts';
import { initCulture } from './systems/society.ts';
import { emptyMil, empireAccounts, fillHistory, inCivilWar, initInstitutions } from './systems/state.ts';
import { emptyWar } from './systems/war.ts';
import { SCHEMA_VERSION, type Country, type GameState, type World } from './types.ts';
import { trading } from './systems/trade.ts';
import { sovereign, type Ctx } from './unlock.ts';

/** Campos da decolagem (3a), todos em zero: o produto do save não muda. */
function addIndustry(w: World) {
  w.global.mach = 0;
  for (const c of w.countries) {
    c.era = 0;
    c.policy.rates.canals = 0;
    if (c.policy.target) c.policy.target.canals = 0;
    c.fiscal.spending.canals = 0;
    Object.assign(c.econ, NO_INDUSTRY);
  }
  initIndustry(w);
}

/** Campos da sociedade (3b). PIB, salário e urbanização do save não mudam; a TFR passa a explicar o crescimento que ele tinha. */
function addPeople(w: World, seed: number) {
  for (const c of w.countries) {
    c.policy.rates.schools = 0;
    if (c.policy.target) c.policy.target.schools = 0;
    c.fiscal.spending.schools = 0;
    c.econ.enclosure = 0;
    c.econ.enclosing = 'free';
  }
  addSociety(w, generateGeography(seed).geometry.centroids, seed);
}

/**
 * Crédito, setor externo e IR (3c), depois da sociedade. PIB, salário e dívida do save não mudam. Roda uma vez, na primeira
 * migração que precisa: receita, grupos e Ψ leem estes campos.
 */
function addSfc(s: Ctx) {
  if (s.world.countries[0].sfc) return;
  addDiplomacy(s);
  for (const c of s.world.countries) {
    for (const r of [c.policy.rates, c.policy.target, c.fiscal.revenue, ...(c.fiscal.ratesHist ?? [])]) if (r) r.income = 0; // a v3 não tem meta nem histórico
  }
  addFinance(s);
}

/**
 * Integridade, cultura e censura (4a), depois do crédito. Receita, PIB e dívida do save não mudam. Roda uma vez, na primeira
 * migração que precisa: vazamento, grupos e Ψ leem estes campos.
 */
function addInstitutions(w: World) {
  if (w.countries[0].fiscal.iq !== undefined) return;
  for (const c of w.countries) {
    initInstitutions(c, true);
    if (c.policy.target) c.policy.target.censorship = c.policy.rates.censorship; // a v3 ainda não tem meta
    initCulture(c);
  }
}

/** Traços do líder e prazos políticos (4b), com rng próprio. Eixos, PIB, receita e dívida não mudam: o rótulo se ajusta no primeiro tick. A v3 já os ganha em initPolitics. */
function addRegimes(w: World, seed: number) {
  const r = mulberry32((seed ^ 0x6c8e9cf5) >>> 0);
  for (const c of w.countries) {
    if (!c.pol || c.pol.lastCoup !== undefined) continue;
    Object.assign(c.pol.leader, traits(r, c, false));
    Object.assign(c.pol, { lastCoup: -1, reformWindowUntil: -1, juntaSince: -1, suffrageUntil: -1, groomed: false });
  }
}

/**
 * Ideologia, habilidades e planificação (4c). Todo governante de save antigo é conservador, como em 1771; nada do que existia muda.
 * Roda antes de qualquer conta com grupos, confiança ou Ψ, que leem as habilidades.
 */
function addIdeologies(w: World) {
  for (const c of w.countries) {
    c.econ.plan ??= null;
    c.fiscal.spending.plan ??= 0;
    if (!c.pol) continue;
    c.pol.leader.ideology ??= 'conservatism';
    c.pol.ideo ??= initIdeology(c);
  }
}

/**
 * Diplomacia, portos, propaganda e o crédito das colônias (5a). O mundo começa sem pactos nem rivais, como em 1771, e nada do que existia muda
 * nos soberanos. O crédito das colônias nasce parado na meta. Pode rodar mais de uma vez.
 */
function addDiplomacy(s: Ctx) {
  s.world.global.borderVersion ??= 0;
  s.world.dip ??= emptyDip();
  for (const c of s.world.countries) {
    c.econ.closedPorts ??= false;
    for (const r of [c.policy.rates, c.policy.target, c.fiscal.spending]) if (r) r.propaganda ??= 0;
    if (c.soc) (c.soc.migRate ??= 0), (c.soc.brainDrain ??= 0);
    if (!c.sfc || c.sfc.access !== undefined) continue;
    if (trading(c) && !sovereign(c)) initSfc(s, c);
    else Object.assign(c.sfc, { remit: 0, access: 1 });
  }
}

/**
 * Guerra e Estados que morrem (5b): todos vivos e em paz. Roda antes das outras etapas, que já perguntam quem está vivo. Numa guerra civil em
 * curso, o começo é o mês da carga: sem isso ela poderia rachar o país no primeiro tick. Pode rodar mais de uma vez.
 */
function addWar(s: any) {
  s.world.war ??= emptyWar();
  s.handover ??= null;
  for (const c of s.world.countries as Country[]) {
    c.alive ??= true;
    c.mil ??= emptyMil();
    c.fiscal.spending.campaign ??= 0;
    c.fiscal.spending.reparations ??= 0;
    if (c.soc) c.soc.civilWarSince ??= inCivilWar(c) ? s.tickIndex : -1;
  }
}

/**
 * Impérios e hegemonia (5c): as colônias de hoje ganham desejo de independência e tributo, e o mundo começa sem hegêmona. Roda antes das outras etapas,
 * que já somam o tributo à receita. Pode rodar mais de uma vez.
 */
function addColonies(w: World) {
  w.global.abolitionPressure ??= 0.05;
  w.hegemony ??= emptyHegemony();
  for (const c of w.countries) {
    c.fiscal.colonialRev ??= 0;
    c.fiscal.spending.empire ??= 0;
    c.freeing ??= false;
  }
  if (w.countries[0].col === undefined) initColonies(w);
}

/** Séries que cada versão guardava: cada passo acrescenta só as dele. */
const SERIES_V7 = SERIES.slice(0, 11), SERIES_V8 = SERIES.slice(0, 15);

/** Migrações: chave = versão de origem; cada uma leva à versão seguinte. */
const migrations: Record<number, (s: any) => any> = {
  // v1/v2 não tinham dinâmica: regenera pela semente em 1771-01. O gerador v3 sorteia em outra ordem,
  // então a mesma semente dá outro mundo e o jogador volta para a escolha de país.
  1: (s) => newGame1771(s.seed),
  2: (s) => newGame1771(s.seed),
  // v3 → v4: mantém a partida e acrescenta a política da 2b (mesmo rng do gerador)
  3: (s) => {
    // initPolitics lê a indústria, a sociedade e o crédito: sem os campos, pesos e Ψ viram NaN
    addIndustry(s.world);
    addPeople(s.world, s.seed);
    addSfc(s);
    addInstitutions(s.world);
    for (const c of s.world.countries) {
      c.fiscal.legalRatio = 15.5;
      fillHistory(c);
      c.econ.companyLoss = 0;
      c.policy.target = { ...c.policy.rates };
      c.pol = null;
    }
    initPolitics(s.world, s.seed, s.year, s.tickIndex);
    return { ...s, schemaVersion: 4, events: [] };
  },
  // v4 → v5: o histórico recomeça vazio e se preenche a partir do próximo tick
  4: (s) => ({ ...s, schemaVersion: 5, history: [], quarters: [] }),
  // v5 → v6: θ nasce em 0 e ganha a última coluna do histórico; os fechamentos recomeçam, porque as cópias não têm os campos
  5: (s) => {
    addIndustry(s.world);
    return { ...s, schemaVersion: 6, history: s.history.map((row: number[]) => [...row, 0]), quarters: [] };
  },
  // v6 → v7: no histórico, as colunas novas repetem o valor de hoje (com 0, os gráficos achatariam) e as que viram
  // estimativa são corrigidas pelo desvio de hoje, para a linha não dar um salto na carga
  6: (s) => {
    addIdeologies(s.world);
    if (!s.world.countries[0].soc) addPeople(s.world, s.seed); // a v3 já passou por aqui
    addSfc(s); // weigh e target, abaixo, somam o IR à receita: sem ele, NaN
    addInstitutions(s.world);
    for (const c of s.world.countries as Country[]) {
      if (!c.pol || c.pol.groups.GER) continue;
      c.pol.coalition = COALITION[c.regime];
      c.pol.groups.GER = { w: 0, loy: 0 };
      weigh(s, c);
      c.pol.groups.GER.loy = target(s, c, 'GER');
      c.pol.cooldown.regional = s.tickIndex + 12;
    }
    const c = s.world.countries[s.playerId];
    const bias = (k: Series) => (isSeen(k) ? shown(s, c, k) / VALUE[k](c) : 1);
    const history = s.history.map((row: number[]) => [row[0], ...SERIES_V7.map((k, i) => (row[i + 1] ?? VALUE[k](c)) * bias(k))]);
    return { ...s, schemaVersion: 7, history, quarters: [] };
  },
  // v7 → v8: as 4 séries novas repetem o valor de hoje; as crises novas ganham a carência do começo da partida
  7: (s) => {
    addIdeologies(s.world);
    addSfc(s);
    for (const c of s.world.countries as Country[]) {
      if (!c.pol) continue;
      for (const id of ['bankingCrisis', 'suddenStop', 'youthRevolt'] as const) c.pol.cooldown[id] = s.tickIndex + 12;
    }
    const c = s.world.countries[s.playerId];
    const now = c ? SERIES_V8.slice(SERIES_V7.length).map((k) => shown(s, c, k)) : [];
    return { ...s, schemaVersion: 8, history: s.history.map((row: number[]) => [...row, ...now]), quarters: [] };
  },
  // v8 → v9: 3 séries novas como na v7 → v8, e Ψ deslocado pelo desvio da censura de hoje, para a linha não saltar na carga
  8: (s) => {
    addIdeologies(s.world);
    addInstitutions(s.world);
    for (const c of s.world.countries as Country[]) {
      if (!c.pol) continue;
      for (const id of ['corruptionScandal', 'ethnicCivilWar', 'cascade'] as const) c.pol.cooldown[id] = s.tickIndex + 12;
    }
    const c = s.world.countries[s.playerId];
    const now = c ? SERIES.slice(SERIES_V8.length).map((k) => shown(s, c, k)) : [];
    const shift = c ? shown(s, c, 'psi') - VALUE.psi(c) : 0, psi = 1 + SERIES.indexOf('psi');
    const history = s.history.map((row: number[]) => [...row.map((v, i) => (i === psi ? Math.min(1, Math.max(0, v + shift)) : v)), ...now]);
    return { ...s, schemaVersion: 9, history, quarters: [] };
  },
  // v9 → v10: mesmas séries; as crises novas ganham a carência do começo da partida
  9: (s) => {
    addRegimes(s.world, s.seed);
    for (const c of s.world.countries as Country[]) {
      if (!c.pol) continue;
      for (const id of ['wave1848', 'impeachment', 'autogolpe', 'juntaExit'] as const) c.pol.cooldown[id] = s.tickIndex + 12;
    }
    return { ...s, schemaVersion: 10, quarters: [] };
  },
  // v10 → v11: mesmas séries; os fechamentos recomeçam, porque o "Por quê?" lê os campos novos
  10: (s) => {
    addIdeologies(s.world);
    for (const c of s.world.countries as Country[]) if (c.pol) c.pol.cooldown.planStagnation = s.tickIndex + 12;
    return { ...s, schemaVersion: 11, quarters: [] };
  },
  // v11 → v12: mesmas séries; as crises novas ganham a carência do começo da partida
  11: (s) => {
    addDiplomacy(s);
    for (const c of s.world.countries as Country[]) if (c.pol) c.pol.cooldown.tradeWar = c.pol.cooldown.refugeeWave = s.tickIndex + 12;
    return { ...s, schemaVersion: 12, quarters: [] };
  },
  // v12 → v13: mesmas séries; addWar já rodou, e as crises de guerra ganham a carência do começo da partida
  12: (s) => {
    for (const c of s.world.countries as Country[]) if (c.pol) c.pol.cooldown.rearCollapse = c.pol.cooldown.warDebtSpiral = s.tickIndex + 12;
    return { ...s, schemaVersion: 13, quarters: [] };
  },
  // v13 → v14: mesmas séries; addColonies já rodou, e as crises da hegemonia ganham a carência do começo da partida
  13: (s) => {
    for (const c of s.world.countries as Country[]) if (c.pol) for (const id of ['bondVigilantes', 'imperialFatigue', 'coalitionWarning'] as const) c.pol.cooldown[id] = s.tickIndex + 12;
    for (const c of s.world.countries as Country[]) empireAccounts(s.world, c); // só agora todo save tem o PIB com a indústria
    return { ...s, schemaVersion: 14, quarters: [] };
  },
};

export function migrate(raw: any): GameState {
  let s = raw;
  if (s?.schemaVersion >= 3 && s.schemaVersion < 14) addWar(s), addColonies(s.world);
  while (s?.schemaVersion < SCHEMA_VERSION) {
    const m = migrations[s.schemaVersion];
    if (!m) throw new Error(`Save sem migração a partir da versão ${s.schemaVersion}`);
    s = m(s);
  }
  if (s?.schemaVersion !== SCHEMA_VERSION) throw new Error(`Versão de save desconhecida: ${s?.schemaVersion}`);
  return s;
}

export const serialize = (s: GameState) => JSON.stringify(s);
export const deserialize = (json: string) => migrate(JSON.parse(json));
