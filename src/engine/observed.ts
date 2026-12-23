// Estado observado: o que o governo sabe da própria sociedade (docs/pesquisa/equacoes/sociedade-3b.md)
// e, sob censura, da própria política (instituicoes-4a.md). Só a tela e o histórico leem: economia, crises e IA usam sempre o valor real.
import { mulberry32 } from './rng.ts';
import { GROUPS } from './systems/groups.ts';
import { cens } from './systems/state.ts';
import type { Country, GroupId } from './types.ts';

/** Números que só um censo conhece. Tesouro e dívida são exatos; Ψ e lealdades também, até a censura passar de CENS_BLIND. */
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
  iq: (c: Country) => c.fiscal.iq,
  trust: (c: Country) => c.soc.trustGen,
  crime: (c: Country) => c.soc.crime,
}; // chave nova só no fim: a posição entra no sorteio do desvio
export type SeenKey = keyof typeof REAL;
export const isSeen = (k: string): k is SeenKey => k in REAL;

/** Qualidade da estatística: legibilidade administrativa e cadastro, 0–1. */
export const dataQuality = (c: Country) => (c.fiscal.lAdm + c.kcad) / 2;
/** Erro relativo máximo das estimativas (design). */
export const dataError = (c: Country) => 0.01 + 0.25 * (1 - dataQuality(c)) ** 2;

/** Desvio de −1 a 1, fixo por década e interpolado entre elas. `idx` separa os números do mesmo país. Não usa o rng do estado. */
function bias(seed: number, year: number, id: number, idx: number): number {
  const at = (decade: number) =>
    2 * mulberry32(seed ^ Math.imul(id + 1, 0x9e3779b1) ^ Math.imul(idx + 1, 0x85ebca6b) ^ Math.imul(decade, 0xc2b2ae35)).next() - 1;
  const d = Math.floor(year / 10), t = year / 10 - d;
  return at(d) * (1 - t) + at(d + 1) * t;
}

/** Estimativa e faixa de um número. Erro e faixa multiplicam pelo mesmo exp(e): o valor real está sempre dentro. */
export function seen(seed: number, year: number, c: Country, k: SeenKey): { value: number; lo: number; hi: number } {
  const e = dataError(c), v = REAL[k](c) * Math.exp(bias(seed, year, c.id, Object.keys(REAL).indexOf(k)) * e);
  const cap = ['urban', 'literacy', 'unemp', 'gini', 'iq', 'trust', 'crime'].includes(k) ? 1 : Infinity;
  return { value: Math.min(cap, v), lo: v * Math.exp(-e), hi: Math.min(cap, v * Math.exp(e)) };
}

/** Censura (0–1) a partir da qual o governo deixa de ouvir a verdade sobre Ψ e as lealdades (doc 3 §5, Kuran; limiar de design). */
const CENS_BLIND = 0.5;
export const censored = (c: Country) => cens(c) > CENS_BLIND;
const POL_KEYS = ['psi', ...GROUPS] as const;

/**
 * Ψ e lealdades como chegam ao governo: exatos até CENS_BLIND; acima, relatórios otimistas, com Ψ para baixo e lealdade para cima.
 * A faixa sempre contém o valor real.
 */
export function seenPol(seed: number, year: number, c: Country, k: 'psi' | GroupId): { value: number; lo: number; hi: number } {
  const real = (k === 'psi' ? c.pol?.psi.v : c.pol?.groups[k].loy) ?? 0; // dependências não têm política própria
  if (!censored(c)) return { value: real, lo: real, hi: real };
  const clip = (v: number) => Math.min(1, Math.max(0, v));
  const e = (0.3 * (cens(c) - CENS_BLIND)) / (1 - CENS_BLIND), h = bias(seed, year, c.id, 100 + POL_KEYS.indexOf(k)); // longe das posições de REAL
  const raw = k === 'psi' ? real * (1 - 0.45 * e) + 0.25 * e * h : real + 0.35 * e * (1 - real) + 0.15 * e * h;
  return { value: clip(raw), lo: clip(raw - e / 2), hi: clip(raw + (k === 'psi' ? e : 0.15 * e)) };
}
