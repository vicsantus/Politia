// Classes híbridas e Markov anual (doc 9 A3). Equações e design: docs/pesquisa/equacoes/classes-a3.md.
import { wageBase } from '../economy/organic.ts';
import { wayGini } from '../economy/planned.ts';
import type { Country } from '../types.ts';
import { skillMods } from './skills.ts';
import { S_C } from './state.ts';
import { CEDULAR } from '../unlock.ts';

/** Φ normal padrão (Abramowitz–Stegun 7.1.26, erro < 1,5e-7). */
export function normCdf(x: number): number {
  const t = 1 / (1 + 0.3275911 * Math.abs(x) / Math.SQRT2);
  const y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-(x * x) / 2);
  return x >= 0 ? (1 + y) / 2 : (1 - y) / 2;
}

/** Φ⁻¹ (Acklam), para p em (0, 1). */
export function normInv(p: number): number {
  const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239];
  const b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572];
  const c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
  const d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416];
  const lo = 0.02425;
  if (p < lo) {
    const q = Math.sqrt(-2 * Math.log(p));
    return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  }
  if (p > 1 - lo) return -normInv(1 - p);
  const q = p - 0.5, r = q * q;
  return ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q) / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
}

/** Teto de Gini pela IPF (image29), com piso 0,20 da faixa do A3. */
export const giniCap = (y: number) => Math.max(0.2, 0.96 * (1 - 580 / y));

/** Recorta o Gini pela IPF. Trimestral: o teto desce no meio do ano quando o PIB cai. */
export const capGini = (c: Country) => (c.demo.gini = Math.min(c.demo.gini, giniCap(c.gdpPerCap)));

/** Limiares híbridos e metas log-normais (image34, 27, 41, 39, 26, 31, 35–38). */
export function classTargets(y: number, gini: number, yFront: number) {
  const af = Math.min(1, Math.max(0, (Math.log(yFront) - Math.log(3500)) / (Math.log(75000) - Math.log(3500))));
  const sigma = Math.SQRT2 * normInv((gini + 1) / 2);
  const cMed = S_C * y * Math.exp(-(sigma * sigma) / 2);
  const z1 = Math.max(730 * (1 - af) + 1095 * af, 493 + 0.5 * cMed);
  const z2 = Math.max(1.4 * z1, Math.min(Math.max(2190 * (1 - af) + 3030 * af, 1.1 * cMed), Math.max(1.9 * cMed, 1.1 * cMed)));
  const z3 = Math.max(1.75 * z2, 2.8 * cMed);
  const F = [z1, z2, z3].map((z) => normCdf((Math.log(z) - Math.log(cMed)) / sigma));
  return { z: [z1, z2, z3], pi: [F[0], F[1] - F[0], F[2] - F[1], 1 - F[2]] };
}

/** Matriz de Markov tridiagonal (image44); a diagonal fecha cada linha em 1. */
export function markov(pi: number[], target: number[], lambda: number): number[][] {
  const M = pi.map(() => pi.map(() => 0));
  let F = 0, Ft = 0;
  for (let k = 0; k < 3; k++) {
    F += pi[k];
    Ft += target[k];
    M[k][k + 1] = Math.min(0.35, 0.015 + (lambda * Math.max(0, F - Ft)) / Math.max(pi[k], 1e-4));
    M[k + 1][k] = Math.min(0.35, 0.015 + (lambda * Math.max(0, Ft - F)) / Math.max(pi[k + 1], 1e-4));
  }
  for (let k = 0; k < 4; k++) M[k][k] = 1 - M[k].reduce((a, b, j) => (j === k ? a : a + b), 0);
  return M;
}

/** PIB por pessoa sem a safra do ano nem o hiato: a mesma base de `wageBase`. */
export const incomeBase = ({ econ: e, pop }: Country) => (e.yAgr / e.harvest + e.yMan + e.yMerc + e.yInd) / pop;

/**
 * O que move o Gini (design): salário que fica atrás do PIB, indústria, cercamento, privilégio e desemprego concentram; o IR espalha.
 * Dá a curva de Kuznets na industrialização. A planificação comprime os salários (doc 9 C3).
 */
const giniPull = (c: Country) =>
  -0.08 * Math.log(wageBase(c) / incomeBase(c)) + 0.08 * c.sfc.u + 0.04 * c.econ.theta + 0.04 * c.econ.enclosure - 0.004 * Math.min(CEDULAR, c.policy.rates.income) + redistribution(c) + 0.05 * c.privest - wayGini(c) + skillMods(c).gini;

/** O Estado social achata a renda (doc 1; design): IR progressivo, fortunas e terra, transferências, saúde, sindicato e mínimo; o IVA pesa em quem gasta tudo. */
const redistribution = ({ policy: { rates: r } }: Country) =>
  -0.0012 * Math.max(0, r.income - CEDULAR) - 0.008 * r.wealth - 0.004 * r.lvt - 0.006 * r.transfers - 0.003 * r.health - 0.0003 * r.unions - 0.0005 * Math.min(55, r.minWage) + 0.0008 * r.vat;

/** Calibra `g0` para o país nascer na própria meta, como `kappa`. */
export const initGini = (c: Country) => (c.soc.g0 = c.demo.gini - giniPull(c));

/** Anual: o Gini anda 8% rumo à meta, dentro da IPF, e a Markov anda rumo às dela. */
export function yearClasses(c: Country, yFront: number) {
  c.demo.gini = Math.min(giniCap(c.gdpPerCap), c.demo.gini + 0.08 * (Math.max(0.22, c.soc.g0 + giniPull(c)) - c.demo.gini));
  const t = classTargets(c.gdpPerCap, c.demo.gini, yFront);
  const M = markov(c.classes.pi, t.pi, 0.08 + 0.1 * c.demo.urban * c.demo.literacy);
  c.classes = { z: t.z, pi: c.classes.pi.map((_, j) => c.classes.pi.reduce((s, p, i) => s + p * M[i][j], 0)) };
}

export function initClasses(c: Country, yFront: number) {
  capGini(c);
  c.classes = classTargets(c.gdpPerCap, c.demo.gini, yFront);
}
