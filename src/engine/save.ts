import { initIndustry } from './economy/industry.ts';
import { MODERN_TAXES, noModern } from './content/levers.ts';
import { emptyMoney } from './economy/money.ts';
import { emptyBloc } from './systems/blocs.ts';
import { emptyComecon } from './systems/comecon.ts';
import { matureWay, moneyless } from './economy/planned.ts';
import { emptyLegacy } from './systems/modern.ts';
import { placeOil } from './economy/oil.ts';
import { industrialShare } from './economy/eras.ts';
import { NO_INDUSTRY } from './economy/organic.ts';
import { initSfc, restGap } from './economy/sfc.ts';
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
import { collect, emptyMil, empireAccounts, fillHistory, inCivilWar, initInstitutions, noSpend } from './systems/state.ts';
import { emptyWar } from './systems/war.ts';
import { SCHEMA_VERSION, type Country, type GameState, type LeverId, type ModernSpend, type World } from './types.ts';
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
    Object.assign(c.econ, structuredClone(NO_INDUSTRY)); // os vetores não podem ser os mesmos em dois países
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

/**
 * Eras 3 a 6 (6a): nada instalado, nenhuma lei nova e nenhuma conferência. O estoque de invenções é o de um mundo mediano naquele ano. Roda antes das
 * outras etapas, que já calculam produção e grupos. Pode rodar mais de uma vez.
 */
function addEras(s: any) {
  const w: World = s.world, g = w.global, d = s.year - 1771;
  g.front ??= Math.max(...w.countries.map((c) => c.era ?? 0));
  g.ideas ??= 5.6 * d + 0.0155 * d * d;
  g.conference ??= -1;
  for (const c of w.countries) {
    if (c.econ) (c.econ.inst ??= 0), (c.econ.energy ??= 0), (c.econ.adapt ??= {}), (c.econ.adaptYear ??= [-1, -1, -1, -1]);
    if (c.soc) c.soc.fem ??= 0.7 * c.demo.literacy;
  }
}

/** Moeda e Estado modernos (6b): tudo parado e nenhuma alavanca nova ligada. Roda antes das outras etapas, que já arrecadam. Pode rodar mais de uma vez. */
function addMoney(s: any) {
  const w: World = s.world;
  w.global.bretton ??= -1;
  w.global.indus ??= industrialShare(w.countries.filter((c) => c.alive));
  w.global.anchor ??= -1;
  for (const c of w.countries) {
    c.mon ??= emptyMoney();
    for (const r of [c.policy?.rates, c.policy?.target]) if (r) for (const [k, v] of Object.entries(noModern())) r[k as LeverId] ??= v;
    if (!c.fiscal) continue;
    for (const [k, v] of Object.entries(noSpend())) c.fiscal.spending[k as ModernSpend] ??= v;
    for (const r of [c.fiscal.revenue, ...(c.fiscal.ratesHist ?? [])]) for (const k of MODERN_TAXES) r[k] ??= 0;
  }
}

/** Blocos, armas nucleares e FMI (6c): um mundo sem nada disso ainda. Pode rodar mais de uma vez. */
function addBlocs(w: World) {
  w.bloc ??= emptyBloc();
  for (const c of w.countries) {
    if (c.mil) (c.mil.nukes ??= 0), (c.mil.nukeProg ??= -1);
    if (c.mon) (c.mon.fund ??= false), (c.mon.program ??= -1);
    if (c.fiscal) c.fiscal.spending.nukes ??= 0;
  }
}

/** Petróleo, eleições, sociedade moderna e legado (6d). As jazidas saem da semente, como no mundo novo. Pode rodar mais de uma vez. */
function addModern(s: any) {
  const w: World = s.world;
  w.global.oil ??= 1;
  s.legacy ??= emptyLegacy();
  if (w.provinces[0].oil === undefined) placeOil(w.provinces, generateGeography(s.seed).geometry.centroids, s.seed);
  for (const c of w.countries) {
    if (c.econ) (c.econ.rent ??= 0), (c.econ.fund ??= 0), (c.econ.saving ??= false), (c.econ.thrift ??= 0);
    if (c.fiscal) c.fiscal.oilRev ??= 0;
    if (c.soc) (c.soc.housing ??= 0.2), (c.soc.nativism ??= 0.1), (c.soc.net ??= 0), (c.soc.lowTfr ??= 0), (c.soc.urb0 ??= c.demo.urban);
    if (c.pol) (c.pol.rule ??= 'smd'), (c.pol.nextVote ??= -1), (c.pol.popYears ??= 0), (c.pol.recent ??= []);
  }
}

/**
 * Transição socialista (8a): quem já planificava entra na fase 2 com tudo parado, e o produto não muda. Sem COMECON nem lições: o país as aprende daqui em
 * diante. Roda antes das outras etapas, que já calculam produção e receita. Pode rodar mais de uma vez.
 */
function addWays(s: any) {
  const w: World = s.world;
  w.comecon ??= emptyComecon();
  if (s.legacy) s.legacy.comSince ??= -1;
  for (const c of w.countries) {
    for (const r of [c.policy?.rates, c.policy?.target]) if (r) (r.farmQuota ??= 0), (r.planNet ??= 0);
    if (c.fiscal) c.fiscal.spending.planNet ??= 0;
    if (c.econ) c.econ.way ??= c.econ.plan ? matureWay(s.year) : null;
    c.lessons ??= null;
  }
}

/** Conformidade (v20): ninguém ainda se acostumou a nada. Roda antes das outras etapas, que já medem a lealdade. Pode rodar mais de uma vez. */
function addConformity(w: any) {
  for (const c of w.countries) for (const g of Object.values(c.pol?.groups ?? {}) as any[]) (g.calm ??= 0), (g.sore ??= 0);
}

/** Séries que cada versão guardava: cada passo acrescenta só as dele. */
const SERIES_V7 = SERIES.slice(0, 11), SERIES_V8 = SERIES.slice(0, 15), SERIES_V9 = SERIES.slice(0, 18);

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
      c.pol.groups.GER = { w: 0, loy: 0, calm: 0, sore: 0 };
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
    const now = c ? SERIES_V9.slice(SERIES_V8.length).map((k) => shown(s, c, k)) : [];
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
  // v14 → v15: mesmas séries; addEras já rodou
  14: (s) => ({ ...s, schemaVersion: 15, quarters: [] }),
  // v15 → v16: a série da inflação entra com o valor de hoje; addMoney já rodou. Numa conferência já feita, Bretton Woods ainda pode nascer
  15: (s) => {
    const c = s.world.countries[s.playerId];
    return { ...s, schemaVersion: 16, history: c ? s.history.map((row: number[]) => [...row, shown(s, c, 'inflation')]) : s.history, quarters: [] };
  },
  // v16 → v17: mesmas séries; addBlocs já rodou
  16: (s) => ({ ...s, schemaVersion: 17, quarters: [] }),
  // v17 → v18: mesmas séries; addModern já rodou
  17: (s) => ({ ...s, schemaVersion: 18, quarters: [] }),
  // v18 → v19: mesmas séries; addWays já rodou
  18: (s) => ({ ...s, schemaVersion: 19, quarters: [] }),
  // v19 → v20: mesmas séries; addConformity já rodou. Quem já vivia sem dinheiro acumulou, como dívida, um déficit que não existe mais
  19: (s) => {
    for (const c of s.world.countries as Country[]) {
      if (!c.alive || !moneyless(c)) continue;
      c.debtPct = Math.min(c.debtPct, 40 * c.mon.fx);
      c.sfc.cash = c.mon.pi = 0;
      c.policy.subsidy = false;
      c.mil.finance = 'bonds';
      c.econ.way!.shelf = { audit: c.policy.rates.audit, minWage: c.policy.rates.minWage, ...c.econ.way!.shelf };
      c.policy.rates.audit = c.policy.rates.minWage = 0;
      collect(s, c);
      fillHistory(c);
      restGap(s, c);
    }
    return { ...s, schemaVersion: 20, quarters: [] };
  },
};

export function migrate(raw: any): GameState {
  let s = raw;
  if (s?.schemaVersion >= 3 && s.schemaVersion < 16) addMoney(s);
  if (s?.schemaVersion >= 3 && s.schemaVersion < 15) addEras(s);
  if (s?.schemaVersion >= 3 && s.schemaVersion < 14) addWar(s), addColonies(s.world);
  if (s?.schemaVersion >= 3 && s.schemaVersion < 17) addBlocs(s.world);
  if (s?.schemaVersion >= 3 && s.schemaVersion < 18) addModern(s);
  if (s?.schemaVersion >= 3 && s.schemaVersion < 19) addWays(s);
  if (s?.schemaVersion >= 3 && s.schemaVersion < 20) addConformity(s.world);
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
