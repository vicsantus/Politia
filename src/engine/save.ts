import { initIndustry } from './economy/industry.ts';
import { NO_INDUSTRY } from './economy/organic.ts';
import { SERIES, VALUE } from './explain.ts';
import { generateGeography } from './gen/geography.ts';
import { addFinance, addSociety, initPolitics, newGame1771 } from './gen/world1771.ts';
import { isSeen, seen } from './observed.ts';
import { COALITION, target, weigh } from './systems/groups.ts';
import { fillHistory } from './systems/state.ts';
import { SCHEMA_VERSION, type Country, type GameState, type World } from './types.ts';
import type { Ctx } from './unlock.ts';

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
  for (const c of s.world.countries) {
    for (const r of [c.policy.rates, c.policy.target, c.fiscal.revenue, ...(c.fiscal.ratesHist ?? [])]) if (r) r.income = 0; // a v3 não tem meta nem histórico
  }
  addFinance(s);
}

/** Séries que a v7 guardava: a v8 acrescenta as dela no próprio passo. */
const SERIES_V7 = SERIES.slice(0, 11);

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
    if (!s.world.countries[0].soc) addPeople(s.world, s.seed); // a v3 já passou por aqui
    addSfc(s); // weigh e target, abaixo, somam o IR à receita: sem ele, NaN
    for (const c of s.world.countries as Country[]) {
      if (!c.pol || c.pol.groups.GER) continue;
      c.pol.coalition = COALITION[c.regime];
      c.pol.groups.GER = { w: 0, loy: 0 };
      weigh(s, c);
      c.pol.groups.GER.loy = target(s, c, 'GER');
      c.pol.cooldown.regional = s.tickIndex + 12;
    }
    const c = s.world.countries[s.playerId];
    const bias = (k: string) => (isSeen(k) ? seen(s.seed, s.year, c, k).value / VALUE[k](c) : 1);
    const history = s.history.map((row: number[]) => [row[0], ...SERIES_V7.map((k, i) => (row[i + 1] ?? VALUE[k](c)) * bias(k))]);
    return { ...s, schemaVersion: 7, history, quarters: [] };
  },
  // v7 → v8: as 4 séries novas repetem o valor de hoje; as crises novas ganham a carência do começo da partida
  7: (s) => {
    addSfc(s);
    for (const c of s.world.countries as Country[]) {
      if (!c.pol) continue;
      for (const id of ['bankingCrisis', 'suddenStop', 'youthRevolt'] as const) c.pol.cooldown[id] = s.tickIndex + 12;
    }
    const c = s.world.countries[s.playerId];
    const now = c ? SERIES.slice(SERIES_V7.length).map((k) => (isSeen(k) ? seen(s.seed, s.year, c, k).value : VALUE[k](c))) : [];
    return { ...s, schemaVersion: 8, history: s.history.map((row: number[]) => [...row, ...now]), quarters: [] };
  },
};

export function migrate(raw: any): GameState {
  let s = raw;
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
