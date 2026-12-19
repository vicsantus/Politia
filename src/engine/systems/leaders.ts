// Líderes como personagens (doc 9 A6) e sucessão dinástica (B3). Design: docs/pesquisa/equacoes/lideres-a6.md.
import { logEvent } from '../events.ts';
import { makeName } from '../gen/names.ts';
import { normal, range, type Rng } from '../rng.ts';
import type { Country, EventKind, GameState, Leader } from '../types.ts';
import { openCrisis } from './crises.ts';
import { FA_CRIT, shock } from './groups.ts';
import { psiShock } from './psi.ts';
import { atWar } from './state.ts';

/** Linhas da Tabela A6.1 (taxas anuais). A morte natural vem do Gompertz, não da tabela. */
export type Row = 'primo' | 'eletiva' | 'republica' | 'personal';
export const A61: Record<Row, { reg: number; coup: number; rev: number; ass: number }> = {
  primo: { reg: 0.005, coup: 0.008, rev: 0.002, ass: 0.002 },
  eletiva: { reg: 0.005, coup: 0.038, rev: 0.004, ass: 0.006 },
  republica: { reg: 0.14, coup: 0.02, rev: 0.006, ass: 0.003 },
  personal: { reg: 0.01, coup: 0.032, rev: 0.016, ass: 0.011 },
};
export const rowOf = (regime: string): Row =>
  regime === 'Monarquia Eletiva' ? 'eletiva' : regime.startsWith('República') ? 'republica' : regime === 'Império Bonapartista' ? 'personal' : 'primo';

const ALPHA = 0.0035, BETA = 0.065; // image159 (1771)
/** Mortalidade natural mensal (image152). */
export const hNat = (age: number, health: number) => (ALPHA / 12) * Math.exp(BETA * (age - 20)) * (1.5 - 0.5 * health);
const monthly = (p: number) => 1 - (1 - Math.min(0.95, p)) ** (1 / 12);

export const hereditary = (c: Country) => c.axes.her > 0.5;
/** Regra de sucessão monárquica: Her > 0,5 ou Monarquia Eletiva (o doc exclui a eletiva por engano; ver regime-b3.md). */
const monarchy = (c: Country) => hereditary(c) || c.regime === 'Monarquia Eletiva';

/** P(CriseSuc), image204. */
export const pCriseSuc = (heir: 0 | 1 | 2, elective: boolean, olig: number) =>
  Math.min(1, Math.max(0, 0.04 + (heir === 0 ? 0.45 : 0) + (elective ? 0.22 : 0) + (heir === 1 ? 0.18 : 0) + 0.15 * Math.max(0, olig - 0.5)));

export function newLeader(r: Rng, age: number, dynastic: boolean, t: number): Leader {
  const heir = age < 25 ? (r.next() < 0.6 ? 1 : 0) : ((u) => (u < 0.65 ? 2 : u < 0.9 ? 1 : 0))(r.next());
  return {
    name: makeName(r),
    age,
    health: range(r, 0.6, 1),
    heir,
    tEdu: Math.min(1, Math.max(-1, (dynastic ? -0.1 : 0) + 0.45 * normal(r))),
    since: t,
  };
}

type Exit = 'death' | 'abdication' | 'coup' | 'revolt' | 'assassination';

/** Taxas mensais de saída (riscos concorrentes, image138) com os multiplicadores de design. */
export function hazards(c: Country, t: number): Record<Exit, number> {
  const p = c.pol!, L = p.leader, row = A61[rowOf(c.regime)];
  const fa = p.groups.FA.loy;
  // shortcut: o personalismo alto ainda não reduz o golpe de remodelação (Chin); entra na Fase 4 com "purgar o círculo"
  const coup = row.coup * (hereditary(c) && L.heir === 1 ? 5 : 1) * (t < p.vacuumUntil ? 3 : 1) * (atWar(c) ? 1.5 : 1) * (1 + (4 * Math.max(0, FA_CRIT - fa)) / FA_CRIT);
  return {
    death: hNat(L.age, L.health),
    abdication: monthly(row.reg),
    coup: monthly(coup),
    revolt: monthly(row.rev * (1 + (4 * Math.max(0, p.psi.v - 0.5)) / 0.5)),
    assassination: monthly(row.ass * (0.5 + c.axes.pers)),
    // shortcut: remoção externa = 0 até a guerra da Fase 5
  };
}

/** Quem assume após morte, abdicação ou assassinato. Devolve se abriu vácuo sucessório. */
export function succession(c: Country, u: number, r: Rng, t: number): boolean {
  const p = c.pol!, L = p.leader;
  let vacuum = false;
  let age = range(r, 30, 55);
  if (monarchy(c)) {
    vacuum = u < pCriseSuc(L.heir, c.regime === 'Monarquia Eletiva', c.axes.olig);
    if (L.heir === 2) age = Math.max(12, L.age - range(r, 20, 35));
    else if (L.heir === 1) age = Math.max(18, L.age + range(r, -8, 5));
  } else vacuum = c.axes.pers > 0.65 && L.heir === 0; // A6: morte de ditador personalista sem herdeiro
  p.leader = newLeader(r, age, hereditary(c), t);
  if (vacuum) p.vacuumUntil = t + 12;
  return vacuum;
}

/** Mensal: envelhece, sorteia a saída e resolve a sucessão. */
export function monthLeader(s: GameState, c: Country, r: Rng) {
  const p = c.pol!, t = s.tickIndex;
  p.leader.age += 1 / 12;
  const h = hazards(c, t);
  const total = h.death + h.abdication + h.coup + h.revolt + h.assassination;
  if (r.next() >= total) return;
  let u = r.next() * total, exit: Exit = 'death';
  for (const k of ['death', 'abdication', 'coup', 'revolt', 'assassination'] as Exit[]) {
    exit = k;
    if ((u -= h[k]) < 0) break;
  }
  const old = p.leader;
  let vacuum = false;
  if (exit === 'coup') {
    p.leader = newLeader(r, range(r, 35, 60), hereditary(c), t);
    shock(c, { FA: 0.15 });
  } else if (exit === 'revolt') {
    p.leader = newLeader(r, range(r, 30, 55), hereditary(c), t);
    psiShock(c, -0.15);
  } else vacuum = succession(c, r.next(), r, t);
  const kind: EventKind = exit === 'abdication' && !monarchy(c) ? 'rotation' : exit;
  logEvent(s, { t, c: c.id, kind, leader: p.leader.name, old: old.name, reign: t - old.since });
  if (vacuum) openCrisis(s, c, 'vacuum', { heir: old.heir, p: 100 * pCriseSuc(old.heir, c.regime === 'Monarquia Eletiva', c.axes.olig) }, r);
}

/** Anual: herdeiros nascem e morrem (só em regime hereditário). */
export function yearLeader(c: Country, r: Rng) {
  const L = c.pol!.leader;
  if (!hereditary(c)) return;
  const u = r.next();
  if (L.heir < 2 && L.age >= 18 && L.age < 50 && u < 0.08) L.heir = 2;
  else if (L.heir === 2 && u < 0.015) L.heir = 1;
}

/** Efeito da competência na PTF (image142), em fração por ano. */
export const tfpEffect = (c: Country) => 0.008 * c.pol!.leader.tEdu * (1 - 0.7 * c.axes.lib);
