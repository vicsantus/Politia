// Estado observado: o que o governo sabe da própria sociedade (docs/pesquisa/equacoes/sociedade-3b.md).
// Só a tela e o histórico leem: economia, crises e IA usam sempre o valor real.
import { mulberry32 } from './rng.ts';
import type { Country } from './types.ts';

/** Números que só um censo conhece. Tesouro, dívida, Ψ e lealdades seguem exatos até a censura da Fase 4. */
const REAL = {
  gdp: (c: Country) => c.gdpPerCap,
  wage: (c: Country) => c.wageRatio,
  pop: (c: Country) => c.pop,
  urban: (c: Country) => c.demo.urban,
  literacy: (c: Country) => c.demo.literacy,
  tfr: (c: Country) => c.demo.tfr,
  e0: (c: Country) => c.demo.e0,
  unemp: (c: Country) => c.sfc.u,
  gini: (c: Country) => c.demo.gini,
}; // chave nova só no fim: a posição entra no sorteio do desvio
export type SeenKey = keyof typeof REAL;
export const isSeen = (k: string): k is SeenKey => k in REAL;

/** Qualidade da estatística: legibilidade administrativa e cadastro, 0–1. */
export const dataQuality = (c: Country) => (c.fiscal.lAdm + c.kcad) / 2;
/** Erro relativo máximo das estimativas (design). */
export const dataError = (c: Country) => 0.01 + 0.25 * (1 - dataQuality(c)) ** 2;

/** Desvio de −1 a 1, fixo por década e interpolado entre elas. Não usa o rng do estado. */
function bias(seed: number, year: number, id: number, k: SeenKey): number {
  const at = (decade: number) =>
    2 * mulberry32(seed ^ Math.imul(id + 1, 0x9e3779b1) ^ Math.imul(Object.keys(REAL).indexOf(k) + 1, 0x85ebca6b) ^ Math.imul(decade, 0xc2b2ae35)).next() - 1;
  const d = Math.floor(year / 10), t = year / 10 - d;
  return at(d) * (1 - t) + at(d + 1) * t;
}

/** Estimativa e faixa de um número. Erro e faixa multiplicam pelo mesmo exp(e): o valor real está sempre dentro. */
export function seen(seed: number, year: number, c: Country, k: SeenKey): { value: number; lo: number; hi: number } {
  const e = dataError(c), v = REAL[k](c) * Math.exp(bias(seed, year, c.id, k) * e);
  const cap = ['urban', 'literacy', 'unemp', 'gini'].includes(k) ? 1 : Infinity;
  return { value: Math.min(cap, v), lo: v * Math.exp(-e), hi: Math.min(cap, v * Math.exp(e)) };
}
