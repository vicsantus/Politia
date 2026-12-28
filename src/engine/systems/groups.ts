// Grupos de interesse (doc 2 §2 + doc 9 B3). Números de design: docs/pesquisa/equacoes/grupos.md.
import { signals } from '../economy/adapter.ts';
import { moneyless } from '../economy/planned.ts';
import { CEDULAR, ABOLITION, available, slavesOf, type Ctx } from '../unlock.ts';
import type { Country, GroupId, Tax } from '../types.ts';
import { affinity } from './ideology.ts';
import { ruling, skillMods } from './skills.ts';
import { cens, inCivilWar, dCens, netEmpire, rationed, treasury } from './state.ts';

export const GROUPS: GroupId[] = ['FA', 'GC', 'SIN', 'EA', 'BUR', 'IR', 'IE', 'GER'];
/** Grupos que existem no país: sem minorias não há GER. */
export const groupsOf = (c: Country) => GROUPS.filter((g) => g !== 'GER' || c.soc.minority > 0);
/** Lealdade da FA abaixo da qual a 1789 pode disparar (B3) e a repressão falha. */
export const FA_CRIT = 0.45;

/** Coalizão dominante por regime (Tabela B3.1; as duas últimas são design). */
export const COALITION: Record<string, GroupId[]> = {
  'Monarquia Absoluta': ['EA', 'IR', 'FA', 'BUR'],
  'Monarquia Absoluta Mercantil': ['EA', 'IR', 'FA', 'BUR'],
  'Monarquia Limitada': ['EA', 'GC'],
  'República Oligárquica': ['GC', 'BUR'],
  'Monarquia Eletiva': ['EA', 'IR', 'GER'],
  'Império Patrimonial': ['BUR', 'FA', 'EA'],
  'República Revolucionária': ['GC', 'IE', 'SIN'],
  'Império Bonapartista': ['FA', 'BUR', 'GC'],
};

const clip = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
/** Soldos atrasados sob crédito racionado (design; calibrado no sim: 1789 em ≥ 25% das rodadas). */
const K_ARREARS = 0.7;
/** Alíquota que de fato se cobra: tributo travado não pesa nos grupos. */
const effectiveRate = (s: Ctx, c: Country, k: Tax) => (available(s, c, k).ok ? c.policy.rates[k] : 0);

/** Receita (% do PIB) que conta no peso da burocracia sob planificação (design): com os 45–60% inteiros, ela teria metade do poder. */
const PLAN_BUR = 14;
/** Peso estrutural (anual): quem controla coerção, terra, comércio, ofícios e fábricas, cargos, púlpito, imprensa e as regiões. */
export function weigh(s: Ctx, c: Country) {
  const m = signals(c), a = c.axes, r = c.policy.rates, g = c.pol!.groups;
  const agr = m.agr / 100, merc = m.merc / 100, man = m.man / 100, ind = m.ind / 100;
  const raw: Record<GroupId, number> = {
    FA: (r.army / 4) * (0.5 + a.mil),
    GC: 3 * (merc + 0.5 * man * (1 - c.gguild) + 0.5 * ind),
    SIN: 1.5 * (man * c.gguild + c.demo.urban + 0.5 * ind),
    EA: 1.5 * agr * (0.5 + c.privest),
    BUR: 0.2 * (c.econ.plan ? Math.min(PLAN_BUR, treasury(c)) : treasury(c)) * c.cest,
    IR: a.cler * (agr + effectiveRate(s, c, 'tithe') / 20),
    IE: 8 * c.demo.literacy * c.demo.urban,
    GER: 0.8 * c.soc.minority,
  };
  const sum = GROUPS.reduce((s, k) => s + raw[k], 0);
  for (const k of GROUPS) g[k].w = raw[k] / sum;
}

export type TermKey =
  | 'coalition' | 'base' | 'army' | 'default' | 'service' | 'arrears' | 'protection' | 'centralBank' | 'privilege' | 'guilds'
  | 'subsidy' | 'excise' | 'wage' | 'land' | 'revenue' | 'cadastre' | 'tithe' | 'clergy' | 'liberty'
  | 'centralization' | 'landCustom' | 'regional' | 'schools' | 'autonomy' | 'income' | 'unemployment'
  | 'censorship' | 'corruption' | 'civilWar' | 'ideology' | 'skills' | 'empire' | 'slavery'
  | 'welfare' | 'modernTaxes' | 'labor' | 'inflation' | 'services' | 'way' | 'floor' | 'conformity';

/** Peso da ideologia no poder sobre a lealdade, por ponto de afinidade a mais ou a menos que a do conservadorismo de 1771 (design). */
const K_IDEOLOGY = 0.025;
/** O que o governo faz a um grupo: base pela coalizão, movida pelas alavancas, pela ideologia e pelas habilidades. */
const causes = (s: Ctx, c: Country, g: GroupId): [TermKey, number][] => [
  ...interests(s, c, g),
  ['ideology', K_IDEOLOGY * (affinity(ruling(c), g) - affinity('conservatism', g))],
  ['skills', skillMods(c).loy[g] ?? 0],
  ...(c.era >= 3 || c.mon.trend > 0.05 ? modern(c, g) : []),
  ...(c.econ.way ? ([['way', transition(c, g)]] as [TermKey, number][]) : []),
];

// Conformidade (design): o grupo se acostuma ao que dura, e a geração seguinte já nasce com aquilo. Só a raiva passa; quem ganha com o governo segue contente
/** Dor de agora: enquanto dura, ninguém se acostuma a ela. */
const ACUTE = new Set<TermKey>(['default', 'service', 'arrears', 'wage', 'unemployment', 'inflation', 'civilWar']);
/** Lealdade de quem não quer nem mal nem bem ao governo, e a pior que há. */
const NEUTRAL = 0.5, WORST = 0.05;
/** A mágoa de sempre cai pela metade a cada 14 anos, por mês. Com 10, a revolução de 1789 sumia de metade dos mundos. */
const SETTLE = 1 - 0.5 ** (1 / (12 * 14));
/** Piora que o grupo sente como golpe novo, por política ou por choque, e a parte da mágoa antiga que ela pode acordar. */
const NEW_BLOW = 0.02, NEW_SHOCK = 0.05, MEMORY = 1 / 6;
/** Só lembra quem lê sobre o que houve, e onde se pode escrever. */
const recall = (c: Country) => MEMORY * c.demo.literacy * (1 - cens(c));
/** Separa o que o governo faz de costume (nunca abaixo do fundo) da dor de agora. */
function mood(list: [TermKey, number][]): { usual: number; low: number; acute: number } {
  let raw = 0, acute = 0;
  for (const [k, v] of list) ACUTE.has(k) ? (acute += v) : (raw += v);
  return { usual: Math.max(WORST, raw), low: Math.max(0, WORST - raw), acute };
}
/** Termos da meta de lealdade. A soma recortada é a meta; a lista é o "Por quê?". */
export function terms(s: Ctx, c: Country, g: GroupId): [TermKey, number][] {
  const list = causes(s, c, g), { low } = mood(list), { calm } = c.pol!.groups[g];
  return [...list, ...(low ? ([['floor', low]] as [TermKey, number][]) : []), ...(calm ? ([['conformity', calm]] as [TermKey, number][]) : [])];
}
/** Transição socialista (doc 8; design). Zero em quem já tinha plano no dia em que a conta começou. */
function transition(c: Country, g: GroupId): number {
  const w = c.econ.way!, queue = c.econ.plan ? w.short - w.short0 : 0;
  switch (g) {
    case 'BUR': return 0.2 * (w.nomen - 0.45) * +(w.phase >= 2) - (w.councils ? 0.08 : 0);
    case 'SIN': return (w.councils ? 0.06 : 0) - 0.4 * queue + (w.phase >= 3 ? 0.08 : 0);
    case 'IE': return (w.councils ? 0.06 : 0) - 0.3 * queue;
    case 'GC': return w.phase === 1 ? -0.12 * w.heights : w.exit === 'dual' ? 0.1 * w.market : 0;
    case 'EA': return -0.12 * clip(w.scissors - 1.5, 0, 2);
    default: return 0;
  }
}
/** Imposto, gasto social, trabalho e carestia modernos (doc 1; design). Só entram na conta quando existem. */
function modern(c: Country, g: GroupId): [TermKey, number][] {
  const r = c.policy.rates, costly = -0.8 * Math.min(0.25, Math.max(0, c.mon.trend - 0.05));
  switch (g) {
    case 'GC':
      return [['modernTaxes', -(r.corp / 45) * 0.12 - r.wealth * 0.05 - Math.max(0, r.income - 25) / 200 - (r.payroll / 35) * 0.05], ['labor', -0.06 * (r.unions / 100) - 0.05 * (r.epl / 100) - 0.002 * Math.max(0, r.minWage - 40)], ['inflation', costly]];
    case 'SIN':
      return [['welfare', 0.008 * r.transfers + 0.01 * r.health + 0.0006 * r.jobless], ['modernTaxes', -(r.vat / 27) * 0.08 - (r.payroll / 35) * 0.05], ['labor', 0.1 * (r.unions / 100) + 0.05 * (r.epl / 100) + 0.0012 * Math.min(60, r.minWage)], ['inflation', 1.3 * costly]];
    case 'EA':
      return [['modernTaxes', -0.03 * r.lvt - 0.03 * r.wealth], ['inflation', 0.5 * costly]];
    case 'BUR':
      return [['services', 0.01 * r.admin], ['inflation', costly]];
    case 'IE':
      return [['services', 0.012 * Math.max(0, r.schools - 1) + 0.005 * r.health], ['inflation', 0.5 * costly]];
    default:
      return [];
  }
}
function interests(s: Ctx, c: Country, g: GroupId): [TermKey, number][] {
  const r = c.policy.rates, a = c.axes;
  const since = c.fiscal.lastDefault < 0 ? Infinity : s.year - c.fiscal.lastDefault;
  const base: [TermKey, number] = c.pol!.coalition.includes(g) ? ['coalition', 0.65] : ['base', 0.5];
  switch (g) {
    case 'FA': {
      const m = signals(c); // só aqui: para os 8 grupos, todo mês, eram 12% do tick
      // Soldos atrasados: calote recente, serviço da dívida acima de 45% da receita, ou déficit sem crédito (design)
      const arrears = rationed(s, c) ? 0.5 * (m.deficit / 10) : 0; // % do PIB/ano não pago (state.ts)
      return [
        base,
        ['army', 0.5 * clip(r.army / Math.max(0.5, c.policy.target.army) - 1, -1, 0.3)],
        ['default', since < 2 ? -0.2 : 0],
        ['service', moneyless(c) ? 0 : -0.8 * Math.max(0, m.fiscalStress / 100 - 0.45)],
        ['arrears', -K_ARREARS * Math.min(1, arrears / Math.max(0.5, r.army))],
      ];
    }
    case 'GC':
      return [base, ['protection', 0.15 * (clip(100 * c.econ.merc, 0, 100) / 100)], ['centralBank', c.centralBank ? 0.05 : 0], ['default', since < 10 ? -0.25 : 0], ['privilege', -0.15 * c.privest], ['income', -Math.min(CEDULAR, effectiveRate(s, c, 'income')) / 40 * (c.era >= 3 ? 0.4 : 1)], ['empire', clip(0.03 * netEmpire(c), -0.06, 0.06)]];
    case 'SIN':
      return [base, ['guilds', 0.15 * c.gguild], ['subsidy', c.policy.subsidy ? 0.08 : 0], ['excise', -effectiveRate(s, c, 'excise') / 60], ['wage', c.wageRatio < 1 ? -0.15 : 0], ['unemployment', -0.4 * Math.max(0, (100 * c.sfc.u) / 100 - 0.06)]];
    case 'EA':
      return [base, ['privilege', 0.15 * c.privest], ['land', -r.land / 50]];
    case 'BUR':
      return [base, ['revenue', 0.15 * clip(treasury(c) / 10 - 1, -1, 1)], ['cadastre', r.cadastre > 0 ? 0.05 : 0], ['default', since < 2 ? -0.2 : 0]];
    case 'IR':
      return [base, ['tithe', effectiveRate(s, c, 'tithe') / 50], ['clergy', 0.1 * a.cler], ['privilege', 0.1 * c.privest], ['censorship', 0.06 * dCens(c)]];
    case 'IE':
      // Censura e corrupção contam a partir do costume do país: pelo nível, a IE nasceria sabotando em 3 de cada 4 soberanos
      return [base, ['liberty', 0.2 * a.lib], ['privilege', -0.15 * c.privest], ['clergy', -0.1 * a.cler], ['censorship', -0.25 * dCens(c)], ['corruption', -0.15 * Math.max(0, c.fiscal.iq0 - c.fiscal.iq)], ['slavery', slavery(s, c)]];
    case 'GER': // A terra é medida contra o costume: pela alíquota em si, 39% dos Continentais nasceriam em revolta
      return [
        base,
        ['centralization', -0.2 * Math.max(0, c.fiscal.lAdm - 0.3) * (c.soc.autonomy ? 0.3 : 1)],
        ['landCustom', -clip((r.land - c.policy.target.land) / 30, 0, 0.3)],
        ['regional', -0.2 * c.soc.ineq],
        ['schools', -0.05 * Math.min(2, r.schools)],
        ['autonomy', c.soc.autonomy ? 0.2 : 0],
        ['civilWar', inCivilWar(c) ? -0.15 : 0],
      ];
  }
}

/** Manter a escravidão contra a pressão do mundo afasta os intelectuais (doc 9 B4; design). */
const slavery = ({ world: w }: Ctx, c: Country) => (w.global.abolitionPressure >= ABOLITION && slavesOf(w, c).some((o) => !o.freeing) ? -0.08 * w.global.abolitionPressure : 0);

/** Meta de lealdade. */
export const target = (s: Ctx, c: Country, g: GroupId) => clip(terms(s, c, g).reduce((t, [, v]) => t + v, 0), WORST, 0.95);

/** Mensal: o grupo se acostuma um pouco mais, e a lealdade persegue a meta com meia-vida de ~8 meses. */
export function monthGroups(s: Ctx, c: Country) {
  for (const g of GROUPS) {
    const x = c.pol!.groups[g], { usual, acute } = mood(causes(s, c, g)), sore = Math.max(0, NEUTRAL - usual);
    if (sore - x.sore >= NEW_BLOW) x.calm *= 1 - recall(c);
    x.calm = Math.min(sore, x.calm + (sore - x.calm) * SETTLE); // quem se alivia esquece na hora: apertar de novo é golpe novo
    x.sore = sore;
    x.loy += (clip(usual + acute + x.calm, WORST, 0.95) - x.loy) / 12;
  }
}

/** Choque direto (decreto, crise, ruptura); se dissipa rumo à meta. */
export function shock(c: Country, d: Partial<Record<GroupId, number>>) {
  if (!c.pol) return;
  for (const [g, v] of Object.entries(d) as [GroupId, number][]) {
    const x = c.pol.groups[g];
    x.loy = clip(x.loy + v);
    if (v <= -NEW_SHOCK) x.calm *= 1 - recall(c);
  }
}

/** Confiança nas instituições: lealdade média ponderada pelo peso. */
export const trust = (c: Country) => GROUPS.reduce((s, g) => s + c.pol!.groups[g].w * c.pol!.groups[g].loy, 0);

/** Grupo de maior peso da coalizão dominante (a IA escolhe pelo custo dele). */
export const strongest = (c: Country) => c.pol!.coalition.reduce((a, b) => (c.pol!.groups[b].w > c.pol!.groups[a].w ? b : a));
