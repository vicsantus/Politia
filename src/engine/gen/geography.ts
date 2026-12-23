// Geografia comum aos cenários (doc 4 §1): continentes, relevo, biomas, rios e recursos.
// Tudo sai da semente; a geometria não vai para o save, é recalculada.
import { Delaunay } from 'd3-delaunay';
import { mulberry32, range, shuffle, type Rng } from '../rng.ts';
import type { Biome, Geometry, Province } from '../types.ts';

export const W = 1200;
export const H = 750;
const COLS = 40;
const ROWS = 24;
const EDGE_SEA = 80; // faixa de mar junto às bordas, em unidades do mapa
const MIN_ISLAND = 8; // ilhas menores viram mar: toda terra pertence a um continente

const clamp = (v: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));

function valueNoise(r: Rng) {
  const perm = shuffle(r, [...Array(256).keys()]);
  const vals = Array.from({ length: 256 }, () => r.next());
  const h = (x: number, y: number) => vals[perm[(perm[x & 255] + y) & 255]];
  const s = (t: number) => t * t * (3 - 2 * t);
  const noise = (x: number, y: number) => {
    const xi = Math.floor(x), yi = Math.floor(y);
    const u = s(x - xi), v = s(y - yi);
    const a = h(xi, yi), b = h(xi + 1, yi), c = h(xi, yi + 1), d = h(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  // fbm de 4 oitavas, resultado em ~0–1
  return (x: number, y: number) => {
    let sum = 0, amp = 1, norm = 0, f = 1;
    for (let o = 0; o < 4; o++) {
      sum += amp * noise(x * f, y * f);
      norm += amp;
      amp /= 2;
      f *= 2;
    }
    return sum / norm;
  };
}

/** Latitude em graus: 70°N no topo, 55°S embaixo. */
export const latitude = (y: number) => 70 - (125 * y) / H;

function biomeOf(lat: number): Biome {
  const a = Math.abs(lat);
  return a >= 35 ? 0 : a >= 23 ? 1 : 2;
}

interface Blob { cx: number; cy: number; rx: number; ry: number }

/** Continente-núcleo ao norte (temperado) + 2–3 outros em posições-modelo com variação. */
function continents(r: Rng): Blob[] {
  const j = (v: number, d: number) => v + range(r, -d, d);
  const k = r.next() < 0.5 ? 3 : 4;
  const core: Blob = { cx: j(0.5 * W, 0.04 * W), cy: j(0.33 * H, 0.02 * H), rx: j(0.24 * W, 0.02 * W), ry: j(0.27 * H, 0.02 * H) };
  const size = k === 3 ? 1.25 : 1;
  const north = r.next() < 0.5 ? { cx: 0.12 * W, cy: 0.3 * H } : { cx: 0.88 * W, cy: 0.3 * H };
  const souths = shuffle(r, [{ cx: 0.22 * W, cy: 0.77 * H }, { cx: 0.76 * W, cy: 0.77 * H }, { cx: 0.5 * W, cy: 0.8 * H }]);
  const slots = [north, ...souths.slice(0, k - 2)];
  return [
    core,
    ...slots.map((s) => ({
      cx: j(s.cx, 0.03 * W),
      cy: j(s.cy, 0.03 * H),
      rx: j(0.1 * W * size, 0.012 * W),
      ry: j(0.135 * H * size, 0.015 * H),
    })),
  ];
}

function polygonCentroid(poly: ArrayLike<[number, number]> & { length: number }): [number, number] {
  let a = 0, cx = 0, cy = 0;
  for (let i = 0; i < poly.length - 1; i++) {
    const [x0, y0] = poly[i], [x1, y1] = poly[i + 1];
    const c = x0 * y1 - x1 * y0;
    a += c;
    cx += (x0 + x1) * c;
    cy += (y0 + y1) * c;
  }
  return [cx / (3 * a), cy / (3 * a)];
}

export function generateGeography(seed: number): { geometry: Geometry; provinces: Province[] } {
  const r = mulberry32(seed);
  const sx = W / COLS, sy = H / ROWS;

  // Pontos em grade com jitter + 2 passes de Lloyd
  let pts: [number, number][] = [];
  for (let y = 0; y < ROWS; y++)
    for (let x = 0; x < COLS; x++) pts.push([(x + 0.5 + range(r, -0.4, 0.4)) * sx, (y + 0.5 + range(r, -0.4, 0.4)) * sy]);
  const bounds: [number, number, number, number] = [0, 0, W, H];
  for (let pass = 0; pass < 2; pass++) {
    const v = Delaunay.from(pts).voronoi(bounds);
    pts = pts.map((_, i) => polygonCentroid(v.cellPolygon(i)));
  }
  const vor = Delaunay.from(pts).voronoi(bounds);
  const n = pts.length;
  const polys = pts.map((_, i) => vor.cellPolygon(i));

  // Vizinhos = células com aresta Voronoi em comum
  const neighbors: number[][] = pts.map(() => []);
  const edges: number[] = [];
  const key = (p: [number, number]) => `${p[0].toFixed(4)},${p[1].toFixed(4)}`;
  for (let i = 0; i < n; i++) {
    const vi = new Set(polys[i].map(key));
    for (const jn of vor.delaunay.neighbors(i)) {
      if (jn <= i) continue;
      const shared = polys[jn].slice(0, -1).filter((p) => vi.has(key(p)));
      if (shared.length < 2) continue;
      neighbors[i].push(jn);
      neighbors[jn].push(i);
      edges.push(i, jn, shared[0][0], shared[0][1], shared[1][0], shared[1][1]);
    }
  }

  // Terra: blobs de continente + ruído
  const blobs = continents(r);
  const nLand = valueNoise(r), nElev = valueNoise(r), nCoal = valueNoise(r), nMetal = valueNoise(r), nMisc = valueNoise(r);
  const score = pts.map(([x, y]) => {
    let best = -Infinity, second = -Infinity;
    for (const b of blobs) {
      const v = 1 - Math.hypot((x - b.cx) / b.rx, (y - b.cy) / b.ry);
      if (v > best) [best, second] = [v, best];
      else if (v > second) second = v;
    }
    // estreito: perto de dois blobs ao mesmo tempo vira mar, para os continentes não se fundirem
    const strait = 3 * Math.max(0, second + 0.3);
    // margem: terra nunca encosta na borda do mapa
    const edge = 2 * Math.max(0, 1 - Math.min(x, W - x, y, H - y) / EDGE_SEA);
    return best + 0.5 * (nLand(x / 140, y / 140) - 0.5) - strait - edge;
  });
  const land = score.map((s) => s > 0);

  // Componentes conexos de terra; ilhas pequenas viram mar; id 0 = maior continente
  const comp = new Array<number>(n).fill(-1);
  const comps: number[][] = [];
  for (let i = 0; i < n; i++) {
    if (!land[i] || comp[i] >= 0) continue;
    const cells = [i];
    comp[i] = comps.length;
    for (let q = 0; q < cells.length; q++)
      for (const nb of neighbors[cells[q]]) if (land[nb] && comp[nb] < 0) { comp[nb] = comps.length; cells.push(nb); }
    comps.push(cells);
  }
  const order = comps.map((c, id) => ({ c, id })).filter((o) => o.c.length >= MIN_ISLAND).sort((a, b) => b.c.length - a.c.length || a.id - b.id);
  const continentOf = new Array<number>(n).fill(-1);
  order.forEach((o, rank) => o.c.forEach((cell) => (continentOf[cell] = rank)));
  for (let i = 0; i < n; i++) land[i] = continentOf[i] >= 0;

  const provinces: Province[] = pts.map(([x, y], i) => {
    const lat = latitude(y);
    const biome = biomeOf(lat);
    const isLand = land[i];
    const elevation = isLand ? clamp(0.15 + score[i] * 0.9 + 0.6 * (nElev(x / 90, y / 90) - 0.5)) : 0;
    return {
      land: isLand,
      owner: -1,
      continent: continentOf[i],
      elevation,
      biome,
      coastal: isLand && neighbors[i].some((nb) => !land[nb]),
      river: 0,
      arable: 0,
      coal: 0,
      metals: 0,
      plantation: 0,
      oil: 0, settlerMortality: 0,
      pop: 0,
      people: -1,
      urb: 0,
    };
  });

  // Rios: cada célula de terra escoa para o vizinho mais baixo
  const acc = new Array<number>(n).fill(0);
  const landIdx = provinces.map((p, i) => (p.land ? i : -1)).filter((i) => i >= 0);
  for (const i of [...landIdx].sort((a, b) => provinces[b].elevation - provinces[a].elevation || a - b)) {
    acc[i] += provinces[i].biome === 0 ? 1 : 1.3; // mais chuva nos trópicos
    let low = -1;
    for (const nb of neighbors[i]) if (low < 0 || provinces[nb].elevation < provinces[low].elevation) low = nb;
    if (low >= 0 && provinces[low].land && provinces[low].elevation < provinces[i].elevation) acc[low] += acc[i];
  }

  for (const i of landIdx) {
    const p = provinces[i];
    const [x, y] = pts[i];
    const e = p.elevation;
    p.river = clamp((acc[i] - 2) / 10);
    p.arable = clamp([0.75, 0.62, 0.5][p.biome] * (1 - e * e) + 0.2 * p.river + 0.3 * (nMisc(x / 60, y / 60) - 0.5));
    p.coal = clamp((nCoal(x / 70, y / 70) - 0.55) * 3.5) * [1, 0.55, 0.3][p.biome];
    p.metals = clamp((e - 0.4) * 2) * clamp((nMetal(x / 50, y / 50) - 0.35) * 2.5);
    p.plantation = p.biome === 0 ? 0 : clamp([0, 0.65, 0.85][p.biome] * (1 - e) * (p.coastal ? 1 : 0.75) + 0.2 * (nMisc(y / 60, x / 60) - 0.5));
    // Mortalidade de colonos por bioma (B4), −40% em altitude, faixa [12, 250]
    const base = [range(r, 12, 25), range(r, 25, 120), range(r, 70, 250)][p.biome];
    p.settlerMortality = Math.round(clamp(e > 0.6 ? base * 0.6 : base, 12, 250));
  }

  const paths = polys.map((poly) => 'M' + poly.slice(0, -1).map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join('L') + 'Z');

  return { geometry: { width: W, height: H, paths, centroids: pts, neighbors, edges }, provinces };
}
