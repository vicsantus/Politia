// Sedes e território dos países, comum aos dois cenários (doc 9 Anexo 2, passo 3).
import type { Rng } from '../rng.ts';
import type { Geometry, Province } from '../types.ts';

/** Um país por alocar: a província da sede e quantas ele quer. */
export interface Claim { seed: number; quota: number }

/** Escolhe a sede mais longe das já escolhidas (amostragem do ponto mais distante), com desempate aleatório. `fit` puxa para onde convém. */
export function seeder(r: Rng, centroids: Geometry['centroids']) {
  const seeds: number[] = [];
  const dist = (a: number, b: number) => Math.hypot(centroids[a][0] - centroids[b][0], centroids[a][1] - centroids[b][1]);
  const minDist = (i: number) => seeds.reduce((m, s) => Math.min(m, dist(i, s)), Infinity);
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
  return { seeds, dist, placeSeed };
}

/** Escala as metas para caber na terra de cada continente (fator limitado a 0,6–1,6). */
export function fitQuotas(provinces: Province[], claims: Claim[]) {
  const land = provinces.filter((p) => p.land), continents = Math.max(...land.map((p) => p.continent)) + 1;
  for (let c = 0; c < continents; c++) {
    const here = claims.filter((e) => provinces[e.seed].continent === c);
    const total = here.reduce((s, e) => s + e.quota, 0);
    const f = Math.max(0.6, Math.min(1.6, land.filter((p) => p.continent === c).length / total));
    for (const e of here) e.quota = Math.max(1, Math.round(e.quota * f));
  }
}

/**
 * Crescimento multi-fonte (Dijkstra): montanha custa mais, e cada país para na sua meta. A terra que sobra vai para o vizinho de menor `rank`; a primeira
 * rodada respeita `cap`, e a segunda só pega o que ficou cercado. Terra sem sede nenhuma por perto vai para o `heir` mais próximo. Grava os donos nas províncias.
 */
export function allocate<T extends Claim>(provinces: Province[], { centroids, neighbors }: Geometry, claims: T[], rule: { rank: (e: T) => number; cap?: (e: T) => number; heir: (e: T) => boolean }): number[] {
  const dist = (a: number, b: number) => Math.hypot(centroids[a][0] - centroids[b][0], centroids[a][1] - centroids[b][1]);
  const land = provinces.map((p, i) => (p.land ? i : -1)).filter((i) => i >= 0);
  const owner = new Array<number>(provinces.length).fill(-1);
  const size = new Array<number>(claims.length).fill(0);
  const frontier: [number, number, number][] = claims.map((e, id) => [0, e.seed, id]);
  while (frontier.length) {
    let m = 0;
    for (let k = 1; k < frontier.length; k++) if (frontier[k][0] < frontier[m][0]) m = k;
    const [cost, cell, id] = frontier[m];
    frontier[m] = frontier[frontier.length - 1];
    frontier.pop();
    if (owner[cell] >= 0 || size[id] >= claims[id].quota) continue;
    owner[cell] = id;
    size[id]++;
    for (const nb of neighbors[cell])
      if (provinces[nb].land && owner[nb] < 0) frontier.push([cost + dist(cell, nb) * (1 + 3 * provinces[nb].elevation ** 2), nb, id]);
  }
  for (const capped of [true, false])
    for (let changed = true; changed; ) {
      changed = false;
      for (const i of land) {
        if (owner[i] >= 0) continue;
        let best = -1;
        for (const nb of neighbors[i]) {
          const o = owner[nb];
          if (o < 0 || (capped && rule.cap && size[o] >= rule.cap(claims[o]))) continue;
          if (best < 0 || rule.rank(claims[o]) < rule.rank(claims[best])) best = o;
        }
        if (best >= 0) (owner[i] = best), size[best]++, (changed = true);
      }
    }
  for (const i of land)
    if (owner[i] < 0) {
      const cands = claims.map((e, id) => ({ e, id })).filter(({ e }) => rule.heir(e));
      owner[i] = cands.reduce((b, c) => (dist(i, c.e.seed) < dist(i, b.e.seed) ? c : b)).id;
    }
  land.forEach((i) => (provinces[i].owner = owner[i]));
  return owner;
}
