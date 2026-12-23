// Colônias e impérios (doc 9 B4): desejo de independência, revoltas, escravidão e abolição, e as ordens da metrópole e da colônia.
// Equações e design: docs/pesquisa/equacoes/colonias-b4.md. O que muda o estado de um país (colonizar, subjugar, emancipar) está em territory.ts.
import { signals } from '../economy/adapter.ts';
import { gdp } from '../economy/organic.ts';
import { logEvent } from '../events.ts';
import type { Rng } from '../rng.ts';
import type { AbolitionRoute, ColonyState, ColonyType, Country, GameState, World } from '../types.ts';
import { coloniesOf, isColony, isDemocracy, slavesOf, sovereign, type Ctx, type Unlock } from '../unlock.ts';
import { empireYear } from './ai.ts';
import { crisisOf, openCrisis } from './crises.ts';
import { cinc, isRival, unlock } from './diplomacy.ts';
import { topology, type Topo } from './geo.ts';
import { yearBlocs } from './blocs.ts';
import { yearOrder } from './order.ts';
import { localRng } from './regime.ts';
import { psiShock } from './psi.ts';
import { ruling } from './skills.ts';
import { adjustDebt, collect, inAnyWar, inCivilWar, inWar, rationed, startCivilWar } from './state.ts';
import { colonizeFrontier, emancipate, subjugate } from './territory.ts';
import { gravity, naval, type DipCtx, type Gravity } from './trade.ts';
import { canWar, joinRevolt, odds, signPeace, startWar, warsOf } from './war.ts';

const clip = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);

/** Partida por tipo (design): desejo de independência e tributo, em % do PIB da colônia. Com o dobro do tributo, o império dava lucro de 1,2% do PIB, contra o saldo perto de zero da fonte. */
const START: Record<ColonyType, { indep: number; tax: number }> = {
  povoamento: { indep: 0.12, tax: 0.25 },
  plantation: { indep: 0.1, tax: 1 },
  extrativa: { indep: 0.1, tax: 1 },
  entreposto: { indep: 0.05, tax: 0.75 },
};
const PROTECTORATE = { indep: 0.25, tax: 0.75 };
/** Tributo máximo e passo da ordem, em % do PIB da colônia. */
export const TRIBUTE_MAX = 4, TRIBUTE_STEP = 0.25;

/** Dependência nova. A representação sai da assembleia que ela já tem: sem sorteio, o mundo de 1771 não muda. */
export function initColony(c: Country): ColonyState {
  const { indep, tax } = c.colonyType ? START[c.colonyType] : PROTECTORATE, { leg } = c.axes;
  return { indep, repImp: c.colonyType === 'povoamento' ? 0.6 * leg : 0.05 + 0.2 * leg, taxRate: tax, prevTax: tax, dominion: false, agitate: 0, contagion: 0, shockUntil: -1, crisis: null, cooldown: {} };
}

// ── Desejo de independência ───────────────────────────────────────

/** Quanto a metrópole está fraca, 0–1 (ChoqueMet, image230; pesos de design). */
const weakness = (m: Country) => clip(0.45 * +inWar(m) + 0.45 * m.mil.ww + 0.35 * +((m.pol?.psi.v ?? 0) > 0.65) + 0.5 * +((m.pol?.revSince ?? -1) >= 0));
/** Nacionalismo da colônia (S_c,Nac), 0–1: leitura, cidades, a onda revolucionária e a agitação; mais forte onde os colonos se governam (design). */
export const creole = (w: World, c: Country) =>
  clip(0.45 * c.demo.literacy + 0.25 * c.demo.urban + 0.25 * w.global.globalWaveRev + 0.35 * (c.col?.agitate ?? 0)) * (c.colonyType === 'povoamento' ? 1 : c.colonyType ? 0.55 : 0.8);

/** Janeiro: ΔIndep (image230) e o que acalma. O Domínio corta 70% da alta. */
function yearDesire(w: World, c: Country) {
  const k = c.col!, m = w.countries[c.metropole], dTax = Math.max(0, k.taxRate - k.prevTax);
  const rise = 0.06 * dTax * (1 - k.repImp) + 0.08 * weakness(m) + 0.05 * creole(w, c) + 0.04 * Math.min(1, gdp(c) / Math.max(1, gdp(m))) + 0.05 * k.contagion;
  // Império em paz, sem imposto novo nem boicote: quem tem voz se acomoda (design)
  const calm = !inWar(m) && !dTax && k.agitate < 0.1 ? 0.018 * k.repImp : 0;
  k.indep = clip(k.indep + rise * (k.dominion ? 0.3 : 1) - calm);
  k.prevTax = k.taxRate;
  k.contagion = k.contagion < 0.01 ? 0 : 0.85 * k.contagion;
  k.agitate = k.agitate < 0.01 ? 0 : 0.8 * k.agitate;
}

/** Meses em que o colapso da metrópole ainda pesa: um choque só por guerra ou revolução. */
const SHOCK = 60;
/** O colapso da metrópole chega à colônia: +0,35 a partir de 0,35 (image232). */
export function decapitate(s: GameState, c: Country) {
  const k = c.col!;
  if (k.indep < 0.35 || k.shockUntil >= 0) return;
  k.indep = clip(k.indep + 0.35);
  k.shockUntil = s.tickIndex + SHOCK;
}
/** Revolução, golpe, remoção externa ou capital ocupada na metrópole. */
export const onMetropoleShock = (s: GameState, m: Country) => coloniesOf(s.world, m.id).forEach((o) => decapitate(s, o));

/** Rompe (image229 e image234): a de povoamento sem voz no império, ou qualquer uma depois do colapso da metrópole. O Domínio não rompe. */
export const breaks = (c: Country) => {
  const k = c.col!;
  return !k.dominion && k.indep >= 0.7 && ((c.colonyType === 'povoamento' && k.repImp < 0.3) || k.shockUntil >= 0);
};

/** Estatuto de Domínio (image233): metade do tributo e autogoverno. */
export function grantDominion(s: GameState, c: Country) {
  const k = c.col!;
  k.dominion = true;
  k.repImp = Math.max(k.repImp, 0.75);
  k.indep = Math.min(k.indep, 0.2);
  k.agitate = 0;
  logEvent(s, { t: s.tickIndex, c: c.id, other: c.metropole, kind: 'dominion' });
}

// ── Escravidão e abolição ─────────────────────────────────────────

/** O que o trabalho forçado tira da escola e soma ao Gini (B4; design). Já está no mundo de 1771: libertar desfaz, e escravizar repete. */
const UNREAD = 0.55, UNEQUAL = 0.14;
/** Muda a fração escravizada em `d`. Uma queda brusca desorganiza a lavoura do ano. */
export function setForced(c: Country, share: number) {
  const was = c.forcedLabor, d = was - share;
  c.soc.school0 += (c.demo.literacy * UNREAD * d) / (1 - UNREAD * was);
  c.soc.g0 -= UNEQUAL * d;
  if (d > 0.1) c.econ.harvest *= 1 - 0.1 * d;
  c.forcedLabor = share;
  if (!share) c.freeing = false;
}

/** Fração escravizada a partir da qual a abolição imediata pode acabar em guerra civil (image225), e a chance disso (design). */
const SECEDE = 0.12, P_SECEDE = 0.55;
/** Abole a escravidão no país e nas dependências dele. */
export function abolish(s: GameState, c: Country, route: AbolitionRoute, r: Rng = localRng(s, c)) {
  const all = slavesOf(s.world, c), own = c.forcedLabor, value = sum(all.map((o) => o.forcedLabor * gdp(o))) / gdp(c);
  if (!all.length) return;
  // Grã-Bretanha, 1833: perto de 5% do PIB; menos num império com poucos escravizados
  const debt = route === 'compensated' ? Math.max(1, (4 + 2 * clip(value / 0.25, 0.15)) * Math.min(1, value / 0.15)) : 0;
  adjustDebt(c, debt);
  for (const o of all) {
    if (route === 'gradual') o.freeing = true;
    else setForced(o, 0);
    if (route === 'immediate' && o.col && o !== c) o.col.agitate = clip(o.col.agitate + 0.3); // os fazendeiros das colônias
  }
  if (route === 'immediate' && c.pol && own > SECEDE && !inCivilWar(c) && r.next() < P_SECEDE) {
    startCivilWar(c, s.tickIndex, 36);
    psiShock(c, 0.25);
  }
  logEvent(s, { t: s.tickIndex, c: c.id, kind: 'abolition', route, ...(debt && { debt }) });
}

/** Janeiro: pressão abolicionista do mundo (image221; pesos de design), lida nas potências, e o ventre livre, que liberta 8% ao ano. */
function yearSlavery(w: World) {
  const g = w.global, sov = w.countries.filter(sovereign).sort((a, b) => gdp(b) - gdp(a)), great = sov.filter((c, i) => i < 6 || c.era >= 1);
  const mean = (f: (c: Country) => number) => sum(great.map(f)) / Math.max(1, great.length), h = w.countries[w.hegemony.id];
  const goal = clip(0.35 * mean((c) => c.pol!.ideo.share.liberalism) + 0.25 * mean((c) => c.demo.literacy) + 0.22 * +(g.perezEra >= 1) + 0.25 * +(!!h && !slavesOf(w, h).length) + 0.15 * mean((c) => +!slavesOf(w, c).length));
  g.abolitionPressure += 0.06 * (goal - g.abolitionPressure);
  for (const c of w.countries) if (c.alive && c.freeing) setForced(c, c.forcedLabor < 0.01 ? 0 : 0.92 * c.forcedLabor);
}

/** Meses entre duas revoltas escravas na mesma colônia, e a chance por mês com a guarnição inteira ou ocupada (design). */
const UPRISING_EVERY = 120, P_UPRISING = 0.045, P_UPRISING_WEAK = 0.08;
/** Revolta escrava em massa (modelo Haiti; image244 e image228). */
function uprising(s: GameState, c: Country, r: Rng): boolean {
  const { global: g, countries } = s.world, m = countries[c.metropole], busy = inWar(m) || (m.pol?.revSince ?? -1) >= 0;
  if (c.forcedLabor < 0.5 || c.freeing || (c.col!.cooldown.slaveRevolt ?? -1) > s.tickIndex) return false;
  if (!(g.globalWaveRev > 0.4 || (g.abolitionPressure > 0.6 && (busy || m.policy.rates.army < 2.5)))) return false;
  if (r.next() >= (busy ? P_UPRISING_WEAK : P_UPRISING)) return false;
  c.col!.cooldown.slaveRevolt = s.tickIndex + UPRISING_EVERY;
  if (c.id === s.playerId) openCrisis(s, c, 'slaveUprising', { forced: 100 * c.forcedLabor }, r);
  else openCrisis(s, m, 'slaveRevolt', { col: c.id, forced: 100 * c.forcedLabor }, r);
  return true;
}

// ── O mês e o ano das colônias ────────────────────────────────────

/** Meses entre duas revoltas da mesma colônia. */
const REVOLT_EVERY = 60;
/**
 * Mensal, na fase 5: só aqui, e nas ordens do jogador, um país vira dependência ou deixa de ser. No meio do ano o tick trabalha com listas de
 * soberanos já feitas.
 */
export function monthColonies(s: GameState, r: Rng, flows?: Gravity) {
  const w = s.world;
  if (s.month === 1) yearColonies(s, r, flows);
  for (const c of [...w.countries]) {
    if (!isColony(c) || inWar(c)) continue;
    const m = w.countries[c.metropole], k = c.col!;
    if (!m.pol || crisisOf(m)) continue; // o jogador resolve um card de cada vez
    if (uprising(s, c, r) || c.id === s.playerId) continue; // na colônia do jogador, quem declara é ele
    if (!breaks(c) || (k.cooldown.colonialRevolt ?? -1) > s.tickIndex) continue;
    k.cooldown.colonialRevolt = s.tickIndex + REVOLT_EVERY;
    openCrisis(s, m, 'colonialRevolt', { col: c.id, indep: k.indep, rep: k.repImp }, r);
  }
}

/** Chance por ano de um rival da metrópole entrar ao lado dos rebeldes (modelo França, 1778; design). */
const P_ALLY = 0.15;
function yearColonies(s: GameState, r: Rng, flows: Gravity = gravity(s)) {
  const w = s.world;
  yearSlavery(w);
  for (const c of w.countries) if (isColony(c)) yearDesire(w, c);
  for (const war of w.war.active) {
    const [rebel] = war.attackers, m = w.countries[war.defenders[0]];
    if (war.kind !== 'independence' || war.attackers.length > 1 || s.tickIndex - war.started < 6) continue;
    const topo = topology(s.seed, w), fit = w.countries.find((o) => o.pol && o.id !== s.playerId && isRival(w, o.id, m.id) && topo.coastal[o.id] && !inAnyWar(o) && !rationed(s, o) && o.mil.ww < 0.25 && signals(o).fiscalStress < 25);
    if (fit && topo.coastal[rebel] && r.next() < P_ALLY) joinRevolt(s, war, fit.id);
  }
  const power = cinc(w);
  for (const c of [...w.countries]) if (c.pol && c.id !== s.playerId) empireYear(s, c, r, power, flows);
  yearOrder(s, r);
  yearBlocs(s, r);
}

// ── Expansão ──────────────────────────────────────────────────────

/** Uma fronteira está ao alcance por terra, pela vizinhança de uma colônia do próprio país, ou pelo mar. */
const reaches = (w: World, topo: Topo, m: Country, f: number) =>
  topo.adj[m.id].has(f) || coloniesOf(w, m.id).some((o) => topo.adj[o.id].has(f)) || (topo.coastal[m.id] && topo.coastal[f] && naval(m, true) >= 0.4);

/** Regra do jogo para colonizar uma fronteira sem Estado. A mesma para o motor, a IA e a tela. */
export function canColonize(s: Ctx & Pick<GameState, 'seed'>, m: Country, f: Country): Unlock {
  if (!m.pol || !f.alive || f.archetype !== 'fronteira') return { ok: false, falta: ['um soberano e uma fronteira sem Estado'] };
  return unlock([
    !reaches(s.world, topology(s.seed, s.world), m, f.id) && 'fronteira comum, colônia vizinha ou marinha ≥ 0,40 até um porto de lá',
    m.cest < 0.28 && 'capacidade estatal ≥ 0,28',
    inAnyWar(m) && 'paz',
    m.mil.ww >= 0.25 && 'cansaço de guerra abaixo de 25%',
    rationed(s, m) && 'crédito sem racionamento',
    s.world.global.normDecolonization >= 0.5 && 'norma de descolonização abaixo de 0,50',
  ]);
}

/** Exigir o protetorado sem guerra (Gallagher e Robinson: do informal ao formal): só de quem está de joelhos. */
export function canProtect(s: DipCtx & Ctx, m: Country, t: Country, power?: Map<number, number>): Unlock {
  const can = canWar(s, m, t, 'colonial', power);
  if (!can.ok) return can;
  const edge = odds(s, m, t), weak = rationed(s, t) || (t.debtPct >= 75 && t.phiCred < 0.35) || t.pol!.psi.v >= 0.65 || edge >= 5;
  return unlock([edge < 2.2 && 'força 2,2 vezes a dele', !weak && 'o outro país falido, em convulsão ou muito mais fraco']);
}
/** Chance de um governo aceitar o protetorado que lhe exigem (design). */
export const pSubmit = (s: Ctx, t: Country, edge: number) => clip(0.3 + 0.1 * (edge - 2.2) + 0.2 * +rationed(s, t) - 0.2 * +(ruling(t) === 'nationalism'), 0.15, 0.7);
export function demandProtectorate(s: GameState, m: Country, t: Country, r: Rng) {
  if (t.id === s.playerId && crisisOf(t)) return; // com outro card aberto, a IA responderia pelo jogador e poderia entregar o país
  openCrisis(s, t, 'protectorateDemand', { other: m.id, edge: odds(s, m, t) }, r);
}

// ── Ordens ────────────────────────────────────────────────────────

/** As cinco primeiras são da metrópole, e as outras, da própria colônia. */
export type ColonialAction = 'setTax' | 'dominion' | 'release' | 'colonize' | 'protectorate' | 'agitate' | 'petition' | 'declare' | 'freeWomb' | 'freeSlaves';
/** Desejo de independência com que a colônia do jogador já pode romper (design). */
const DECLARE = 0.5;

/** O que falta para a ordem valer. A mesma conta para o motor e a tela. */
export function canColonial(s: DipCtx & Ctx, c: Country, action: ColonialAction, to: Country): Unlock {
  const k = c.col, mine = to.alive && to.metropole === c.id && !!to.col;
  switch (action) {
    case 'colonize':
      return canColonize(s, c, to);
    case 'protectorate':
      return canProtect(s, c, to);
    case 'setTax':
    case 'dominion':
    case 'release':
      if (!mine) return { ok: false, falta: ['uma dependência sua'] };
      return unlock([action !== 'release' && inWar(to) && 'paz com a colônia', action === 'dominion' && to.col!.dominion && 'ainda sem Estatuto de Domínio']);
  }
  if (!k || to !== c) return { ok: false, falta: ['governar uma dependência'] };
  const war = inWar(c) && 'paz com a metrópole';
  switch (action) {
    case 'agitate':
      return unlock([war, k.agitate >= 0.5 && 'agitação abaixo de 0,50']);
    case 'petition':
      return unlock([war, k.dominion && 'ainda sem Estatuto de Domínio', (k.cooldown.colonialRevolt ?? -1) > s.tickIndex && '2 anos desde a última resposta']);
    case 'declare':
      return unlock([war, k.indep < DECLARE && 'desejo de independência ≥ 0,50']);
    case 'freeWomb':
      return unlock([!c.forcedLabor && 'trabalho forçado', c.freeing && 'ainda sem lei de ventre livre', k.repImp < 0.25 && 'representação no império ≥ 0,25']);
    case 'freeSlaves':
      return unlock([!c.forcedLabor && 'trabalho forçado', k.repImp < 0.25 && 'representação no império ≥ 0,25']);
  }
}

/** A resposta da metrópole a uma petição ou declaração: cede quem é aberto ou está fraco (design). */
const yields = (m: Country) => (isDemocracy(m) || ruling(m) === 'liberalism' || ruling(m) === 'socialDemocracy' ? 0.4 : 0.1) + 0.3 * weakness(m);

/** Executa uma ordem colonial do jogador. Devolve false se a regra não deixa. */
export function doColonial(s: GameState, c: Country, action: ColonialAction, target: number, value: number | undefined, r: Rng): boolean {
  const w = s.world, to = w.countries[target], t = s.tickIndex;
  if (!to || !canColonial(s, c, action, to).ok) return false;
  const k = c.col!, m = w.countries[c.metropole];
  switch (action) {
    case 'setTax':
      if (!Number.isFinite(value)) return false;
      to.col!.taxRate = clip(Math.round(value! / TRIBUTE_STEP) * TRIBUTE_STEP, 0, TRIBUTE_MAX);
      break;
    case 'dominion':
      grantDominion(s, to);
      break;
    case 'release':
      release(s, to, r);
      break;
    case 'colonize':
      colonizeFrontier(s, c, to);
      break;
    case 'protectorate':
      demandProtectorate(s, c, to, r);
      break;
    case 'agitate':
      k.agitate = clip(k.agitate + 0.25);
      k.indep = clip(k.indep + 0.05);
      adjustDebt(c, 0.5);
      break;
    case 'petition':
      k.cooldown.colonialRevolt = t + 24;
      if (r.next() < yields(m)) grantDominion(s, c);
      else {
        k.indep = clip(k.indep + 0.05);
        logEvent(s, { t, c: c.id, other: m.id, kind: 'dominion', ok: false });
      }
      break;
    case 'declare':
      if (r.next() < 0.5 * yields(m)) emancipate(s, c, r, true);
      else startWar(s, c.id, m.id, 'independence', r);
      break;
    case 'freeWomb':
      abolish(s, c, 'gradual', r);
      break;
    case 'freeSlaves':
      abolish(s, c, 'immediate', r);
      break;
  }
  for (const x of [c, to]) if (x.alive) collect(s, x);
  return true;
}

/** A metrópole reconhece a independência, em paz ou no meio da guerra. */
export function release(s: GameState, c: Country, r: Rng) {
  const war = warsOf(s.world, c.id).find((x) => x.kind === 'independence');
  if (war) signPeace(s, war, 'attackers', 'independence', r);
  else emancipate(s, c, r, true);
}
/** Fim do protetorado exigido: o governo aceita. */
export const submit = (s: GameState, t: Country, m: Country) => void (m?.pol && t.pol && subjugate(s, m, t));
