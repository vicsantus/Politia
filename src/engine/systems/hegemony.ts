// Hegemonia mundial (doc 6): lideranças produtiva, comercial e financeira, o ciclo de Arrighi e os três freios.
// Equações e design: docs/pesquisa/equacoes/hegemonia-doc6.md. O que é de eras futuras (petrodólar, refino, patentes) fica na Fase 8.
import { signals } from '../economy/adapter.ts';
import { gdp } from '../economy/organic.ts';
import { moneyless } from '../economy/planned.ts';
import { logEvent } from '../events.ts';
import type { Rng } from '../rng.ts';
import type { Country, GameState, HegemonyPhase, HegemonyState, World } from '../types.ts';
import { coloniesOf, type Unlock } from '../unlock.ts';
import { openCrisis } from './crises.ts';
import { addHostility, cinc, pactCount, pactOf, tariffSurge, threat, unlock } from './diplomacy.ts';
import { enemies, topology } from './geo.ts';
import { shock } from './groups.ts';
import { psiShock } from './psi.ts';
import { spending, treasury } from './state.ts';
import { naval, type DipCtx, type Gravity } from './trade.ts';
import { odds, signPeace, startWar } from './war.ts';

const clip = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const sum = (a: Iterable<number>) => [...a].reduce((x, y) => x + y, 0);

export const emptyHegemony = (): HegemonyState => ({ id: -1, phase: 0, since: 0, peak: 0, weaponized: 0, overstretch: 0, unequal: [], triad: {} });
/** O hegêmona de hoje. */
export const hegemon = (w: World): Country | undefined => w.countries[w.hegemony.id];

/** Quem morre, ou perde a soberania, sai da corrida. */
export function forgetHegemony(w: World, id: number) {
  const h = w.hegemony;
  delete h.triad[id];
  h.unequal = h.unequal.filter((x) => x !== id);
  if (h.id === id) w.hegemony = { ...emptyHegemony(), triad: h.triad };
}

/** Quanto cada liderança anda por ano rumo à de hoje: a produção puxa o comércio, e o comércio, as finanças, que sobrevivem décadas às duas (Wallerstein; design). */
const PACES = { lp: 0.15, lc: 0.08, lf: 0.04 };
/** As três lideranças de um hegêmona (design), e a que basta para não cair. */
const RISE = { lp: 0.45, lc: 0.35, lf: 0.35 }, FALL = 0.35;

/** Leva as três lideranças de cada soberano rumo às de hoje. Com o ritmo em 1, põe o mundo já no equilíbrio (1950). */
export function measureTriads(s: DipCtx, { X, idx }: Gravity, PACE = PACES) {
  const w = s.world, h = w.hegemony, sov = w.countries.filter((c) => c.pol), topo = topology(s.seed, w);
  const industry = Math.max(1, sum(sov.map((c) => c.econ.yInd))), trade = Math.max(1, sum(X.map((row) => sum(row))));
  const money = (c: Country) => c.econ.bFin * gdp(c) * (c.centralBank ? 1.4 : 0.6) * (c.currency === 'GOLD' ? 1.35 : 0.9) * (0.7 + 0.6 * c.phiCred) * (1 + clip(-c.sfc.ext / 40, -0.25, 0.5));
  const banks = Math.max(1, sum(sov.map(money))), share = (c: Country) => c.econ.yInd / industry;
  for (const c of sov) {
    const i = idx[c.id], [lp, lc, lf] = h.triad[c.id] ?? [0, 0, 0], mine = i < 0 ? 0 : (sum(X[i]) + sum(X.map((row) => row[i]))) / trade;
    const LP = lp + PACE.lp * ((c.era >= 1 ? clip((share(c) / 0.45) * (0.6 + 0.4 * c.uknow)) : 0) - lp);
    const LC = lc + PACE.lc * ((c.econ.closedPorts ? 0 : clip((mine / 0.22) * (0.65 + 0.35 * naval(c, topo.coastal[c.id]))) * (0.55 + 0.45 * LP)) - lc);
    const LF = lf + PACE.lf * (clip(money(c) / banks / 0.35) * (0.45 + 0.55 * LC) * (c.id === h.id ? 1 - 0.3 * h.weaponized : 1) - lf);
    if (Math.max(LP, LC, LF) >= 0.05) h.triad[c.id] = [+LP.toFixed(4), +LC.toFixed(4), +LF.toFixed(4)];
    else delete h.triad[c.id];
  }
}
/** Fatia de um país na indústria dos soberanos. */
export const industryShare = (w: World, c: Country) => c.econ.yInd / Math.max(1, sum(w.countries.filter((o) => o.pol).map((o) => o.econ.yInd)));

/** Janeiro, antes da difusão de ideologias: mede as três lideranças, a sucessão e a fase do ciclo. */
export function yearHegemony(s: GameState, flows: Gravity) {
  measureTriads(s, flows);
  const w = s.world, h = w.hegemony, sov = w.countries.filter((c) => c.pol), share = (c: Country) => industryShare(w, c);
  const rank = (c: Country) => { const [a, b, d] = h.triad[c.id] ?? [0, 0, 0]; return 0.4 * a + 0.3 * b + 0.3 * d; };
  const ready = sov.filter((c) => { const [a, b, d] = h.triad[c.id] ?? [0, 0, 0]; return c.era >= 1 && !c.econ.closedPorts && a >= RISE.lp && b >= RISE.lc && d >= RISE.lf; }).sort((x, y) => rank(y) - rank(x))[0];
  const now = hegemon(w), t = s.tickIndex;
  const crown = (c: Country) => {
    Object.assign(h, { ...emptyHegemony(), id: c.id, phase: 1, since: t, triad: h.triad });
    logEvent(s, { t, c: c.id, kind: 'hegemon' });
  };
  if (!now) return void (ready && crown(ready));
  const [lp, , lf] = h.triad[now.id] ?? [0, 0, 0];
  if (Math.max(lp, lf) < FALL) return void Object.assign(h, { ...emptyHegemony(), triad: h.triad });
  if (ready && ready !== now && rank(ready) > rank(now) + 0.12 && h.triad[ready.id][0] > lp + 0.1) return crown(ready);

  // Compromissos acima da base econômica (Kennedy)
  const sp = now.fiscal.spending, load = (sp.army + sp.campaign + sp.debt + sp.empire) / Math.max(6, treasury(now));
  h.overstretch += 0.15 * (clip(1.6 * (load - 0.35) + 0.2 * +(coloniesOf(w, now.id).length >= 7)) - h.overstretch);
  h.weaponized = Math.max(0, h.weaponized - 0.03);
  h.unequal = h.unequal.filter((id) => { const o = w.countries[id]; return o.pol && o.era === 0 && !enemies(w, id, now.id); });
  // O auge só conta com um concorrente: sozinho, o pioneiro tem 100% da indústria do mundo, e a chegada do segundo pareceria decadência
  if (sov.filter((c) => c.era >= 1).length >= 2) h.peak = Math.max(h.peak, share(now));
  const rival = Math.max(0, ...sov.filter((c) => c !== now).map((c) => h.triad[c.id]?.[0] ?? 0));
  const waning = (share(now) < 0.75 * h.peak && share(now) < 0.55) || lp < rival || now.sfc.ext > 15 || h.weaponized >= 0.35 || h.overstretch >= 0.65;
  const next = ((): HegemonyPhase => {
    if (h.phase === 1) return waning ? 2 : 1;
    if (h.phase === 2 && !waning && lp >= 0.55) return 1;
    if (h.phase !== 4 && rival > lp + 0.1 && (signals(now).fiscalStress >= 25 || lf < 0.42 || h.overstretch >= 0.65)) return 4;
    return h.phase === 2 && lf >= 0.48 && t - h.since >= 120 && waning ? 3 : h.phase;
  })();
  if (next !== h.phase) {
    h.phase = next;
    logEvent(s, { t, c: now.id, kind: 'hegemon', phase: next });
  }
  // Belle époque: o capital vai para o topo (doc 6, bomba de riqueza)
  if (h.phase === 3 && now.demo.gini < 0.65) now.soc.g0 += 0.003;
  if (h.overstretch >= 0.6) psiShock(now, 0.015);
}
/** PTF que o hegêmona sobre-estendido perde por ano. */
export const overstretchDrag = (w: World, c: Country) => (c.id === w.hegemony.id && w.hegemony.overstretch >= 0.6 ? -0.002 : 0);

/** Usar o poder para coagir gasta o poder (doc 6). */
export function weaponize(w: World, id: number, d: number) {
  if (id === w.hegemony.id) w.hegemony.weaponized = clip(w.hegemony.weaponized + d);
}

/** Regra do jogo para impor um tratado desigual. */
export function canUnequal(s: DipCtx, c: Country, to: Country): Unlock {
  const w = s.world;
  if (c.id !== w.hegemony.id || !to.pol || c === to) return { ok: false, falta: ['ser o hegêmona, contra outro soberano'] };
  return unlock([
    w.hegemony.unequal.includes(to.id) && 'nenhum tratado desigual em vigor com ele',
    (to.era > 0 || to.econ.theta >= 0.08) && 'país sem indústria',
    !!pactOf(w, c.id, to.id, 'ally') && 'nenhuma aliança entre os dois',
    enemies(w, c.id, to.id) && 'nenhuma guerra entre os dois',
    odds(s, c, to) < 1.8 && 'força 1,8 vez a dele',
  ]);
}
/** Abre o mercado do outro sem reciprocidade. */
export function imposeUnequal(s: GameState, c: Country, to: Country) {
  const w = s.world;
  w.hegemony.unequal.push(to.id);
  to.econ.closedPorts = false;
  weaponize(w, c.id, 0.1);
  addHostility(w, to.id, c.id, 0.25);
  shock(c, { GC: 0.05 });
  shock(to, { GC: -0.08, IE: -0.05 });
  logEvent(s, { t: s.tickIndex, c: c.id, other: to.id, kind: 'pact', pact: 'unequal' });
}

/** Retração gerida: encolher antes que os compromissos quebrem o país (Kennedy). */
export const canRetrench = (w: World, c: Country): Unlock => unlock([c.id !== w.hegemony.id && 'ser o hegêmona', w.hegemony.overstretch < 0.45 && 'sobre-extensão ≥ 0,45']);
export function retrench(w: World, c: Country) {
  const h = w.hegemony;
  c.policy.rates.army = Math.max(0, c.policy.rates.army - 1);
  h.unequal = [];
  h.overstretch *= 0.65;
  h.weaponized *= 0.7;
  c.phiCred = clip(c.phiCred + 0.04);
  shock(c, { FA: -0.08 });
}

// ── Os três freios ────────────────────────────────────────────────

/** Fatia de um país e das dependências dele no PIB do mundo. */
export const empireShare = (w: World, c: Country) => (gdp(c) + sum(coloniesOf(w, c.id).map(gdp))) / sum(w.countries.filter((o) => o.alive).map(gdp));
/** Parte do PIB mundial a partir da qual um império em conquista junta os outros contra ele (doc 9 D1). */
const TOO_BIG = 0.35;

/**
 * Mensal, na fase 5. Dias: o mercado de títulos. Anos: a liga contra quem passa de 35% do PIB do mundo no meio de uma conquista. Décadas: a fadiga
 * imperial.
 */
export function monthHegemony(s: GameState, r: Rng) {
  const w = s.world, now = hegemon(w), h = w.hegemony, t = s.tickIndex;
  const ready = (c: Country, id: 'bondVigilantes' | 'imperialFatigue' | 'coalitionWarning') => !c.pol!.crisis && (c.pol!.cooldown[id] ?? -1) <= t;
  if (now?.pol) {
    const gap = spending(now) - treasury(now);
    if (!moneyless(now) && ready(now, 'bondVigilantes') && now.debtPct >= 85 && gap >= 3.5 && (now.phiCred < 0.55 || tariffSurge(now) || h.weaponized >= 0.3)) openCrisis(s, now, 'bondVigilantes', { debt: now.debtPct, gap }, r);
    else if (ready(now, 'imperialFatigue') && h.overstretch >= 0.65 && now.pol.psi.v >= 0.45) openCrisis(s, now, 'imperialFatigue', { over: h.overstretch, psi: now.pol.psi.v }, r);
  }
  if (s.month !== 1) return;
  const big = w.countries.find((c) => c.pol && ready(c, 'coalitionWarning') && w.war.active.some((x) => x.kind === 'conquest' && x.attackers[0] === c.id) && c.policy.rates.army >= 4.5 && empireShare(w, c) > TOO_BIG);
  if (big && league(s, big).length >= 2) openCrisis(s, big, 'coalitionWarning', { share: 100 * empireShare(w, big), foes: league(s, big).length }, r);
}

/** As maiores potências que temem `big` e podem se juntar contra ele. O jogador nunca entra sem escolher. */
export function league(s: DipCtx & { playerId: number }, big: Country): Country[] {
  const w = s.world, power = cinc(w);
  return w.countries
    .filter((o) => o.pol && o !== big && o.id !== s.playerId && !pactOf(w, o.id, big.id, 'ally') && !enemies(w, o.id, big.id) && threat(s, big, o, power) >= 0.55)
    .sort((a, b) => power.get(b.id)! - power.get(a.id)!)
    .slice(0, 4);
}
/** A liga assina alianças entre os seus e declara guerra. */
export function formLeague(s: GameState, big: Country, r: Rng) {
  const w = s.world, all = league(s, big);
  if (all.length < 2) return;
  all.forEach((a, i) => all.slice(i + 1).forEach((b) => {
    if (!pactOf(w, a.id, b.id, 'ally') && pactCount(w, a.id, 'ally') < 3 && pactCount(w, b.id, 'ally') < 3) w.dip.pacts.push({ a: Math.min(a.id, b.id), b: Math.max(a.id, b.id), kind: 'ally', since: s.tickIndex });
  }));
  startWar(s, all[0].id, big.id, 'coalition', r, all.slice(1).map((o) => o.id));
}
/** O império recua: larga as conquistas em curso. */
export function backDown(s: GameState, big: Country, r: Rng) {
  const w = s.world;
  for (const x of [...w.war.active]) if (x.kind === 'conquest' && x.attackers[0] === big.id) signPeace(s, x, 'attackers', 'white', r);
  for (const o of w.countries) if (o.pol && o !== big) addHostility(w, o.id, big.id, -0.2);
  big.policy.rates.army = Math.max(0, big.policy.rates.army - 1);
}
