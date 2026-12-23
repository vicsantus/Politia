// Cores das lentes. Paleta categórica e rampa sequencial da skill dataviz (passos para fundo escuro).
// Lentes categóricas de mapa usam no máximo 3 cores (limite validado para "todos os pares"); o resto vira cinza.
import { ERA1_THETA, ERA2 } from '../engine/economy/industry.ts';
import { seen, seenPol } from '../engine/observed.ts';
import { blocOf, cold } from '../engine/systems/blocs.ts';
import { enemies } from '../engine/systems/geo.ts';
import { TITLE } from '../engine/systems/regime.ts';
import { minorityShare } from '../engine/systems/society.ts';
import { ruling } from '../engine/systems/skills.ts';
import type { Geometry, IdeologyId, World } from '../engine/types.ts';

export type Lens = 'politico' | 'relevo' | 'recursos' | 'renda' | 'industria' | 'urbanizacao' | 'identidade' | 'agitacao' | 'regime' | 'ideologia' | 'colonias' | 'diplomacia' | 'blocos' | 'petroleo';
export const LENSES: { id: Lens; label: string }[] = [
  { id: 'politico', label: 'Político' },
  { id: 'relevo', label: 'Relevo' },
  { id: 'recursos', label: 'Recursos' },
  { id: 'renda', label: 'Renda' },
  { id: 'industria', label: 'Indústria' },
  { id: 'urbanizacao', label: 'Urbanização' },
  { id: 'identidade', label: 'Identidade' },
  { id: 'agitacao', label: 'Agitação' },
  { id: 'regime', label: 'Regime' },
  { id: 'ideologia', label: 'Ideologia' },
  { id: 'colonias', label: 'Colônias' },
  { id: 'diplomacia', label: 'Diplomacia' },
  { id: 'blocos', label: 'Blocos' },
  { id: 'petroleo', label: 'Petróleo' },
];

const CAT = ['#338ced', '#e76624', '#00a888', '#d28e05', '#e24d8b', '#0aac23', '#9887ef', '#eb6263'];
const NEUTRAL = '#3d4654';
const SEQ = ['#0f4a96', '#1b64be', '#257de0', '#519ced', '#84b9f3', '#b6d5f8'];
/** Degraus de renda até 4 mil dólares; quando a fronteira passa de 8 mil, eles se esticam em proporção até a metade dela. */
const INCOME_BINS = [1000, 1500, 2200, 3000, 4000];
const incomeBins = (front: number) => (front <= 8000 ? INCOME_BINS : INCOME_BINS.map((_, k) => +(1000 * (front / 2000) ** (k / 4)).toPrecision(2)));
/** Ψ: 0,60 abre o motim e 0,72 é o limiar da revolução (crises.ts, regime.ts). */
const PSI_BINS = [0.15, 0.3, 0.45, 0.6, 0.72];
const PSI_LABELS = ['Calmo (< 0,15)', '0,15–0,30', '0,30–0,45', '0,45–0,60', 'Motim ou revolta (0,60–0,72)', 'Crítico (≥ 0,72)'];

/** θ: 5% abre a Era 1 e 22% é o limiar da Era 2 (industry.ts). */
const THETA_BINS = [0.02, ERA1_THETA, 0.12, ERA2.theta, 0.35];
const THETA_LABELS = ['Sem fábricas (< 2%)', '2–5%', 'Mecanização (5–12%)', '12–22%', '22–35% (limiar da Era 2)', '≥ 35%'];

const URBAN_BINS = [0.05, 0.1, 0.2, 0.35, 0.6];
const URBAN_LABELS = ['Campo (< 5%)', '5–10%', '10–20%', '20–35%', '35–60%', 'Metrópole (≥ 60%)'];

export interface LegendItem { color: string; label: string }
export interface LensPaint { fill: string[]; legend: LegendItem[] }

/**
 * Lente política: coloração gulosa do grafo de vizinhança, para países vizinhos nunca terem a mesma cor. `prev`: as cores de antes de a
 * fronteira mudar; cada país fica com a sua enquanto nenhum vizinho a tiver.
 */
export function politicalColors(world: World, geometry: Geometry, prev: string[] = []): string[] {
  const n = world.countries.length;
  const adj = Array.from({ length: n }, () => new Set<number>());
  const e = geometry.edges;
  for (let k = 0; k < e.length; k += 6) {
    const a = world.provinces[e[k]].owner, b = world.provinces[e[k + 1]].owner;
    if (a >= 0 && b >= 0 && a !== b) adj[a].add(b), adj[b].add(a);
  }
  const color = new Array<number>(n).fill(-1);
  const order = [...Array(n).keys()].sort((a, b) => +(b < prev.length) - +(a < prev.length) || adj[b].size - adj[a].size || a - b);
  for (const c of order) {
    const used = new Set([...adj[c]].map((o) => color[o])), kept = CAT.indexOf(prev[c]);
    color[c] = kept >= 0 && !used.has(kept) ? kept : ([...CAT.keys()].find((k) => !used.has(k)) ?? 0);
  }
  return world.countries.map((c, i) => (c.archetype === 'fronteira' ? '#5b5f66' : CAT[color[i]]));
}

function mix(a: string, b: string, t: number) {
  const p = (h: string, i: number) => parseInt(h.slice(1 + 2 * i, 3 + 2 * i), 16);
  return '#' + [0, 1, 2].map((i) => Math.round(p(a, i) + (p(b, i) - p(a, i)) * t).toString(16).padStart(2, '0')).join('');
}

/** Regimes em que alguém além do governante conta, sem chegar a democracia; e as democracias. O resto dos 17 rótulos é autocracia fechada. */
const HYBRID = ['Monarquia Limitada', 'Monarquia Eletiva', 'República Oligárquica', 'República Censitária', 'República Revolucionária', 'Autocracia Eleitoral'];
const DEMOCRATIC = ['Monarquia Constitucional', 'Democracia Parlamentar', 'República Presidencial'];
const regimeGroup = (r: string) => (DEMOCRATIC.includes(r) ? 2 : HYBRID.includes(r) ? 1 : r in TITLE ? 0 : -1);

/** As 3 famílias que mais governam até 1870 têm cor própria. Fixas: a legenda é montada uma vez por lente. */
const FAMILY: Partial<Record<IdeologyId, string>> = { conservatism: CAT[0], nationalism: CAT[1], liberalism: CAT[2] };
const OTHER = '#a3adba';

/** `focus`: o país que a lente Diplomacia toma como centro (−1 = nenhum). */
export function paint(lens: Lens, world: World, political: string[], seed: number, year: number, focus = -1): LensPaint {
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
    case 'petroleo':
      return {
        fill: P.map((p) => (!p.land ? '' : p.oil === 0 ? NEUTRAL : SEQ[Math.min(5, 1 + Math.floor(p.oil * 5))])),
        legend: [{ color: NEUTRAL, label: 'Sem jazida' }, { color: SEQ[1], label: 'Jazida pequena' }, { color: SEQ[3], label: 'Média' }, { color: SEQ[5], label: 'Gigante' }],
      };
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
      const bins = incomeBins(world.global.yFrontier), bin = (v: number) => bins.filter((b) => v >= b).length;
      const edges = [0, ...bins];
      return {
        fill: byOwner((o) => SEQ[bin(seen(seed, year, C[o], 'gdp').value)]),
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
    case 'urbanizacao':
      return {
        fill: P.map((p) => (p.land ? SEQ[URBAN_BINS.filter((b) => p.urb >= b).length] : '')),
        legend: SEQ.map((color, i) => ({ color, label: URBAN_LABELS[i] })),
      };
    case 'identidade': {
      // Quase toda minoria tem parentes além da fronteira (99,7%); o que distingue é o povo já ter um país soberano
      const ruling = new Set(C.filter((c) => c.pol).map((c) => P[c.capital].people));
      return {
        fill: P.map((p) => (!p.land ? '' : minorityShare(p, P[C[p.owner].capital].people) === 0 ? CAT[0] : ruling.has(p.people) ? CAT[1] : CAT[2])),
        legend: [
          { color: CAT[0], label: 'Povo da capital' },
          { color: CAT[2], label: 'Minoria sem país' },
          { color: CAT[1], label: 'Minoria que governa outro país' },
        ],
      };
    }
    case 'agitacao':
      return {
        // Nas províncias de minoria vale o pior entre Ψ e as regiões: lealdade abaixo de 0,30 cai na faixa da revolta. Sob censura, o que os relatórios dizem
        fill: P.map((p) => {
          if (!p.land) return '';
          const c = C[p.owner];
          if (!c.pol) return NEUTRAL;
          const psi = seenPol(seed, year, c, 'psi').value;
          const heat = minorityShare(p, P[c.capital].people) > 0 ? Math.max(psi, 0.9 - seenPol(seed, year, c, 'GER').value) : psi;
          return SEQ[PSI_BINS.filter((b) => heat >= b).length];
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
          { color: CAT[0], label: 'Autocracia fechada' },
          { color: CAT[1], label: 'Limitado ou híbrido' },
          { color: CAT[2], label: 'Democracia' },
          { color: NEUTRAL, label: 'Sem soberania' },
        ],
      };
    case 'ideologia':
      return {
        fill: byOwner((o) => (C[o].pol ? (FAMILY[ruling(C[o])] ?? OTHER) : NEUTRAL)),
        legend: [
          { color: CAT[0], label: 'Conservadorismo' },
          { color: CAT[1], label: 'Nacionalismo' },
          { color: CAT[2], label: 'Liberalismo' },
          { color: OTHER, label: 'Outra família no poder' },
          { color: NEUTRAL, label: 'Sem soberania' },
        ],
      };
    case 'diplomacia': {
      const { pacts, rivals, sanctions } = world.dip, paired = (a: number, b: number, o: number) => (a === focus && b === o) || (a === o && b === focus);
      return {
        fill: byOwner((o) =>
          o === focus ? CAT[2]
          : enemies(world, focus, o) || rivals.some(([a, b]) => paired(a, b, o)) || sanctions.some((x) => paired(x.from, x.to, o)) ? CAT[1]
          : pacts.some((p) => paired(p.a, p.b, o)) ? CAT[0]
          : NEUTRAL),
        legend: [
          { color: CAT[2], label: 'País escolhido' },
          { color: CAT[0], label: 'Aliado ou com acordo' },
          { color: CAT[1], label: 'Inimigo, rival ou com sanção' },
          { color: NEUTRAL, label: 'Sem relação especial' },
        ],
      };
    }
    case 'blocos': {
      const { lead } = world.bloc, on = cold(world), name = (k: number) => (on ? C[lead[k]].name : '—');
      // A dependência segue a metrópole
      const side = (o: number) => blocOf(world, C[o].metropole >= 0 ? C[o].metropole : o);
      return {
        fill: byOwner((o) => { const k = side(o); return k === undefined ? NEUTRAL : CAT[k]; }),
        legend: on
          ? [{ color: CAT[0], label: `Bloco de ${name(0)}` }, { color: CAT[1], label: `Bloco de ${name(1)}` }, { color: CAT[2], label: 'Não alinhado' }, { color: NEUTRAL, label: 'Sem posição' }]
          : [{ color: NEUTRAL, label: 'O mundo não tem dois blocos hoje' }],
      };
    }
    case 'colonias': {
      // Quem anexa uma metrópole herda as colônias, seja de que tipo for
      const metros = C.filter((c) => c.alive && (c.archetype === 'maritimo' || C.some((o) => o.metropole === c.id)));
      const hue = new Map(metros.map((m, k) => [m.id, CAT[k % CAT.length]]));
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
