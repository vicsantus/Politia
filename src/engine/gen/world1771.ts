// generateWorld1771 — doc 9 Anexo 2, passos 1–9 (B5.1, B4, A3.1, B1, A2, A3, B3.1 e invariantes de B5).
// Passos 10 (grupos) e 12 (líderes): initPolitics (Fase 2b). Ideologias, comércio e desbloqueios: Fases 3+.
import { initIndustry } from '../economy/industry.ts';
import { initEconomy, wageBase } from '../economy/organic.ts';
import { initSfc } from '../economy/sfc.ts';
import { int, mulberry32, pick, range, shuffle, type Rng } from '../rng.ts';
import { initClasses, initGini } from '../systems/classes.ts';
import { COALITION, GROUPS, target, weigh } from '../systems/groups.ts';
import { initIdeology } from '../systems/ideology.ts';
import { hereditary, newLeader } from '../systems/leaders.ts';
import { updatePsi } from '../systems/psi.ts';
import { emptyDip } from '../systems/diplomacy.ts';
import { initCulture, initPeoples, initSociety, tfrFor } from '../systems/society.ts';
import { initFiscal } from '../systems/state.ts';
import { sovereign, type Ctx } from '../unlock.ts';
import { SCHEMA_VERSION, type Archetype, type Axes, type ColonyType, type Country, type Demo, type GameState, type Province, type World } from '../types.ts';
import { generateGeography } from './geography.ts';
import { makeName } from './names.ts';

type R2 = [number, number];
interface Spec {
  count: R2; prov: R2; pop: R2; gdp: R2; cest: R2; kcad: R2; coal: R2; uknow: R2;
  gguild: R2; privest: R2; debt: R2; wr: R2; regimes: string[];
}

/** Tabela B5.1 (doc 9). `wr` (WR_bb) é design: ver docs/pesquisa/equacoes/mundo1771.md. */
export const B51: Record<Archetype, Spec> = {
  maritimo: { count: [2, 3], prov: [8, 14], pop: [8, 18], gdp: [2400, 3650], cest: [0.45, 0.65], kcad: [0.3, 0.6], coal: [0.4, 0.9], uknow: [0.4, 0.65], gguild: [0.2, 0.45], privest: [0.25, 0.5], debt: [60, 160], wr: [1.8, 4.0], regimes: ['Monarquia Limitada', 'Monarquia Absoluta Mercantil'] },
  continental: { count: [4, 5], prov: [14, 28], pop: [20, 120], gdp: [1150, 2200], cest: [0.25, 0.5], kcad: [0.2, 0.55], coal: [0.15, 0.6], uknow: [0.15, 0.45], gguild: [0.55, 0.85], privest: [0.55, 0.85], debt: [15, 70], wr: [0.9, 1.8], regimes: ['Monarquia Absoluta', 'Império Patrimonial'] },
  agrario: { count: [8, 10], prov: [5, 12], pop: [4, 20], gdp: [1150, 1900], cest: [0.2, 0.4], kcad: [0.15, 0.45], coal: [0.1, 0.5], uknow: [0.1, 0.35], gguild: [0.6, 0.9], privest: [0.6, 0.85], debt: [5, 45], wr: [0.8, 1.6], regimes: ['Monarquia Absoluta', 'Monarquia Eletiva'] },
  cidade: { count: [3, 4], prov: [1, 3], pop: [0.5, 3], gdp: [3800, 5350], cest: [0.55, 0.75], kcad: [0.55, 0.85], coal: [0.1, 0.35], uknow: [0.5, 0.7], gguild: [0.4, 0.75], privest: [0.2, 0.4], debt: [80, 180], wr: [2.0, 4.0], regimes: ['República Oligárquica'] },
  colonia: { count: [10, 12], prov: [3, 8], pop: [0.8, 12], gdp: [1050, 3150], cest: [0.18, 0.4], kcad: [0.1, 0.35], coal: [0.05, 0.5], uknow: [0.05, 0.45], gguild: [0.15, 0.5], privest: [0.3, 0.75], debt: [0, 25], wr: [0.8, 3.0], regimes: ['Dependente'] },
  fronteira: { count: [3, 4], prov: [4, 8], pop: [0.5, 4], gdp: [730, 1050], cest: [0.05, 0.15], kcad: [0, 0.05], coal: [0.05, 0.4], uknow: [0.02, 0.08], gguild: [0, 0], privest: [0.1, 0.25], debt: [0, 0], wr: [0.75, 1.0], regimes: ['Descentralizado / Chefias'] },
};

/** Tabela A3.1 (urbanização, alfabetização, TFR, e0, Gini). Entreposto não tem linha no doc: design. */
type DemoKey = 'cidade' | 'maritimo' | 'continental' | 'agrario' | 'povoamento' | 'extrativa' | 'entreposto' | 'fronteira';
export const A31: Record<DemoKey, Record<keyof Demo, R2>> = {
  cidade: { urban: [0.25, 0.45], literacy: [0.5, 0.65], tfr: [4.5, 5.2], e0: [34, 40], gini: [0.52, 0.6] },
  maritimo: { urban: [0.15, 0.24], literacy: [0.35, 0.55], tfr: [4.8, 5.5], e0: [33, 39], gini: [0.46, 0.54] },
  continental: { urban: [0.07, 0.14], literacy: [0.08, 0.32], tfr: [5.0, 6.5], e0: [24, 34], gini: [0.32, 0.55] },
  agrario: { urban: [0.06, 0.13], literacy: [0.05, 0.25], tfr: [4.8, 6.5], e0: [25, 34], gini: [0.38, 0.5] },
  povoamento: { urban: [0.06, 0.12], literacy: [0.55, 0.75], tfr: [6.0, 7.5], e0: [35, 42], gini: [0.35, 0.44] },
  extrativa: { urban: [0.08, 0.15], literacy: [0.04, 0.15], tfr: [5.5, 7.0], e0: [22, 32], gini: [0.52, 0.65] },
  entreposto: { urban: [0.12, 0.2], literacy: [0.08, 0.2], tfr: [5.5, 7.0], e0: [25, 32], gini: [0.5, 0.62] },
  fronteira: { urban: [0.01, 0.04], literacy: [0, 0.03], tfr: [5.5, 7.0], e0: [22, 29], gini: [0.25, 0.35] },
};
const demoKey = (a: Archetype, t: ColonyType | null): DemoKey =>
  t === 'povoamento' || t === 'entreposto' ? t : t ? 'extrativa' : (a as DemoKey);

/** Tabela B3.1 (eixos por regime). Dependente e Chefias não estão no doc: design. Ordem: pol lib leg pers mil part cler olig her. */
const AXES: Record<string, R2[]> = {
  'Monarquia Absoluta': [[0.03, 0.08], [0.08, 0.22], [0, 0.1], [0.65, 0.85], [0.4, 0.65], [0, 0], [0.35, 0.65], [0.55, 0.75], [0.9, 1]],
  'Monarquia Limitada': [[0.16, 0.28], [0.45, 0.62], [0.55, 0.8], [0.15, 0.3], [0.15, 0.3], [0, 0], [0.15, 0.3], [0.55, 0.7], [0.8, 0.95]],
  'República Oligárquica': [[0.12, 0.25], [0.38, 0.58], [0.5, 0.75], [0.1, 0.25], [0.15, 0.35], [0, 0], [0.1, 0.25], [0.75, 0.95], [0.15, 0.45]],
  'Monarquia Eletiva': [[0.08, 0.18], [0.2, 0.35], [0.35, 0.6], [0.15, 0.35], [0.35, 0.55], [0, 0], [0.3, 0.5], [0.8, 0.95], [0.1, 0.3]],
  'Império Patrimonial': [[0.02, 0.06], [0.05, 0.18], [0, 0.05], [0.55, 0.8], [0.5, 0.75], [0, 0], [0.25, 0.7], [0.45, 0.7], [0.85, 1]],
  Dependente: [[0, 0.05], [0.05, 0.2], [0, 0.1], [0.3, 0.5], [0.3, 0.5], [0, 0], [0.2, 0.5], [0.6, 0.85], [0, 0]],
  'Dependente (Assembleia local)': [[0.15, 0.3], [0.35, 0.55], [0.4, 0.6], [0.1, 0.25], [0.1, 0.3], [0, 0], [0.1, 0.3], [0.5, 0.7], [0, 0]],
  'Descentralizado / Chefias': [[0, 0.1], [0.05, 0.2], [0, 0.1], [0.4, 0.7], [0.3, 0.6], [0, 0], [0.2, 0.5], [0.3, 0.6], [0.3, 0.7]],
};
AXES['Monarquia Absoluta Mercantil'] = AXES['Monarquia Absoluta'];
const AXIS_KEYS: (keyof Axes)[] = ['pol', 'lib', 'leg', 'pers', 'mil', 'part', 'cler', 'olig', 'her'];

/** B1 de partida (design): companhias privilegiadas, índice mercantilista e profundidade bancária. */
const B1_START: Record<Archetype, { comp: R2; merc: R2; bFin: R2 }> = {
  maritimo: { comp: [0.4, 0.8], merc: [0.5, 0.8], bFin: [0.35, 0.6] },
  cidade: { comp: [0.2, 0.6], merc: [0.3, 0.6], bFin: [0.55, 0.8] },
  continental: { comp: [0, 0], merc: [0.3, 0.6], bFin: [0.1, 0.3] },
  agrario: { comp: [0, 0], merc: [0.2, 0.5], bFin: [0.05, 0.25] },
  colonia: { comp: [0, 0], merc: [0, 0], bFin: [0.05, 0.2] },
  fronteira: { comp: [0, 0], merc: [0, 0], bFin: [0, 0] },
};

/** Calibração D1 1771: nos Continentais e Agrários, o PIB/cap cai com a população (âncora Qing/Índia em A3.1). */
export const POP_GDP_K = 8;

export const ARCHETYPES: Archetype[] = ['maritimo', 'continental', 'agrario', 'cidade', 'colonia', 'fronteira'];
const SOVEREIGN: Archetype[] = ['maritimo', 'cidade', 'continental', 'agrario'];
/** Quem absorve terra sem dono primeiro: entidades frouxas antes das centralizadas; colônias primeiro (D1: área colonial 25–40%). */
const ABSORB: Archetype[] = ['colonia', 'fronteira', 'continental', 'agrario', 'maritimo', 'cidade'];

/** Limiares do invariante 1 (B5): Coal ≥ 0,75, WR_bb ≥ 3,0, G_guild ≤ 0,30, U_know ≥ 0,50. */
export const INDUSTRIAL = { coal: 0.75, wr: 3.0, gguild: 0.3, uknow: 0.5 };
export const isIndustrialCandidate = (c: Country) =>
  c.coal >= INDUSTRIAL.coal && c.wageRatio >= INDUSTRIAL.wr && c.gguild <= INDUSTRIAL.gguild && c.uknow >= INDUSTRIAL.uknow;

function sampleCounts(r: Rng): Record<Archetype, number> {
  for (;;) {
    const c = Object.fromEntries(ARCHETYPES.map((a) => [a, int(r, ...B51[a].count)])) as Record<Archetype, number>;
    const total = ARCHETYPES.reduce((s, a) => s + c[a], 0);
    if (total >= 34 && total <= 38) return c;
  }
}

/** Composição colonial de um Império Marítimo: ≥ 1 povoamento, 1–2 plantation, 1–2 extrativa/entreposto. */
function colonyMix(r: Rng, n: number): ColonyType[] {
  const x: ColonyType = r.next() < 0.5 ? 'extrativa' : 'entreposto';
  const other: ColonyType = x === 'extrativa' ? 'entreposto' : 'extrativa';
  return (['povoamento', 'plantation', x, 'plantation', other, 'povoamento'] as ColonyType[]).slice(0, n);
}

/** Quão bem a província serve de sede ao subtipo colonial (regras de B4). */
function colonyFit(p: Province, t: ColonyType): number {
  switch (t) {
    case 'povoamento': return p.biome === 0 && p.settlerMortality <= 25 ? 2 - p.settlerMortality / 25 : -1;
    case 'plantation': return p.biome > 0 ? p.plantation : -1;
    case 'extrativa': return p.metals + (p.settlerMortality >= 70 ? p.settlerMortality / 250 : 0);
    case 'entreposto': return p.biome > 0 ? 1 : 0.3;
  }
}

export function generateWorld1771(seed: number): World {
  const { geometry, provinces } = generateGeography(seed);
  const r = mulberry32((seed ^ 0x9e3779b9) >>> 0);
  const { centroids, neighbors } = geometry;
  const dist = (a: number, b: number) => Math.hypot(centroids[a][0] - centroids[b][0], centroids[a][1] - centroids[b][1]);
  const land = provinces.map((p, i) => (p.land ? i : -1)).filter((i) => i >= 0);
  const continentCount = Math.max(...land.map((i) => provinces[i].continent)) + 1;

  // Passo 3: quantas entidades de cada arquétipo
  const counts = sampleCounts(r);
  const entities: { archetype: Archetype; seed: number; quota: number; colonyType: ColonyType | null; metropole: number }[] = [];
  const seeds: number[] = [];
  const minDist = (i: number) => seeds.reduce((m, s) => Math.min(m, dist(i, s)), Infinity);
  /** Escolhe a sede mais longe das já escolhidas (amostragem do ponto mais distante), com desempate aleatório. */
  function placeSeed(cands: number[], fit: (i: number) => number = () => 0): number {
    let best = -1, bestScore = -Infinity;
    for (const i of cands) {
      if (seeds.includes(i)) continue;
      const d = seeds.length ? Math.min(minDist(i), 240) : 0;
      const s = d + 60 * fit(i) + 10 * r.next();
      if (s > bestScore) [best, bestScore] = [i, s];
    }
    seeds.push(best);
    return best;
  }

  // Soberanos no continente-núcleo (0); Impérios Marítimos e Cidades-Estado no litoral
  const core = land.filter((i) => provinces[i].continent === 0);
  for (const a of SOVEREIGN)
    for (let k = 0; k < counts[a]; k++) {
      const coastalOnly = a === 'maritimo' || a === 'cidade';
      const cands = core.filter((i) => !coastalOnly || provinces[i].coastal);
      const s = placeSeed(cands, (i) => (a === 'continental' && !provinces[i].coastal ? 0.5 : 0));
      entities.push({ archetype: a, seed: s, quota: int(r, ...B51[a].prov), colonyType: null, metropole: -1 });
    }

  // Colônias fora do núcleo, ligadas a um Império Marítimo, subtipo pela sede (B4)
  const maritimos = entities.map((e, i) => (e.archetype === 'maritimo' ? i : -1)).filter((i) => i >= 0);
  const perMetro = maritimos.map((_, k) => Math.floor(counts.colonia / maritimos.length) + (k < counts.colonia % maritimos.length ? 1 : 0));
  const wanted: { type: ColonyType; metro: number }[] = [];
  maritimos.forEach((m, k) => colonyMix(r, perMetro[k]).forEach((type) => wanted.push({ type, metro: m })));
  const rank: ColonyType[] = ['povoamento', 'plantation', 'extrativa', 'entreposto']; // os mais raros primeiro
  wanted.sort((a, b) => rank.indexOf(a.type) - rank.indexOf(b.type));
  const outer = land.filter((i) => provinces[i].continent > 0 && provinces[i].coastal);
  for (const w of wanted) {
    const fitting = outer.filter((i) => colonyFit(provinces[i], w.type) >= 0);
    const s = placeSeed(fitting.length ? fitting : outer, (i) => colonyFit(provinces[i], w.type));
    entities.push({ archetype: 'colonia', seed: s, quota: int(r, ...B51.colonia.prov), colonyType: w.type, metropole: w.metro });
  }

  // Fronteiras sem Estado: primeiro em continentes ainda sem sede, depois longe de todos
  const outerAll = land.filter((i) => provinces[i].continent > 0);
  for (let k = 0; k < counts.fronteira; k++) {
    const empty = outerAll.filter((i) => !seeds.some((s) => provinces[s].continent === provinces[i].continent));
    const s = placeSeed(empty.length ? empty : outerAll, (i) => (provinces[i].coastal ? 0 : 0.5));
    entities.push({ archetype: 'fronteira', seed: s, quota: int(r, ...B51.fronteira.prov), colonyType: null, metropole: -1 });
  }

  // Escala as metas para caber na terra de cada continente (fator limitado a 0,6–1,6)
  for (let c = 0; c < continentCount; c++) {
    const ents = entities.filter((e) => provinces[e.seed].continent === c);
    const total = ents.reduce((s, e) => s + e.quota, 0);
    const f = Math.max(0.6, Math.min(1.6, land.filter((i) => provinces[i].continent === c).length / total));
    for (const e of ents) e.quota = Math.max(1, Math.round(e.quota * f));
  }
  for (const e of entities) if (e.archetype === 'cidade') e.quota = Math.min(e.quota, 3);

  // Crescimento multi-fonte (Dijkstra): montanha custa mais; cada entidade para na sua meta
  const owner = new Array<number>(provinces.length).fill(-1);
  const size = new Array<number>(entities.length).fill(0);
  const frontier: [number, number, number][] = entities.map((e, id) => [0, e.seed, id]);
  while (frontier.length) {
    let m = 0;
    for (let k = 1; k < frontier.length; k++) if (frontier[k][0] < frontier[m][0]) m = k;
    const [cost, cell, id] = frontier[m];
    frontier[m] = frontier[frontier.length - 1];
    frontier.pop();
    if (owner[cell] >= 0 || size[id] >= entities[id].quota) continue;
    owner[cell] = id;
    size[id]++;
    for (const nb of neighbors[cell])
      if (provinces[nb].land && owner[nb] < 0) frontier.push([cost + dist(cell, nb) * (1 + 3 * provinces[nb].elevation ** 2), nb, id]);
  }
  // Terra que sobrou vai para o vizinho mais "frouxo" (fronteira > colônia > ... > cidade).
  // 1ª rodada respeita o teto de 3 províncias da Cidade-Estado; a 2ª só pega o que ficou cercado por ela.
  for (const capCity of [true, false])
    for (let changed = true; changed; ) {
      changed = false;
      for (const i of land) {
        if (owner[i] >= 0) continue;
        let best = -1;
        for (const nb of neighbors[i]) {
          const o = owner[nb];
          if (o < 0 || (capCity && entities[o].archetype === 'cidade' && size[o] >= 3)) continue;
          if (best < 0 || ABSORB.indexOf(entities[o].archetype) < ABSORB.indexOf(entities[best].archetype)) best = o;
        }
        if (best >= 0) (owner[i] = best), size[best]++, (changed = true);
      }
    }
  // Pedaço de terra sem sede nenhuma: vai para a colônia ou fronteira mais próxima
  for (const i of land)
    if (owner[i] < 0) {
      const cands = entities.map((e, id) => ({ e, id })).filter(({ e }) => e.archetype === 'colonia' || e.archetype === 'fronteira');
      owner[i] = cands.reduce((b, c) => (dist(i, c.e.seed) < dist(i, b.e.seed) ? c : b)).id;
    }
  land.forEach((i) => (provinces[i].owner = owner[i]));

  // Atributos dos países (B5.1, A3.1, B3.1)
  const used = new Set<string>();
  const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
  const at = (k: R2, t: number) => k[0] + (k[1] - k[0]) * t;
  const countries: Country[] = entities.map((e, id) => {
    const s = B51[e.archetype];
    const v = (k: R2) => range(r, k[0], k[1]);
    const settler = e.colonyType === 'povoamento';
    const name = makeName(r, used);
    const popQ = r.next();
    const gdpQ = e.archetype === 'continental' || e.archetype === 'agrario' ? clamp01((1 - popQ) ** POP_GDP_K + range(r, -0.05, 0.05)) : r.next();
    // Colônias pelo subtipo (A3.1), dentro da faixa da B5.1
    const gdp: R2 = settler ? [2560, 3150] : e.colonyType === 'plantation' || e.colonyType === 'extrativa' ? [1050, 1950] : s.gdp;
    const wq = clamp01(gdpQ + range(r, -0.15, 0.15)); // salário, urbanização e alfabetização acompanham a renda
    const uq = clamp01(gdpQ + range(r, -0.25, 0.25));
    const regime = settler ? 'Dependente (Assembleia local)' : pick(r, s.regimes);
    const d = A31[demoKey(e.archetype, e.colonyType)];
    return {
      id,
      name,
      archetype: e.archetype,
      capital: e.seed,
      metropole: e.metropole,
      colonyType: e.colonyType,
      pop: at(s.pop, popQ),
      gdpPerCap: Math.round(at(gdp, gdpQ)),
      cest: v(s.cest),
      kcad: v(s.kcad),
      coal: v(s.coal),
      uknow: v(s.uknow),
      era: 0,
      gguild: v(s.gguild),
      privest: v(s.privest),
      wageRatio: e.archetype === 'colonia' ? at(settler ? [2.0, 3.0] : [0.8, 1.5], wq) : at(s.wr, wq),
      phiCred: e.archetype === 'continental' ? range(r, 0.1, 0.35) : range(r, 0.3, 0.6),
      forcedLabor: e.colonyType === 'plantation' ? range(r, 0.35, 0.75) : e.colonyType === 'extrativa' ? range(r, 0.2, 0.5) : 0,
      regime,
      currency: e.archetype === 'colonia' ? 'METROPOLE' : e.archetype === 'fronteira' ? 'ESCAMBO' : e.archetype === 'cidade' ? 'BIM' : e.archetype === 'agrario' ? 'MET' : pick(r, ['MET', 'BIM'] as const),
      centralBank: false,
      debtPct: Math.round(v(s.debt)),
      axes: Object.fromEntries(AXIS_KEYS.map((k, i) => [k, v(AXES[regime][i])])) as unknown as Axes,
      demo: { urban: at(d.urban, uq), literacy: at(d.literacy, uq), tfr: v(d.tfr), e0: v(d.e0), gini: v(d.gini) },
      policy: { rates: { land: 0, tithe: 0, customs: 0, excise: 0, income: 0, army: 0, cadastre: 0, canals: 0, schools: 0, censorship: 0, propaganda: 0 }, subsidy: false, pending: [], target: null! },
      pol: null,
      // preenchidos nos passos 6–9, abaixo
      soc: null!,
      sfc: null!,
      econ: null!,
      fiscal: null!,
      classes: null!,
    };
  });

  // Invariante 3: Banco Central + dívida consolidada em exatamente 1 Império Marítimo e 1–2 Cidades-Estado (Φ_cred ≥ 0,65).
  // D1: BC entre 8% e 15% dos soberanos em 1771–1820, então a 2ª Cidade-Estado só ganha BC com ≥ 20 soberanos.
  const byType = (a: Archetype) => countries.filter((c) => c.archetype === a);
  const sovereigns = countries.filter((c) => c.archetype !== 'colonia' && c.archetype !== 'fronteira').length;
  const banked = [pick(r, byType('maritimo')), ...shuffle(r, byType('cidade')).slice(0, sovereigns >= 20 ? int(r, 1, 2) : 1)];
  for (const c of banked) Object.assign(c, { centralBank: true, phiCred: range(r, 0.65, 0.85) });
  banked[0].currency = 'BIM';

  // Invariante 1: ao menos 1 Império Marítimo candidato à industrialização; senão, promove o maior
  if (!byType('maritimo').some(isIndustrialCandidate)) {
    const owned = (c: Country) => land.filter((i) => owner[i] === c.id).length;
    const big = byType('maritimo').reduce((a, b) => (owned(b) > owned(a) ? b : a));
    big.coal = Math.max(big.coal, range(r, INDUSTRIAL.coal, 0.9));
    big.wageRatio = Math.max(big.wageRatio, range(r, INDUSTRIAL.wr, 4.0));
    big.gguild = Math.min(big.gguild, range(r, 0.2, INDUSTRIAL.gguild));
    big.uknow = Math.max(big.uknow, range(r, INDUSTRIAL.uknow, 0.65));
  }

  // Coerência mapa × país: a melhor bacia do país tem o Coal do país; população distribuída pela terra arável
  for (const c of countries) {
    const mine = land.filter((i) => owner[i] === c.id);
    const best = mine.reduce((a, b) => (provinces[b].coal > provinces[a].coal ? b : a));
    provinces[best].coal = c.coal;
    const w = mine.map((i) => provinces[i].arable + 0.2);
    const sum = w.reduce((a, b) => a + b, 0);
    mine.forEach((i, k) => (provinces[i].pop = (c.pop * w[k]) / sum));
  }

  const world: World = {
    global: { perezEra: 0, yFrontier: 4300, mach: 0, normTerritorialIntegrity: 0.15, normDecolonization: 0.05, globalMetallicRatio: 15.5, globalWaveRev: 0, borderVersion: 0 },
    countries,
    provinces,
    dip: emptyDip(),
  };

  // Passos 7–9: economia pré-industrial (B1), finanças públicas (A1, A2) e classes sob a IPF (A3)
  for (const c of countries) {
    const b = B1_START[c.archetype];
    const bFin = range(r, ...b.bFin);
    initEconomy(c, provinces, provinces[c.capital].coastal, range(r, ...b.comp), range(r, ...b.merc), c.centralBank ? Math.max(0.5, bFin) : bFin);
    initFiscal({ year: 1771, world }, c, r);
    initClasses(c, world.global.yFrontier);
  }
  initIndustry(world);
  addSociety(world, centroids, seed);
  addFinance({ year: 1771, world });
  for (const c of countries) initCulture(c);
  initPolitics(world, seed, 1771);
  return world;
}

/**
 * Povos, coortes e cidades. A TFR sai da faixa da A3.1 para a população crescer ao ritmo malthusiano do B1 (β = 0,015,
 * freio mais forte onde há alfabetização) + 0,2 p.p.; a sorteada faria os impérios crescerem 0,9% ao ano.
 * Também usado na migração v6→v7.
 */
export function addSociety(world: World, centroids: [number, number][], seed: number) {
  initPeoples(world.provinces, centroids, seed);
  for (const c of world.countries) {
    const growth = 0.015 * Math.log(wageBase(c) / (0.85 + c.demo.literacy)) + 0.002;
    c.demo.tfr = tfrFor(A31[demoKey(c.archetype, c.colonyType)].tfr, c.demo.e0, growth);
    initSociety(c, world.provinces);
  }
}

/** Crédito, setor externo e Gini calibrado (3c), depois de cidades e Tesouro. Também usado nas migrações. */
export function addFinance(s: Ctx) {
  for (const c of s.world.countries) {
    initSfc(s, c);
    initGini(c);
  }
}

/**
 * Passos 10 e 12 do Anexo 2: líder, grupos, coalizão e Ψ dos soberanos. Rng próprio derivado da semente, então
 * o mapa e os países são os mesmos da v3. Também usado na migração v3→v4.
 */
export function initPolitics(world: World, seed: number, year: number, t = 0) {
  const r = mulberry32((seed ^ 0x2545f491) >>> 0);
  for (const c of world.countries) {
    if (!sovereign(c)) continue;
    const groups = Object.fromEntries(GROUPS.map((g) => [g, { w: 0, loy: 0 }])) as NonNullable<Country['pol']>['groups'];
    c.pol = {
      leader: null!, // nasce no fim do laço: os traços leem a polarização, que lê Ψ
      groups,
      coalition: COALITION[c.regime],
      psi: { v: 0, mass: 0, elite: 0, state: 0, shock: 0 },
      crisis: null,
      // Carência de 12 meses (design): o jogador conhece o país antes da primeira crise. O vácuo depende da morte do monarca
      cooldown: Object.fromEntries((['fiscalRevolt', 'subsistence', 'company', 'crownFiscal', 'riot', 'gresham', 'luddite', 'regional', 'bankingCrisis', 'suddenStop', 'youthRevolt', 'corruptionScandal', 'ethnicCivilWar', 'cascade', 'wave1848', 'impeachment', 'autogolpe', 'juntaExit', 'planStagnation', 'tradeWar', 'refugeeWave'] as const).map((k) => [k, t + 12])),
      vacuumUntil: -1,
      revSince: -1,
      lastCoup: -1,
      reformWindowUntil: -1,
      juntaSince: -1,
      suffrageUntil: -1,
      groomed: false,
      ideo: initIdeology(c),
    };
    weigh({ year, world }, c);
    for (const g of GROUPS) groups[g].loy = target({ year, world }, c, g); // nasce na meta: sem crise no 1º mês
    updatePsi(c);
    c.pol.leader = newLeader(r, range(r, 25, 60), c, t);
  }
}

export function newGame1771(seed: number): GameState {
  const world = generateWorld1771(seed);
  return { schemaVersion: SCHEMA_VERSION, scenario: '1771', seed, tickIndex: 0, rng: (seed ^ 0x5bd1e995) >>> 0, year: 1771, month: 1, playerId: -1, world, events: [], history: [], quarters: [] };
}
