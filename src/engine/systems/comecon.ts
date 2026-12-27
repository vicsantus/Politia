// COMECON (doc 9 C1; doc 8, Cuba 1990): comércio, energia e crédito entre planificados, e o choque de quando o líder some. Design:
// docs/pesquisa/equacoes/transicao-8a.md. Os membros são os países com `econ.way.comecon`.
import { applyTfp, gdp } from '../economy/organic.ts';
import { logEvent } from '../events.ts';
import type { ComeconState, Country, GameState, World } from '../types.ts';
import { serviceShare } from './state.ts';
import { psiShock } from './psi.ts';
import type { Gravity } from './trade.ts';

export const emptyComecon = (): ComeconState => ({ lead: -1, since: -1 });
export const members = (w: World) => w.countries.filter((c) => c.econ.way?.comecon);
const planned = (c: Country | undefined) => !!c?.pol && !!c.econ.plan;

/** Um grande planificado da Era 4 pode fundar o bloco, se houver com quem. */
export const canFoundComecon = (w: World, c: Country) => w.global.conference >= 0 && c.era >= 4 && planned(c) && w.countries.some((o) => o !== c && planned(o));
/** O líder ainda consegue ajudar alguém. */
export const comeconHelps = (w: World) => { const L = w.countries[w.comecon.lead]; return !!L && serviceShare(L) < 0.45; };

export function joinComecon(s: GameState, c: Country) {
  const k = s.world.comecon;
  if (k.lead < 0) Object.assign(k, { lead: c.id, since: s.tickIndex });
  c.econ.way!.comecon = true;
  c.mon.fund = false; // o FMI e o COMECON não se misturam
  logEvent(s, { t: s.tickIndex, c: c.id, other: k.lead, kind: 'comecon' }, c.id === s.playerId || k.lead === s.playerId || k.lead === c.id);
}
export function leaveComecon(s: GameState, c: Country) {
  c.econ.way!.comecon = false;
  logEvent(s, { t: s.tickIndex, c: c.id, other: s.world.comecon.lead, kind: 'comecon', ended: true }, c.id === s.playerId || s.world.comecon.lead === s.playerId);
}

/** Crédito do líder, em % do PIB de quem recebe por ano, e prazo. Passa pelas contas das indenizações: o que um paga, o outro recebe. */
export const LOAN = { rate: 2.5, years: 3 };
export function askComecon(s: GameState, c: Country) {
  const w = s.world, L = w.countries[w.comecon.lead];
  w.war.reparations.push({ from: L.id, to: c.id, annualUsd: (LOAN.rate / 100) * gdp(c), until: s.tickIndex + 12 * LOAN.years, aid: true });
  c.mon.program = s.tickIndex + 12 * LOAN.years;
}

/** Queda da economia de quem fazia todo o comércio dentro do bloco (Cuba, 1990 a 1993: −35% do PIB). */
const COLLAPSE = 0.35;
/** Janeiro: se o líder caiu, perdeu a soberania ou largou o plano, o bloco acaba, e cada membro perde na medida do que dependia dele. */
export function yearComecon(s: GameState, { X, idx }: Gravity) {
  const w = s.world, k = w.comecon;
  if (k.lead < 0) return;
  const L = w.countries[k.lead], all = members(w);
  if (planned(L) && L.econ.way?.comecon) return;
  Object.assign(k, emptyComecon());
  logEvent(s, { t: s.tickIndex, c: L.id, kind: 'comecon', ended: true, ok: false });
  const row = (c: Country) => idx[c.id] ?? -1;
  for (const c of all) {
    c.econ.way!.comecon = false;
    const i = row(c);
    if (c === L || i < 0) continue;
    const flow = (j: number) => (j < 0 ? 0 : X[i][j] + X[j][i]), total = X[i].reduce((t, _, j) => t + flow(j), 0);
    const share = total > 0 ? (flow(row(L)) + all.reduce((t, o) => t + (o === c || o === L ? 0 : flow(row(o))), 0)) / total : 0;
    applyTfp(c, -COLLAPSE * share, false);
    if (c.econ.plan) c.econ.plan.a *= 1 - COLLAPSE * share;
    psiShock(c, 0.3 * share);
  }
}
