// Eleições (doc 2): calendário, regra eleitoral, partidos e a derrota nas urnas. Troca o sorteio mensal de saída regular nos regimes em que há voto.
// Equações e design: docs/pesquisa/equacoes/moderna-6d.md.
import type { Rng } from '../rng.ts';
import type { Country, ElectionRule, GameState } from '../types.ts';
import { votes } from '../unlock.ts';
import { crisisOf, openCrisis } from './crises.ts';
import { inWar } from './state.ts';
import { affPol } from './society.ts';

const clip = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));

/** Meses de mandato e partidos efetivos no parlamento de cada regra (doc 2: C = 42/(MS)^(1/3) e N = (MS)^(1/6), arredondados). */
export const RULE: Record<ElectionRule, { term: number; parties: number }> = { smd: { term: 54, parties: 2.6 }, twoRound: { term: 48, parties: 3.3 }, pr: { term: 36, parties: 5 } };

/** Humor do eleitor: 1 = o de costume; abaixo, o governo perde menos. Emprego, preço, renda, guerra perdida e quem está no poder. */
export function mood(c: Country): number {
  const p = c.pol!, loy = p.coalition.reduce((t, g) => t + p.groups[g].loy, 0) / Math.max(1, p.coalition.length);
  return clip(1 + 3 * Math.max(0, c.sfc.u - 0.08) + 3 * Math.max(0, c.mon.trend - 0.05) - 5 * c.sfc.gap - 1.2 * (loy - 0.6), 0.4, 1.9);
}
/** Chance de o governo perder a eleição, dada a taxa anual de saída regular do regime (A6.1), já com os traços do líder. */
export const pLose = (c: Country, reg: number) => clip((reg * RULE[c.pol!.rule].term * mood(c)) / 12, 0.05, 0.95);

/** Mensal, antes da saída do líder: marca a próxima eleição e diz se é hoje. Sem voto, não há calendário. */
export function pollDay(c: Country, t: number): boolean {
  const p = c.pol!;
  if (!votes(c)) return (p.nextVote = -1), false;
  const term = RULE[p.rule].term;
  if (p.nextVote < 0) return (p.nextVote = t + 6 + ((t * 7 + c.id * 13) % term)), false; // espalha os calendários do mundo, sem sorteio
  if (t < p.nextVote) return false;
  p.nextVote = t + term;
  return true;
}
/** Governo derrotado que não aceita (doc 5, arquétipo 15): sociedade rachada, juiz fraco e um governante que quer ficar. */
export function contested(s: GameState, c: Country, r: Rng): boolean {
  if (c.era < 3 || affPol(c) < 0.42 || inWar(c) || (c.pol!.cooldown.contestedElection ?? -1) > s.tickIndex || crisisOf(c)) return false;
  if (r.next() >= 0.15 + 0.6 * Math.max(0, c.pol!.leader.tPers - 0.4) + 0.5 * Math.max(0, 0.6 - c.fiscal.iq)) return false;
  openCrisis(s, c, 'contestedElection', { split: affPol(c) }, r);
  return true;
}
