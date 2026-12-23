// Ordem mundial (doc 9 C2 e D1): a conferência que condena a conquista e o império, e a onda de independências que vem depois.
// Equações e design: docs/pesquisa/equacoes/eras-6a.md.
import { yearBretton } from '../economy/money.ts';
import { gdp } from '../economy/organic.ts';
import { logEvent } from '../events.ts';
import type { Rng } from '../rng.ts';
import type { Country, GameState, War, World } from '../types.ts';
import { coloniesOf, isColony, isDemocracy } from '../unlock.ts';
import { creole } from './colonies.ts';
import { crisisOf, openCrisis } from './crises.ts';
import { topology } from './geo.ts';
import { psiShock } from './psi.ts';
import { inWar, netEmpire, startCivilWar } from './state.ts';
import { emancipate } from './territory.ts';
import { startWar, warsOf } from './war.ts';

const clip = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const sig = (x: number) => 1 / (1 + Math.exp(-x));

/**
 * O que convoca a conferência (design): o líder a um terço da Era 4, num mundo que já lê e inventa o bastante para condenar impérios, ou só isso com a Era 4
 * começada. Perto da virada, como 1929 a 1950. Uma guerra total entre 4 potências a antecipa.
 */
const CALL = { front: 4.3, ideas: 1300, late: 1550 }, SYSTEMIC = 4;
/** Normas para onde o mundo anda depois dela, e o ritmo por ano (design). */
const FREE = { base: 0.55, democracy: 0.4 }, BORDERS = 0.85, PACE = 0.05;
/** Norma a partir da qual a onda corre, e quanto da chance da fonte vale por ano (design; calibra a área colonial de 1938 a 1973). */
const WAVE = 0.25, WAVE_PACE = 0.38;

export function holdConference(s: GameState) {
  const g = s.world.global;
  if (g.conference >= 0) return;
  g.conference = s.year;
  const host = s.world.countries.filter((c) => c.pol).reduce((a, b) => (gdp(b) > gdp(a) ? b : a));
  logEvent(s, { t: s.tickIndex, c: host.id, kind: 'conference' });
}
/** Fim de uma guerra: se foi total e entre 4 potências ou mais, com o mundo já na Era 3, os vencedores convocam a conferência. */
export function afterWar(s: GameState, war: War) {
  if (s.world.global.perezEra >= 3 && [...war.attackers, ...war.defenders].filter((id) => s.world.countries[id].mil.doctrine === 'TOTAL').length >= SYSTEMIC) holdConference(s);
}

/** Colonos na população, 0–0,25 (s_settler): sai do tipo e do clima, sem campo novo (design). */
export const settlers = (w: World, c: Country) => (c.colonyType === 'povoamento' ? 0.15 : 0.04 * clip(1 - w.provinces[c.capital].settlerMortality / 250));
/** Parte do povo que também vive do outro lado de uma fronteira (Part_etn). */
export function partition(s: Pick<GameState, 'seed' | 'world'>, c: Country): number {
  const w = s.world, near = topology(s.seed, w).adj[c.id], abroad = new Set(w.provinces.filter((p) => near.has(p.owner)).map((p) => p.people));
  let split = 0, all = 0;
  for (const p of w.provinces) if (p.owner === c.id) (all += p.pop), (split += abroad.has(p.people) ? p.pop : 0);
  return all ? split / all : 0;
}
/** Chance por ano de uma dependência se libertar (C2). */
export const pFreedom = (w: World, c: Country) => {
  const m = w.countries[c.metropole];
  return WAVE_PACE * sig(-3.2 + 2.5 * w.global.normDecolonization + 2.2 * creole(w, c) + 1.8 * m.mil.ww - (1.5 * netEmpire(m)) / 100);
};
/** Chance de a saída ser pela guerra: colonos, e metrópole autocrática. O Domínio sai em paz. */
export const pFreedomWar = (w: World, c: Country) => (c.col!.dominion ? 0 : clip(0.1 + 3.5 * settlers(w, c) + 0.35 * (1 - w.countries[c.metropole].axes.pol), 0.05, 0.92));

const REVOLT_EVERY = 60; // meses entre dois cards sobre a mesma colônia

/** Janeiro, depois do ano das colônias: convoca a conferência, move as normas e liberta quem chegou a hora. */
export function yearOrder(s: GameState, r: Rng) {
  const w = s.world, g = w.global, t = s.tickIndex;
  if (g.front >= 4 && g.ideas >= (g.front >= CALL.front ? CALL.ideas : CALL.late)) holdConference(s);
  yearBretton(s);
  if (g.conference < 0) return;
  const great = w.countries.filter((c) => c.pol).sort((a, b) => gdp(b) - gdp(a)).slice(0, 8);
  g.normDecolonization += PACE * (FREE.base + (FREE.democracy * great.filter(isDemocracy).length) / Math.max(1, great.length) - g.normDecolonization);
  g.normTerritorialIntegrity += PACE * (BORDERS - g.normTerritorialIntegrity);
  // Duas guerras coloniais e um povo exausto: a metrópole larga tudo de uma vez
  for (const m of [...w.countries]) {
    if (!m.pol || m.id === s.playerId || m.mil.ww <= 0.55 || warsOf(w, m.id).filter((x) => x.kind === 'independence' && x.defenders[0] === m.id).length < 2) continue;
    for (const c of coloniesOf(w, m.id)) if (!inWar(c)) emancipate(s, c, r, true);
    psiShock(m, 0.15);
  }
  if (g.normDecolonization < WAVE) return;
  for (const c of [...w.countries]) {
    if (!isColony(c) || inWar(c)) continue;
    const m = w.countries[c.metropole], k = c.col!;
    if (!m.pol || crisisOf(m) || r.next() >= pFreedom(w, c)) continue;
    if (m.id === s.playerId && !k.dominion) {
      if ((k.cooldown.colonialRevolt ?? -1) > t) continue;
      k.cooldown.colonialRevolt = t + REVOLT_EVERY;
      openCrisis(s, m, 'colonialRevolt', { col: c.id, indep: k.indep, rep: k.repImp }, r);
    } else if (r.next() < pFreedomWar(w, c)) {
      if (c.id !== s.playerId) startWar(s, c.id, m.id, 'independence', r); // a colônia do jogador só entra em guerra quando ele manda
    } else {
      const split = partition(s, c);
      emancipate(s, c, r, true);
      // Fronteira traçada pela metrópole no meio de um povo, e um Estado fraco para segurá-la
      if (c.cest < 0.35 && r.next() < 0.35 * split * clip(c.soc.minority / 0.4)) startCivilWar(c, t, 36);
    }
  }
}
