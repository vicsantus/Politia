// generateWorld1771 — doc 9 Anexo 2, passos 1–5 (B5.1, B4, invariantes de B5).
// Passos 6–14 (demografia, classes, 9 eixos, grupos, ideologias, líderes, comércio, desbloqueios) entram na Fase 2+.
import { int, mulberry32, pick, range, shuffle, type Rng } from '../rng.ts';
import { SCHEMA_VERSION, type Archetype, type ColonyType, type Country, type GameState, type Province, type World } from '../types.ts';
import { generateGeography } from './geography.ts';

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
  fronteira: { count: [3, 4], prov: [4, 8], pop: [0.5, 4], gdp: [730, 1050], cest: [0.05, 0.15], kcad: [0, 0.05], coal: [0.05, 0.4], uknow: [0.02, 0.08], gguild: [0, 0], privest: [0.1, 0.25], debt: [0, 0], wr: [0.6, 1.0], regimes: ['Descentralizado / Chefias'] },
};

export const ARCHETYPES: Archetype[] = ['maritimo', 'continental', 'agrario', 'cidade', 'colonia', 'fronteira'];
const SOVEREIGN: Archetype[] = ['maritimo', 'cidade', 'continental', 'agrario'];
/** Quem absorve terra sem dono primeiro: entidades frouxas antes das centralizadas. */
const ABSORB: Archetype[] = ['fronteira', 'colonia', 'continental', 'agrario', 'maritimo', 'cidade'];

/** Limiares do invariante 1 (B5): Coal ≥ 0,75, WR_bb ≥ 3,0, G_guild ≤ 0,30, U_know ≥ 0,50. */
export const INDUSTRIAL = { coal: 0.75, wr: 3.0, gguild: 0.3, uknow: 0.5 };
export const isIndustrialCandidate = (c: Country) =>
  c.coal >= INDUSTRIAL.coal && c.wageRatio >= INDUSTRIAL.wr && c.gguild <= INDUSTRIAL.gguild && c.uknow >= INDUSTRIAL.uknow;

const SYL = ['ar', 'bel', 'cor', 'dan', 'el', 'fa', 'gor', 'hal', 'is', 'ka', 'lor', 'mar', 'nor', 'os', 'pra', 'ral', 'sa', 'tor', 'ul', 'ven', 'zar', 'qui', 'bra', 'mon', 'tes', 'ri', 'va', 'lin', 'go', 'dra'];
function makeName(r: Rng, used: Set<string>): string {
  for (;;) {
    const syl = Array.from({ length: int(r, 2, 3) }, () => pick(r, SYL));
    if (new Set(syl).size < syl.length) continue; // sem sílaba repetida ("Brabra")
    const name = syl.join('').replace(/^./, (ch) => ch.toUpperCase());
    if (!used.has(name)) return used.add(name), name;
  }
}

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

  // Atributos dos países (B5.1)
  const used = new Set<string>();
  const countries: Country[] = entities.map((e, id) => {
    const s = B51[e.archetype];
    const v = (k: R2) => range(r, k[0], k[1]);
    const settler = e.colonyType === 'povoamento';
    return {
      id,
      name: makeName(r, used),
      archetype: e.archetype,
      capital: e.seed,
      metropole: e.metropole,
      colonyType: e.colonyType,
      pop: v(s.pop),
      gdpPerCap: Math.round(v(s.gdp)),
      cest: v(s.cest),
      kcad: v(s.kcad),
      coal: v(s.coal),
      uknow: v(s.uknow),
      gguild: v(s.gguild),
      privest: v(s.privest),
      wageRatio: e.archetype === 'colonia' ? (settler ? range(r, 2.0, 3.0) : range(r, 0.8, 1.5)) : v(s.wr),
      phiCred: e.archetype === 'continental' ? range(r, 0.1, 0.35) : range(r, 0.3, 0.6),
      forcedLabor: e.colonyType === 'plantation' ? range(r, 0.35, 0.75) : e.colonyType === 'extrativa' ? range(r, 0.2, 0.5) : 0,
      regime: settler ? 'Dependente (Assembleia local)' : pick(r, s.regimes),
      currency: e.archetype === 'colonia' ? 'METROPOLE' : e.archetype === 'fronteira' ? 'ESCAMBO' : e.archetype === 'cidade' ? 'BIM' : e.archetype === 'agrario' ? 'MET' : pick(r, ['MET', 'BIM'] as const),
      centralBank: false,
      debtPct: Math.round(v(s.debt)),
    };
  });

  // Invariante 3: Banco Central + dívida consolidada em exatamente 1 Império Marítimo e 1–2 Cidades-Estado (Φ_cred ≥ 0,65)
  const byType = (a: Archetype) => countries.filter((c) => c.archetype === a);
  const banked = [pick(r, byType('maritimo')), ...shuffle(r, byType('cidade')).slice(0, int(r, 1, 2))];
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

  return {
    global: { perezEra: 0, yFrontier: 4300, normTerritorialIntegrity: 0.15, normDecolonization: 0.05, globalMetallicRatio: 15.5, globalWaveRev: 0 },
    countries,
    provinces,
  };
}

export function newGame1771(seed: number): GameState {
  return { schemaVersion: SCHEMA_VERSION, scenario: '1771', seed, tickIndex: 0, year: 1771, month: 1, playerId: -1, world: generateWorld1771(seed) };
}
