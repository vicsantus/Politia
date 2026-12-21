// Topologia dos países, derivada das províncias (doc 4 §1): nada vai para o save. Não importa outros sistemas, para não fechar
// ciclo de módulos entre comércio, ideologia e economia. docs/pesquisa/equacoes/geopolitica-doc4.md.
import { generateGeography } from '../gen/geography.ts';
import type { World } from '../types.ts';

export interface Topo {
  coastal: boolean[];
  adj: Set<number>[]; // vizinhos terrestres
  conts: Set<number>[];
  dist: number[][]; // entre centros dos países; 1 = 250 unidades do mapa
}

const geometries = new Map<number, ReturnType<typeof generateGeography>['geometry']>();
const geometryOf = (seed: number) => {
  let g = geometries.get(seed);
  if (!g) {
    if (geometries.size > 4) geometries.clear();
    geometries.set(seed, (g = generateGeography(seed).geometry));
  }
  return g;
};

let cached: { seed: number; version: number; n: number; topo: Topo } | null = null;

/** Litoral, vizinhos e distâncias. Fica em cache até as fronteiras mudarem: quem troca o dono de uma província soma 1 a `borderVersion`. */
export function topology(seed: number, w: World): Topo {
  const version = w.global.borderVersion, n = w.countries.length;
  if (cached && cached.seed === seed && cached.version === version && cached.n === n) return cached.topo;
  const { centroids, edges } = geometryOf(seed);
  const coastal = new Array<boolean>(n).fill(false), count = new Array<number>(n).fill(0);
  const cx = new Array<number>(n).fill(0), cy = new Array<number>(n).fill(0);
  const conts = Array.from({ length: n }, () => new Set<number>()), adj = Array.from({ length: n }, () => new Set<number>());
  w.provinces.forEach((p, i) => {
    if (!p.land || p.owner < 0) return;
    const o = p.owner;
    if (p.coastal) coastal[o] = true;
    count[o]++;
    cx[o] += centroids[i][0];
    cy[o] += centroids[i][1];
    conts[o].add(p.continent);
  });
  for (let i = 0; i < n; i++) if (count[i]) (cx[i] /= count[i]), (cy[i] /= count[i]);
  for (let k = 0; k < edges.length; k += 6) {
    const a = w.provinces[edges[k]].owner, b = w.provinces[edges[k + 1]].owner;
    if (a >= 0 && b >= 0 && a !== b) adj[a].add(b), adj[b].add(a);
  }
  // Pelo mar o frete é um pouco menor; de um continente a outro sem litoral, 50% maior (design)
  const dist = cx.map((x, i) => cx.map((_, j) => {
    if (i === j) return 0;
    const overseas = [...conts[i]].some((k) => conts[j].has(k)) ? 1 : coastal[i] && coastal[j] ? 0.95 : 1.5;
    return Math.max(adj[i].has(j) ? 0.45 : 0.7, (Math.hypot(x - cx[j], cy[i] - cy[j]) / 250) * overseas);
  }));
  const topo = { coastal, adj, conts, dist };
  cached = { seed, version, n, topo };
  return topo;
}

/** Povos com província em cada país. */
export function peoplesOf(w: World): Map<number, Set<number>> {
  const out = new Map<number, Set<number>>();
  for (const p of w.provinces) if (p.owner >= 0) (out.get(p.owner) ?? out.set(p.owner, new Set()).get(p.owner)!).add(p.people);
  return out;
}

/**
 * Custo de não ter litoral (doc 4 §1): 0 na costa; senão depende de quantos vizinhos dão saída ao mar. Com `politics`, vizinho rival ou
 * que participa de sanção não conta.
 */
export function transitPenalty(w: World, topo: Topo, id: number, politics: boolean): number {
  if (topo.coastal[id]) return 0;
  const { rivals, sanctions } = w.dip;
  const closed = (nb: number) => politics && (rivals.some(([a, b]) => (a === id && b === nb) || (a === nb && b === id)) || sanctions.some((s) => (s.from === nb && s.to === id) || (s.from === id && s.to === nb)));
  const free = [...topo.adj[id]].filter((nb) => topo.coastal[nb] && !closed(nb)).length;
  return free === 0 ? 0.75 : (free === 1 ? 0.45 : 0.22) * (1 - 0.5 * w.countries[id].fiscal.iq);
}
