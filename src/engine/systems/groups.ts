// Grupos de interesse (doc 2 §2 + doc 9 B3). Números de design: docs/pesquisa/equacoes/grupos.md.
import { signals } from '../economy/adapter.ts';
import { available, type Ctx } from '../unlock.ts';
import type { Country, GroupId, Tax } from '../types.ts';
import { rationed, treasury } from './state.ts';

export const GROUPS: GroupId[] = ['FA', 'GC', 'SIN', 'EA', 'BUR', 'IR', 'IE'];
/** Lealdade da FA abaixo da qual a 1789 pode disparar (B3) e a repressão falha. */
export const FA_CRIT = 0.45;

/** Coalizão dominante por regime (Tabela B3.1; as duas últimas são design). */
export const COALITION: Record<string, GroupId[]> = {
  'Monarquia Absoluta': ['EA', 'IR', 'FA', 'BUR'],
  'Monarquia Absoluta Mercantil': ['EA', 'IR', 'FA', 'BUR'],
  'Monarquia Limitada': ['EA', 'GC'],
  'República Oligárquica': ['GC', 'BUR'],
  'Monarquia Eletiva': ['EA', 'IR'],
  'Império Patrimonial': ['BUR', 'FA', 'EA'],
  'República Revolucionária': ['GC', 'IE', 'SIN'],
  'Império Bonapartista': ['FA', 'BUR', 'GC'],
};

const clip = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
/** Soldos atrasados sob crédito racionado (design; calibrado no sim: 1789 em ≥ 25% das rodadas). */
const K_ARREARS = 0.35;
/** Alíquota que de fato se cobra: tributo travado não pesa nos grupos. */
const effectiveRate = (s: Ctx, c: Country, k: Tax) => (available(s, c, k).ok ? c.policy.rates[k] : 0);

/** Peso estrutural (anual): quem controla coerção, terra, comércio, ofícios, cargos, púlpito e imprensa. */
export function weigh(s: Ctx, c: Country) {
  const m = signals(c), a = c.axes, r = c.policy.rates, g = c.pol!.groups;
  const agr = m.agr / 100, merc = m.merc / 100, man = m.man / 100;
  const raw: Record<GroupId, number> = {
    FA: (r.army / 4) * (0.5 + a.mil),
    GC: 3 * (merc + 0.5 * man * (1 - c.gguild)),
    SIN: 1.5 * (man * c.gguild + c.demo.urban),
    EA: 1.5 * agr * (0.5 + c.privest),
    BUR: 0.2 * treasury(c) * c.cest,
    IR: a.cler * (agr + effectiveRate(s, c, 'tithe') / 20),
    IE: 8 * c.demo.literacy * c.demo.urban,
  };
  const sum = GROUPS.reduce((s, k) => s + raw[k], 0);
  for (const k of GROUPS) g[k].w = raw[k] / sum;
}

/** Meta de lealdade: base pela coalizão, movida pelas alavancas. */
export function target(s: Ctx, c: Country, g: GroupId): number {
  const r = c.policy.rates, a = c.axes, m = signals(c);
  const since = c.fiscal.lastDefault < 0 ? Infinity : s.year - c.fiscal.lastDefault;
  let t = c.pol!.coalition.includes(g) ? 0.65 : 0.5;
  switch (g) {
    case 'FA': {
      // Soldos atrasados: calote recente, serviço da dívida acima de 45% da receita, ou déficit sem crédito (design)
      const arrears = rationed(s, c) ? 0.5 * (m.deficit / 10) : 0; // % do PIB/ano não pago (state.ts)
      t += 0.5 * clip(r.army / Math.max(0.5, c.policy.target.army) - 1, -1, 0.3) - (since < 2 ? 0.2 : 0) - 0.8 * Math.max(0, m.fiscalStress / 100 - 0.45);
      t -= K_ARREARS * Math.min(1, arrears / Math.max(0.5, r.army));
      break;
    }
    case 'GC':
      t += 0.15 * (m.protection / 100) + (c.centralBank ? 0.05 : 0) - (since < 10 ? 0.25 : 0) - 0.15 * c.privest;
      break;
    case 'SIN':
      t += 0.15 * c.gguild + (c.policy.subsidy ? 0.08 : 0) - effectiveRate(s, c, 'excise') / 60 - (c.wageRatio < 1 ? 0.15 : 0);
      break;
    case 'EA':
      t += 0.15 * c.privest - r.land / 50;
      break;
    case 'BUR':
      t += 0.15 * clip(treasury(c) / 10 - 1, -1, 1) + (r.cadastre > 0 ? 0.05 : 0) - (since < 2 ? 0.2 : 0);
      break;
    case 'IR':
      t += effectiveRate(s, c, 'tithe') / 50 + 0.1 * a.cler + 0.1 * c.privest;
      break;
    case 'IE':
      t += 0.2 * a.lib - 0.15 * c.privest - 0.1 * a.cler;
      break;
  }
  return clip(t, 0.05, 0.95);
}

/** Mensal: a lealdade persegue a meta com meia-vida de ~8 meses. */
export function monthGroups(s: Ctx, c: Country) {
  for (const g of GROUPS) c.pol!.groups[g].loy += (target(s, c, g) - c.pol!.groups[g].loy) / 12;
}

/** Choque direto (decreto, crise, ruptura); se dissipa rumo à meta. */
export function shock(c: Country, d: Partial<Record<GroupId, number>>) {
  if (!c.pol) return;
  for (const [g, v] of Object.entries(d) as [GroupId, number][]) c.pol.groups[g].loy = clip(c.pol.groups[g].loy + v);
}

/** Confiança nas instituições: lealdade média ponderada pelo peso. */
export const trust = (c: Country) => GROUPS.reduce((s, g) => s + c.pol!.groups[g].w * c.pol!.groups[g].loy, 0);

/** Grupo de maior peso da coalizão dominante (a IA escolhe pelo custo dele). */
export const strongest = (c: Country) => c.pol!.coalition.reduce((a, b) => (c.pol!.groups[b].w > c.pol!.groups[a].w ? b : a));
