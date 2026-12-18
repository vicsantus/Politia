// Cores das lentes. Paleta categórica e rampa sequencial da skill dataviz (passos para fundo escuro).
// Lentes categóricas de mapa usam no máximo 3 cores (limite validado para "todos os pares"); o resto vira cinza.
import { ERA1_THETA, ERA2 } from '../engine/economy/industry.ts';
import type { Geometry, World } from '../engine/types.ts';

export type Lens = 'politico' | 'relevo' | 'recursos' | 'renda' | 'industria' | 'agitacao' | 'regime' | 'colonias';
export const LENSES: { id: Lens; label: string }[] = [
  { id: 'politico', label: 'Político' },
  { id: 'relevo', label: 'Relevo' },
  { id: 'recursos', label: 'Recursos' },
  { id: 'renda', label: 'Renda' },
  { id: 'industria', label: 'Indústria' },
  { id: 'agitacao', label: 'Agitação' },
  { id: 'regime', label: 'Regime' },
  { id: 'colonias', label: 'Colônias' },
];

const CAT = ['#338ced', '#e76624', '#00a888', '#d28e05', '#e24d8b', '#0aac23', '#9887ef', '#eb6263'];
const NEUTRAL = '#3d4654';
const SEQ = ['#0f4a96', '#1b64be', '#257de0', '#519ced', '#84b9f3', '#b6d5f8'];
const INCOME_BINS = [1000, 1500, 2200, 3000, 4000];
/** Ψ: 0,60 abre o motim e 0,72 é o limiar da revolução (crises.ts, regime.ts). */
const PSI_BINS = [0.15, 0.3, 0.45, 0.6, 0.72];
const PSI_LABELS = ['Calmo (< 0,15)', '0,15–0,30', '0,30–0,45', '0,45–0,60', 'Motim (0,60–0,72)', 'Revolução (≥ 0,72)'];

/** θ: 5% abre a Era 1 e 22% é o limiar da Era 2 (industry.ts). */
const THETA_BINS = [0.02, ERA1_THETA, 0.12, ERA2.theta, 0.35];
const THETA_LABELS = ['Sem fábricas (< 2%)', '2–5%', 'Mecanização (5–12%)', '12–22%', '22–35% (limiar da Era 2)', '≥ 35%'];

export interface LegendItem { color: string; label: string }
export interface LensPaint { fill: string[]; legend: LegendItem[] }

/** Lente política: coloração gulosa do grafo de vizinhança, para países vizinhos nunca terem a mesma cor. */
export function politicalColors(world: World, geometry: Geometry): string[] {
  const n = world.countries.length;
  const adj = Array.from({ length: n }, () => new Set<number>());
  const e = geometry.edges;
  for (let k = 0; k < e.length; k += 6) {
    const a = world.provinces[e[k]].owner, b = world.provinces[e[k + 1]].owner;
    if (a >= 0 && b >= 0 && a !== b) adj[a].add(b), adj[b].add(a);
  }
  const color = new Array<number>(n).fill(-1);
  const order = [...Array(n).keys()].sort((a, b) => adj[b].size - adj[a].size || a - b);
  for (const c of order) {
    const used = new Set([...adj[c]].map((o) => color[o]));
    color[c] = [...CAT.keys()].find((k) => !used.has(k)) ?? 0;
  }
  return world.countries.map((c, i) => (c.archetype === 'fronteira' ? '#5b5f66' : CAT[color[i]]));
}

function mix(a: string, b: string, t: number) {
  const p = (h: string, i: number) => parseInt(h.slice(1 + 2 * i, 3 + 2 * i), 16);
  return '#' + [0, 1, 2].map((i) => Math.round(p(a, i) + (p(b, i) - p(a, i)) * t).toString(16).padStart(2, '0')).join('');
}

const regimeGroup = (r: string) =>
  r.startsWith('Monarquia Limitada') || r.startsWith('Monarquia Eletiva') ? 1 : r.startsWith('República') ? 2 : r.startsWith('Monarquia') || r.startsWith('Império') ? 0 : -1;

export function paint(lens: Lens, world: World, political: string[]): LensPaint {
  const { provinces: P, countries: C } = world;
  const byOwner = (f: (ci: number) => string) => P.map((p) => (p.land ? f(p.owner) : ''));
  switch (lens) {
    case 'politico':
      return { fill: byOwner((o) => political[o]), legend: [] };
    case 'relevo': {
      const base = ['#5d7f4e', '#a08f55', '#2f6b45'];
      return {
        fill: P.map((p) => (p.land ? mix(base[p.biome], '#cfc8b8', Math.max(0, p.elevation - 0.55) * 2) : '')),
        legend: [
          { color: base[0], label: 'Temperado' },
          { color: base[1], label: 'Subtropical' },
          { color: base[2], label: 'Tropical' },
          { color: '#cfc8b8', label: 'Montanha' },
        ],
      };
    }
    case 'recursos':
      return {
        fill: P.map((p) => {
          if (!p.land) return '';
          const best = Math.max(p.coal, p.metals, p.plantation);
          if (best < 0.5) return NEUTRAL;
          return best === p.coal ? CAT[0] : best === p.metals ? CAT[1] : CAT[2];
        }),
        legend: [
          { color: CAT[0], label: 'Carvão' },
          { color: CAT[1], label: 'Prata/ouro' },
          { color: CAT[2], label: 'Plantation' },
          { color: NEUTRAL, label: 'Nenhum forte' },
        ],
      };
    case 'renda': {
      const bin = (v: number) => INCOME_BINS.filter((b) => v >= b).length;
      const edges = [0, ...INCOME_BINS];
      return {
        fill: byOwner((o) => SEQ[bin(C[o].gdpPerCap)]),
        legend: SEQ.map((color, i) => ({
          color,
          label: i === SEQ.length - 1 ? `≥ ${edges[i].toLocaleString('pt-BR')}` : `${i === 0 ? '<' : edges[i].toLocaleString('pt-BR') + '–'} ${edges[i + 1].toLocaleString('pt-BR')}`,
        })),
      };
    }
    case 'industria':
      return {
        fill: byOwner((o) => SEQ[THETA_BINS.filter((b) => C[o].econ.theta >= b).length]),
        legend: SEQ.map((color, i) => ({ color, label: THETA_LABELS[i] })),
      };
    case 'agitacao':
      return {
        fill: byOwner((o) => {
          const psi = C[o].pol?.psi.v;
          return psi === undefined ? NEUTRAL : SEQ[PSI_BINS.filter((b) => psi >= b).length];
        }),
        legend: [...SEQ.map((color, i) => ({ color, label: PSI_LABELS[i] })), { color: NEUTRAL, label: 'Sem política própria' }],
      };
    case 'regime':
      return {
        fill: byOwner((o) => {
          const g = regimeGroup(C[o].regime);
          return g < 0 ? NEUTRAL : CAT[g];
        }),
        legend: [
          { color: CAT[0], label: 'Monarquia absoluta' },
          { color: CAT[1], label: 'Monarquia limitada/eletiva' },
          { color: CAT[2], label: 'República oligárquica' },
          { color: NEUTRAL, label: 'Sem soberania' },
        ],
      };
    case 'colonias': {
      const metros = C.filter((c) => c.archetype === 'maritimo');
      const hue = new Map(metros.map((m, k) => [m.id, CAT[k]]));
      return {
        fill: byOwner((o) => {
          const c = C[o];
          if (hue.has(c.id)) return hue.get(c.id)!;
          if (c.metropole >= 0) return mix(hue.get(c.metropole)!, '#e8edf3', 0.5);
          return NEUTRAL;
        }),
        legend: [
          ...metros.map((m) => ({ color: hue.get(m.id)!, label: `${m.name} e colônias (claro)` })),
          { color: NEUTRAL, label: 'Sem vínculo colonial' },
        ],
      };
    }
  }
}
