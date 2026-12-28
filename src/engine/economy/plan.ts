// Economia planificada (modo PLAN, doc 9 C3 e doc 8): cresce enquanto há gente no campo para virar operário; depois o capital rende cada vez
// menos e a produtividade para. Equações e design: docs/pesquisa/equacoes/sfc-3c.md. Só abre na Era 4 (unlock.ts).
import { collect, fillHistory } from '../systems/state.ts';
import type { Country } from '../types.ts';
import { marketShare, matureWay, moneyless, primitive, settlePlan, wayFactory } from './planned.ts';
import type { Ctx } from '../unlock.ts';
import { offGold, setCurrency } from './money.ts';
import { THETA_MAX } from './limits.ts';
import { output, potentialGdp } from './organic.ts';
import { keepGap } from './sfc.ts';

/** Parte do capital na CES, investimento (% do PIB) e depreciação por ano. */
const ALPHA_K = 0.35, INVEST = 0.32, DELTA_K = 0.05;
/** Parte do capital de entrada que sempre sobra (design). */
export const K_MIN = 0.1;
/** K/Y na entrada; a elasticidade vai de 0,30 a 0,40 na planificação soviética. */
const KY0 = 2, SIGMA0 = 0.35;
/** Ritmo cheio: 1,5 p.p. do trabalho por ano para a fábrica e produtividade +2,8% ao ano (URSS, 1950–59). */
const MOBILIZE = 0.015, TFP = 0.028;
/** Reserva de trabalho rural abaixo da qual os dois ritmos caem. */
const RESERVE = 0.25;
/** K/Y, em múltiplos do de entrada, e anos de produtividade parada que abrem a estagnação. */
export const STAGNATION = { ky: 2.2, years: 4 };

const clip = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));

/** CES normalizada: no dia da entrada devolve exatamente o produto industrial do mercado. */
export function planOutput(c: Country): number {
  const p = c.econ.plan!, rho = (p.sigma - 1) / p.sigma;
  return p.y0 * p.a * (ALPHA_K * (p.k / p.k0) ** rho + (1 - ALPHA_K) * ((c.econ.theta * c.pop) / p.l0) ** rho) ** (1 / rho);
}
/** Razão capital-produto. */
export const planKY = (c: Country) => c.econ.plan!.k / potentialGdp(c);
const kyRel = (c: Country) => planKY(c) / c.econ.plan!.ky0;
/** Quanto do ritmo cheio a reserva de mão de obra ainda sustenta, 0–1. */
const slack = (c: Country) => clip(Math.min(c.econ.agrLabor * (1 - c.econ.theta), 2.5 * (THETA_MAX - c.econ.theta)) / RESERVE);
/** Crescimento da produtividade por ano: a reserva empurra, o excesso de capital freia. */
export const planTfp = (c: Country) =>
  clip(TFP * slack(c) - 0.015 * Math.max(0, kyRel(c) - 1.15) * (SIGMA0 / c.econ.plan!.sigma), -0.008, 0.03);

/** Trimestral: acumula capital e devolve a nova fatia da indústria no trabalho. */
export function quarterPlan(c: Country): number {
  const p = c.econ.plan!;
  p.a *= 1 + planTfp(c) / 4;
  // Sem dinheiro, investe-se o que os serviços deixam das deduções. O piso segura a CES, que não aceita capital zero
  p.k = Math.max(K_MIN * p.k0, p.k + ((moneyless(c) ? c.fiscal.spending.plan / 100 : INVEST * primitive(c)) * potentialGdp(c) - DELTA_K * p.k) / 4);
  return Math.min(THETA_MAX, c.econ.theta + (MOBILIZE * primitive(c) * slack(c)) / 4);
}
/** Janeiro: conta os anos de produtividade parada. */
export function yearPlan(c: Country) {
  const p = c.econ.plan;
  if (p) p.low = planTfp(c) <= 0 ? p.low + 1 : 0;
}
export const stagnant = (c: Country) => !!c.econ.plan && kyRel(c) > STAGNATION.ky && c.econ.plan.low >= STAGNATION.years;

/** Excedente das estatais (% do PIB): leva a receita a 45–60% do PIB (Tabela C3.1) e murcha quando o capital deixa de render. */
export const planSurplus = (c: Country, taxes: number) =>
  (1 - marketShare(c)) * Math.max(0, (45 + 15 * c.cest) * clip(1 - 0.22 * Math.max(0, kyRel(c) - 1.4), 0.65) - taxes);
/** Investimento do plano (% do PIB): quase todo o excedente; com o capital ocioso, passa dele. */
export const planSpending = (c: Country, surplus: number) => surplus * (0.94 + 0.06 * Math.max(0, kyRel(c) - 1.5));

/** Troca de modelo sem salto: refaz produto e orçamento, recomeça o histórico da revolta fiscal e mantém o hiato do momento. */
function switchModel(s: Ctx, c: Country, change: () => void) {
  keepGap(s, c, () => {
    change();
    output(c, s.world.provinces[c.capital].coastal);
    collect(s, c);
    fillHistory(c);
  });
}
export function activatePlan(s: Ctx, c: Country) {
  switchModel(s, c, () => {
    const e = c.econ, k = KY0 * potentialGdp(c), l0 = e.theta * c.pop;
    if (c.currency === 'GOLD' || c.currency === 'BW' || c.currency === 'FLOAT') setCurrency(c, c.currency === 'GOLD' ? offGold(c) : 'FIAT');
    c.sfc.stress = 0;
    e.plan = { k, k0: k, l0, y0: l0 * e.aInd, a: 1, ky0: KY0, sigma: SIGMA0, low: 0 };
    // Sem fase 1 antes: o país já nasceu planificado (1950)
    if (!e.way) e.way = matureWay(s.year);
    else (e.way.phase = 2), (e.way.since = s.year), settlePlan(e.way);
  });
}
export function deactivatePlan(s: Ctx, c: Country) {
  switchModel(s, c, () => {
    const e = c.econ;
    const y = planOutput(c) * wayFactory(c);
    e.plan = null;
    e.aInd = y / wayFactory(c) / (e.theta * c.pop);
  });
}
