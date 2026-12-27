// Fronteiras que mudam: cessão, anexação, secessão, colonização, protetorado, independência e a troca de país do jogador (doc 3 §2, doc 9 A5 e B4,
// PLANO5 §1).
// Equações e design: docs/pesquisa/equacoes/guerra-a5.md. Toda conta em % do PIB muda de país em dólares, então as somas do mundo não mudam.
import { isDemocracy, ABOLITION, available, coloniesOf, playable, rateCap } from '../unlock.ts';
import { DEFAULT_RATES, LEVER } from '../content/levers.ts';
import { ghostAcres } from '../economy/industry.ts';
import { gdp, output, wageBase } from '../economy/organic.ts';
import { planOutput } from '../economy/plan.ts';
import { leaveWay, moneyless, wayFactory } from '../economy/planned.ts';
import { initSfc, keepGap } from '../economy/sfc.ts';
import { logEvent } from '../events.ts';
import { makeName } from '../gen/names.ts';
import type { Rng } from '../rng.ts';
import type { Archetype, ColonyType, Country, GameState, LeverId, Province, World } from '../types.ts';
import { forgetBloc } from './blocs.ts';
import { incomeBase } from './classes.ts';
import { decapitate, initColony, setForced } from './colonies.ts';
import { crisisOf, dropCrisis, openCrisis } from './crises.ts';
import { addHostility, pactCount } from './diplomacy.ts';
import { neighborsOf, topology } from './geo.ts';
import { FA_CRIT } from './groups.ts';
import { forgetHegemony } from './hegemony.ts';
import { uprisingIdeology } from './ideology.ts';
import { initCountryPolitics, localRng, regimeLabel } from './regime.ts';
import { cityReturn, setJobs, yearRegions } from './society.ts';
import { adjustDebt, collect, customCensorship, emptyMil, fillHistory, inCivilWar, inWar, solventDebt, syncWarState } from './state.ts';

const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
const clip = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const people = (ps: Province[]) => sum(ps.map((p) => p.pop));
const townsfolk = (ps: Province[]) => sum(ps.map((p) => p.pop * p.urb)) / people(ps);
const arable = (ps: Province[]) => sum(ps.map((p) => p.arable + 0.2));
const coast = (w: World, c: Country) => w.provinces[c.capital].coastal;
/** Índices das províncias de um país. */
export const provincesOf = (w: World, id: number) => w.provinces.flatMap((p, i) => (p.owner === id ? [i] : []));
const biggest = (w: World, provs: number[]) => provs.reduce((a, b) => (w.provinces[b].pop > w.provinces[a].pop ? b : a));

/** Estoques que se dividem com a terra, e contas externas, que ficam com o Estado que as contraiu. */
const SPLIT = ['cash', 'res', 'credit', 'trend'] as const, FOREIGN = ['ext', 'ca', 'nx', 'remit'] as const;

/** Deixa em `c` só a parte dele que vive em `mine`: `f` do povo, `land` da terra e `towns` vezes a urbanização. A técnica e os preços não mudam. */
function shrink(c: Country, mine: Province[], f: number, land: number, towns: number) {
  const e = c.econ, urban = c.demo.urban * towns;
  setJobs(c, (c.soc.jobs * urban) / c.demo.urban);
  c.demo.urban = urban;
  c.soc.ages = c.soc.ages.map((p) => p * f);
  c.pop = sum(c.soc.ages);
  e.x *= land;
  e.kMerc *= f;
  if (e.plan) for (const k of ['k', 'k0', 'l0', 'y0'] as const) e.plan[k] *= f;
  c.coal = Math.max(...mine.map((p) => p.coal));
}

/** Recalcula os acres fantasmas sem mexer na safra: o que o país já colhe vira a nova partida. */
export function rebaseGhost(w: World, c: Country) {
  const e = c.econ, was = (1 + e.ga) / (1 + e.ga0);
  e.ga = ghostAcres(w, c);
  e.ga0 = (1 + e.ga) / was - 1;
}

/**
 * Destaca `provs` de `from` e devolve a parte como um país à parte, ainda sem lugar no mundo. Os estoques privados e o Tesouro se dividem pelo
 * PIB, e a dívida pública também, como na Lombardia de 1859. As contas externas ficam com `from`, a não ser que ele perca tudo.
 */
function carve(w: World, from: Country, provs: number[]): Country {
  const P = w.provinces, mine = provincesOf(w, from.id), rest = mine.filter((i) => !provs.includes(i)), whole = !rest.length;
  const [moved, left, all] = [provs, rest, mine].map((l) => l.map((i) => P[i]));
  const f = whole ? 1 : people(moved) / people(all), land = whole ? 1 : arable(moved) / arable(all);
  const part = structuredClone(from);
  if (part.econ.plan) (part.econ.aInd = (planOutput(part) * wayFactory(part)) / (part.econ.theta * part.pop)), (part.econ.plan = null);
  if (moneyless(part)) Object.assign(part.policy.rates, part.econ.way!.shelf); // o Estado novo volta a usar dinheiro, com os impostos de antes
  part.econ.way = part.lessons = null;
  part.capital = provs.includes(from.capital) ? from.capital : biggest(w, provs);
  const towns = (l: Province[]) => townsfolk(l) / townsfolk(all);
  shrink(part, moved, f, land, towns(moved));
  output(part, coast(w, part));
  if (whole) return part;
  if (provs.includes(from.capital)) from.capital = biggest(w, rest);
  shrink(from, left, 1 - f, 1 - land, towns(left));
  rebaseGhost(w, from);
  output(from, coast(w, from));
  // output() guardou os dólares do país inteiro nos dois lados: agora cada um fica com a sua fatia
  const share = gdp(part) / (gdp(part) + gdp(from));
  for (const k of SPLIT) (part.sfc[k] *= share), (from.sfc[k] *= 1 - share);
  for (const k of FOREIGN) part.sfc[k] = 0;
  part.debtPct *= share;
  from.debtPct *= 1 - share;
  return part;
}

/**
 * Une `add` a `to`: cada setor passa a produzir o que os dois produziam, e um industrial não industrializa no mesmo mês a terra que anexa. O salário e
 * o saber são os do centro: com a média, uma província pobre barateava o operário, e quem conquistava parava de se industrializar.
 * shortcut: um só salário por país, então o povo anexado passa a contar com o do centro; rever se as províncias ganharem mercado de trabalho próprio.
 */
function absorb(w: World, to: Country, add: Country) {
  const [p1, p2] = [to.pop, add.pop], P = p1 + p2, mean = (x: number, y: number) => (p1 * x + p2 * y) / P;
  // A conta é a de paz: soldados e destruição voltam no fim, na proporção de cada povo
  const mob = (to.mil.mob * p1) / P, warDmg = mean(to.mil.warDmg, add.mil.warDmg);
  for (const c of [to, add]) {
    c.mil.mob = c.mil.warDmg = 0;
    output(c, coast(w, c));
  }
  const a = to.econ, b = add.econ, y1 = gdp(to), y2 = gdp(add), byGdp = (x: number, y: number) => (y1 * x + y2 * y) / (y1 + y2);
  const la = sum([to, add].map((c) => c.pop * c.econ.agrLabor * (1 - c.econ.theta))), theta = mean(a.theta, b.theta);
  const craft = [to, add].map((c) => c.pop * (1 - c.econ.agrLabor) * (1 - c.econ.theta));
  const goal = { yAgr: a.yAgr + b.yAgr, yMan: a.yMan + b.yMan, yInd: a.yInd + b.yInd }, wage = wageBase(to);
  const towns = mean(cityReturn(to) / to.soc.rho0, cityReturn(add) / add.soc.rho0), jobs = mean(to.soc.jobs, add.soc.jobs);
  const out = (p1 * to.demo.urban * to.sfc.u + p2 * add.demo.urban * add.sfc.u) / (p1 * to.demo.urban + p2 * add.demo.urban);
  // As metas de fecundidade, vida e desigualdade leem o salário (society.ts, classes.ts): somam as dos dois povos e são refeitas no fim
  const fert = (c: Country) => wageBase(c) ** 0.2 * c.demo.e0 ** -0.3, life = (c: Country) => wageBase(c) ** 0.25 * (1 + 0.25 * c.uknow), lag = (c: Country) => 0.08 * Math.log(wageBase(c) / incomeBase(c));
  const tfr = mean(to.soc.kTfr * fert(to), add.soc.kTfr * fert(add)), e0 = mean(to.soc.kE0 * life(to), add.soc.kE0 * life(add)), g0 = mean(to.soc.g0 - lag(to), add.soc.g0 - lag(add));
  const extra = [...SPLIT, ...FOREIGN].map((k) => [k, add.sfc[k] * y2] as const), debt = add.debtPct * y2, coupon = add.fiscal.coupon, res = to.sfc.res;

  // Povo: cada coorte leva a instrução e os valores
  const S = to.soc, T = add.soc, by = (x: number[], y: number[]) => x.map((v, k) => (S.ages[k] * v + T.ages[k] * y[k]) / (S.ages[k] + T.ages[k]));
  for (const k of ['lit', 'sec', 'evi'] as const) S[k] = by(S[k], T[k]);
  for (const k of ['school0', 'trustGen', 'trust0', 'crime', 'crime0', 'ancSec', 'ancEvi', 'cc'] as const) S[k] = mean(S[k], T[k]);
  for (const k of ['tfr', 'e0', 'gini'] as const) to.demo[k] = mean(to.demo[k], add.demo[k]);
  to.freeing = [to, add].filter((c) => c.forcedLabor > 0).every((c) => c.freeing) && to.forcedLabor + add.forcedLabor > 0;
  to.forcedLabor = mean(to.forcedLabor, add.forcedLabor);
  to.kcad = mean(to.kcad, add.kcad);
  S.fem = mean(S.fem, T.fem);
  for (const k of ['informal', 'nairu', 'unrest', 'fx'] as const) to.mon[k] = mean(to.mon[k], add.mon[k]);
  for (const k of ['kg', 'hc'] as const) to.mon[k] = [mean(to.mon[k][0], add.mon[k][0]), mean(to.mon[k][1], add.mon[k][1])];
  to.uknow = Math.max(to.uknow, mean(to.uknow, add.uknow)); // anexar lavradores não faz engenheiro desaprender
  S.ages = S.ages.map((p, k) => p + T.ages[k]);
  to.pop = sum(S.ages);
  to.demo.literacy = sum(S.ages.slice(1).map((p, k) => p * S.lit[k + 1])) / (to.pop - S.ages[0]);
  to.demo.urban = mean(to.demo.urban, add.demo.urban);
  to.sfc.u = out;

  // Terra, ofícios e fábricas
  const land = ((1 + b.ga) / (1 + b.ga0)) * b.x / ((1 + a.ga) / (1 + a.ga0)), dTheta = theta - a.theta;
  a.enclosure = (a.x * a.enclosure + land * b.enclosure) / (a.x + land);
  a.x += land;
  a.harvest = goal.yAgr / (a.yAgr / a.harvest + b.yAgr / b.harvest);
  a.hArt = (craft[0] * a.hArt + craft[1] * b.hArt) / sum(craft);
  a.kMerc += b.kMerc;
  for (const k of ['open', 'bFin'] as const) a[k] = byGdp(a[k], b[k]);
  a.theta = theta;
  a.agrLabor = la / (to.pop * (1 - theta));
  to.coal = Math.max(to.coal, add.coal);
  setJobs(to, jobs);
  rebaseGhost(w, to);
  output(to, coast(w, to));
  a.aAgr *= goal.yAgr / a.yAgr;
  a.aMan *= goal.yMan / a.yMan;
  if (a.plan) for (const k of ['y0', 'k', 'k0'] as const) a.plan[k] *= goal.yInd / a.yInd;
  else if (a.yInd > 0) a.aInd *= goal.yInd / a.yInd;
  output(to, coast(w, to));
  a.kappa *= wage / wageBase(to);
  output(to, coast(w, to));
  S.rho0 = cityReturn(to) / towns;
  S.kTfr = tfr / fert(to);
  S.kE0 = e0 / life(to);
  S.g0 = g0 + lag(to);
  // A revolta ludista lê a alta da indústria em 12 meses: terra nova não conta como máquina nova
  a.hist = a.hist.map(([t, x]) => [t + dTheta, x]);
  to.mil.mob = mob;
  to.mil.warDmg = warDmg;
  output(to, coast(w, to));

  const Y = gdp(to);
  for (const [k, usd] of extra) to.sfc[k] += usd / Y;
  if (res > 0) to.sfc.prev = to.sfc.prev.map((v) => (v * to.sfc.res) / res) as [number, number];
  if (debt > 0) to.fiscal.coupon = (to.fiscal.coupon * to.debtPct * Y + coupon * debt) / (to.debtPct * Y + debt);
  to.debtPct += debt / Y;
}

/** Orçamento do território novo, sem revolta fiscal pela mudança de tamanho. */
function settle(s: GameState, c: Country) {
  collect(s, c);
  fillHistory(c);
}

/** Passa províncias de um Estado a outro. Quem perde todas deixa de existir. Devolve false se nada mudou de mãos. */
export function transferProvinces(s: GameState, fromId: number, toId: number, provs: number[]): boolean {
  const w = s.world, from = w.countries[fromId], to = w.countries[toId], P = w.provinces;
  if (!from?.alive || !to?.alive || from === to || !provs.length || provs.some((i) => P[i].owner !== fromId)) return false;
  const dying = provs.length === provincesOf(w, fromId).length;
  // As colônias vão antes da conta: a terra delas já alimenta a metrópole que some
  // Quem não tem porto não as herda, e a que está em revolta já não tem contra quem lutar
  if (dying)
    for (const o of coloniesOf(w, fromId)) {
      if (inWar(o) || !topology(s.seed, w).coastal[toId]) emancipate(s, o, localRng(s, o), true);
      else (o.metropole = toId), decapitate(s, o);
    }
  let part!: Country;
  const cut = () => (part = carve(w, from, provs));
  if (dying) cut();
  else keepGap(s, from, () => (cut(), settle(s, from)));
  for (const i of provs) P[i].owner = toId;
  keepGap(s, to, () => (absorb(w, to, part), settle(s, to)));
  yearRegions(to, P);
  if (dying) extinguish(s, from, to);
  else yearRegions(from, P);
  w.global.borderVersion++;
  return true;
}

/** Quem morre ou perde a soberania sai dos pactos, das rivalidades e das guerras. Sem o país que a liderava, a guerra acaba também para os aliados. */
function leaveDiplomacy(w: World, id: number) {
  const { dip, war } = w;
  dip.pacts = dip.pacts.filter((p) => p.a !== id && p.b !== id);
  dip.rivals = dip.rivals.filter((p) => !p.includes(id));
  dip.sanctions = dip.sanctions.filter((x) => x.from !== id && x.to !== id);
  for (const book of [dip.hostility, dip.covertCd]) for (const k of Object.keys(book)) if (k.split('>').includes(String(id))) delete book[k];
  war.truces = war.truces.filter((x) => x.a !== id && x.b !== id);
  war.active = war.active.filter((x) => x.attackers[0] !== id && x.defenders[0] !== id);
  for (const x of war.active) for (const k of ['attackers', 'defenders', 'theater', 'called'] as const) x[k] = x[k].filter((c) => c !== id);
  syncWarState(w);
  forgetHegemony(w, id);
  forgetBloc(w, id);
}

/** Fim do Estado: já sem terra nem povo, sai de tudo o que o citava. O lugar dele na lista de países fica. */
function extinguish(s: GameState, dead: Country, heir: Country) {
  const w = s.world, { dip, war } = w, id = dead.id, e = dead.econ;
  dead.alive = false;
  dead.pol = null;
  dead.pop = dead.gdpPerCap = dead.debtPct = 0;
  dead.soc.ages = dead.soc.ages.map(() => 0);
  dead.soc.civilWarUntil = -1;
  for (const k of ['x', 'kMerc', 'yAgr', 'yMan', 'yMerc', 'yInd', 'theta'] as const) e[k] = 0;
  e.plan = e.way = null;
  dead.lessons = null;
  for (const k of [...SPLIT, ...FOREIGN, 'gap', 'norm', 'stress', 'u'] as const) dead.sfc[k] = 0;
  dead.policy.pending = [];
  dead.mil = emptyMil();
  dead.metropole = -1;
  dead.col = null;
  dead.fiscal.colonialRev = 0;
  leaveDiplomacy(w, id);

  // Os emigrantes continuam onde estão: mudam de bandeira
  for (const [k, stock] of Object.entries(dip.diaspora)) {
    const ends = k.split('>').map(Number);
    if (!ends.includes(id)) continue;
    delete dip.diaspora[k];
    const [from, to] = ends.map((x) => (x === id ? heir.id : x)), key = `${from}>${to}`;
    if (from !== to) dip.diaspora[key] = +((dip.diaspora[key] ?? 0) + stock).toFixed(4);
  }

  war.reparations = war.reparations.filter((x) => x.from !== id && x.to !== id);

  logEvent(s, { t: s.tickIndex, c: id, other: heir.id, kind: 'annexed' });
  if (id === s.playerId) s.handover = { lostName: dead.name, annexerId: heir.id };
}

/** Paz imposta entre pai e filho, em meses, e o rancor que fica. */
const BREAKUP_TRUCE = 36, BREAKUP_HOSTILITY = 0.45;

/** Recorta as alíquotas ao que o governo novo consegue cobrar. */
function fitRates(s: GameState, c: Country) {
  for (const k of Object.keys(c.policy.rates) as LeverId[])
    c.policy.rates[k] = k === 'propaganda' || (k !== 'tithe' && !available(s, c, k).ok) ? 0 : Math.min(c.policy.rates[k], rateCap(c, k, LEVER[k].max));
}

/** Proclama um Estado novo com `provs`. Herda a economia e o povo do lugar; o que era do governo antigo (banco central, leis em curso, guerra civil) não vem. */
export function createState(s: GameState, parentId: number, provs: number[], r: Rng): Country {
  const w = s.world, P = w.provinces, parent = w.countries[parentId], id = w.countries.length, t = s.tickIndex;
  let child!: Country;
  keepGap(s, parent, () => {
    child = carve(w, parent, provs);
    // Quem se levantou reconhece só metade da sua parte
    child.debtPct /= 2;
    parent.debtPct += (child.debtPct * gdp(child)) / gdp(parent);
    settle(s, parent);
  });
  for (const i of provs) P[i].owner = id;
  w.countries.push(child);
  w.global.borderVersion++;
  yearRegions(parent, P);

  Object.assign(child, {
    id,
    name: makeName(r, new Set(w.countries.map((c) => c.name))),
    archetype: s.scenario === '1950' ? 'recente' : newArchetype(child, parent, provs.length, coast(w, child)),
    centralBank: false,
    currency: child.currency === 'GOLD' ? 'MET' : child.currency === 'BW' || child.currency === 'FLOAT' ? 'FIAT' : child.currency,
    mon: { ...child.mon, cred: 0.2, independent: false, stance: 0, tight: [0, 0] }, // a confiança na moeda fica com o banco antigo
    cest: Math.max(0.22, 0.85 * parent.cest),
    kcad: 0.85 * parent.kcad,
    phiCred: Math.max(0.22, 0.75 * parent.phiCred),
    mil: emptyMil(),
  } satisfies Partial<Country>);
  keepGap(s, child, () => {
    const { soc, sfc, econ, fiscal, axes: a, policy } = child;
    Object.assign(soc, { civilWarUntil: -1, civilWarSince: -1, autonomy: false, migRate: 0, brainDrain: 0 });
    Object.assign(sfc, { lolr: false, stress: 0 });
    Object.assign(econ, { closedPorts: false, companyLoss: 0 });
    Object.assign(fiscal, { consolidated: false, lastDefault: -1, bigBangUntil: -1 });
    delete fiscal.rationUntil;
    rebaseGhost(w, child);
    yearRegions(child, P);
    // Metade das novas nações chama um príncipe; a outra proclama a república. As duas prometem voz a quem se levantou
    if (r.next() < 0.5) a.her = 0;
    a.pers = Math.min(a.pers, 0.45);
    a.pol = clip(a.pol + 0.1);
    a.lib = clip(a.lib + 0.1);
    a.leg = Math.max(a.leg, 0.4);
    policy.pending = [];
    const ideo = uprisingIdeology(child);
    child.pol = null;
    child.regime = regimeLabel(child);
    fitRates(s, child);
    collect(s, child);
    initCountryPolitics(s, child, r, t, ideo);
    policy.target = { ...policy.rates };
    settle(s, child);
  });

  parent.soc.civilWarUntil = -1;
  w.war.truces.push({ a: parentId, b: id, until: t + BREAKUP_TRUCE });
  addHostility(w, parentId, id, BREAKUP_HOSTILITY);
  addHostility(w, id, parentId, BREAKUP_HOSTILITY);
  logEvent(s, { t, c: id, other: parentId, kind: 'secession', provs: provs.length });
  // PLANO5 §1: o jogador segue no maior pedaço
  if (parentId === s.playerId && child.pop > parent.pop) {
    takeOver(s, id);
    openCrisis(s, child, 'successor', { from: parentId, to: id }, r);
  }
  return child;
}

/** Arquétipo do território (design): é ele que dá as faixas de imposto e de exército que a IA segue. */
function newArchetype(c: Country, parent: Country, provs: number, coastal: boolean): Archetype {
  if (provs <= 2 && c.demo.urban >= 0.25) return 'cidade';
  if (coastal && parent.era >= 1 && provs >= 4) return 'maritimo';
  return provs >= 14 ? 'continental' : 'agrario';
}

/** Meses de guerra civil a partir dos quais a região pode se separar, e a chance por mês: em paz com os vizinhos, ou exausta numa guerra. */
const BREAKUP_AFTER = 12, P_BREAKUP = 0.07, P_BREAKUP_WAR = 0.15;

/** Maior bloco contínuo de províncias de um mesmo povo que não é o da capital. */
export function breakawayBloc(s: GameState, c: Country): number[] {
  const P = s.world.provinces, near = neighborsOf(s.seed), core = P[c.capital].people, seen = new Set<number>();
  let best: number[] = [];
  for (const i of provincesOf(s.world, c.id)) {
    if (seen.has(i) || P[i].people === core) continue;
    const bloc = [i];
    seen.add(i);
    for (const k of bloc) for (const nb of near[k]) if (P[nb].owner === c.id && P[nb].people === P[i].people && !seen.has(nb)) seen.add(nb), bloc.push(nb);
    if (bloc.length > best.length) best = bloc;
  }
  return best;
}

/** Separa a maior região de minoria, se houver uma. */
export function breakAway(s: GameState, c: Country, r: Rng): Country | null {
  const bloc = breakawayBloc(s, c);
  return bloc.length ? createState(s, c.id, bloc, r) : null;
}

/** Mensal: uma guerra civil de um ano, com as regiões hostis e o centro sem tropa leal, sem povo quieto ou em outra guerra, racha o país (doc 3 §2). */
export function checkSecession(s: GameState, r: Rng) {
  for (const c of [...s.world.countries]) {
    if (!c.pol || !inCivilWar(c) || c.soc.minority <= 0 || s.tickIndex - c.soc.civilWarSince < BREAKUP_AFTER) continue;
    const { groups, psi } = c.pol, war = inWar(c);
    if (groups.GER.loy >= 0.3 || !(groups.FA.loy < FA_CRIT || psi.v > 0.7 || war)) continue;
    if (r.next() < (war && c.mil.ww >= 0.5 ? P_BREAKUP_WAR : P_BREAKUP)) breakAway(s, c, r);
  }
}

// ── Impérios (doc 9 B4) ───────────────────────────────────────────

/** Tipo de colônia que a sede da fronteira comporta (B4): clima e mortalidade dos colonos, depois cultura de escala, minas ou doença. */
export function colonyTypeOf(p: Province): ColonyType {
  if (p.biome === 0 && p.settlerMortality <= 25) return 'povoamento';
  if (p.biome > 0 && p.plantation >= 0.5) return 'plantation';
  return p.metals >= 0.4 || p.settlerMortality >= 70 ? 'extrativa' : 'entreposto';
}

/** Custo de uma expedição colonial, em p.p. do PIB somados à dívida (design). */
const EXPEDITION_COST = 1.5;
/** Uma fronteira sem Estado vira colônia de `m`: ganha administração, comércio e moeda, e trabalho forçado enquanto o mundo o tolera. Sem perguntar se pode (`canColonize`). */
export function colonizeFrontier(s: GameState, m: Country, f: Country) {
  const w = s.world, type = colonyTypeOf(w.provinces[f.capital]), e = f.econ;
  adjustDebt(m, EXPEDITION_COST);
  Object.assign(f, {
    archetype: 'colonia', metropole: m.id, colonyType: type, currency: 'METROPOLE', regime: type === 'povoamento' ? 'Dependente (Assembleia local)' : 'Dependente',
    cest: Math.max(f.cest, 0.2), kcad: Math.max(f.kcad, 0.12),
  } satisfies Partial<Country>);
  e.open = Math.max(e.open, 0.25);
  e.bFin = Math.max(e.bFin, 0.08);
  if (w.global.abolitionPressure < ABOLITION && (type === 'plantation' || type === 'extrativa')) setForced(f, type === 'plantation' ? 0.35 : 0.2);
  f.fiscal.spending.court = 1.5;
  Object.assign(f.policy.rates, DEFAULT_RATES.colonia, { army: 0.5 });
  collect(s, f); // a legibilidade nova destrava os tributos
  fitRates(s, f);
  f.policy.target = { ...f.policy.rates };
  f.col = initColony(f);
  settle(s, f);
  initSfc(s, f);
  rebaseGhost(w, m);
  w.global.borderVersion++; // a lista de quem comercia mudou
  logEvent(s, { t: s.tickIndex, c: m.id, other: f.id, kind: 'colonized', debt: EXPEDITION_COST });
}

/**
 * `t` vira protetorado de `m`: perde o governo e a diplomacia, e guarda povo, terra, contas externas e o próprio mercado de trabalho. As colônias dele
 * passam a `m`. O que tinha prazo é zerado, porque só soberanos têm os prazos revistos.
 */
export function subjugate(s: GameState, m: Country, t: Country) {
  const w = s.world;
  leaveDiplomacy(w, t.id);
  w.war.reparations = w.war.reparations.filter((x) => !(x.from === t.id && x.to === m.id) && !(x.from === m.id && x.to === t.id));
  for (const o of coloniesOf(w, t.id)) o.metropole = m.id;
  keepGap(s, t, () => {
    Object.assign(t, { pol: null, metropole: m.id, colonyType: null, regime: 'Protetorado', currency: 'METROPOLE', mil: { ...emptyMil(), doctrine: t.mil.doctrine, warDmg: t.mil.warDmg } } satisfies Partial<Country>);
    t.col = initColony(t);
    t.policy.pending = [];
    t.policy.rates.censorship = t.policy.rates.propaganda = 0;
    Object.assign(t.soc, { civilWarUntil: -1, civilWarSince: -1 });
    t.fiscal.bigBangUntil = -1;
    t.econ.closedPorts = false;
    leaveWay(s, t); // o protetorado governa pela metrópole, e não por um plano próprio
    t.lessons = null;
    rebaseGhost(w, t);
    settle(s, t);
  });
  rebaseGhost(w, m);
  w.global.borderVersion++;
  logEvent(s, { t: s.tickIndex, c: m.id, other: t.id, kind: 'protectorate' });
  if (t.id === s.playerId) s.quarters = []; // as causas de antes eram de um governo que acabou
}

/** Trégua depois de uma independência conquistada: a da paz (war.ts). O exemplo que ela dá às vizinhas e às irmãs, e o quanto o mundo passa a aceitar outras (design). */
const EXAMPLE = 0.45, NORM = 0.02;

/** Uma dependência vira Estado soberano: governo, ideias, arquétipo e moeda próprios. O que ela já era (povo, economia, contas externas) não muda. */
export function emancipate(s: GameState, c: Country, r: Rng, peaceful: boolean) {
  const w = s.world, t = s.tickIndex, old = w.countries[c.metropole], settler = c.colonyType === 'povoamento', a = c.axes, topo = topology(s.seed, w);
  for (const o of w.countries)
    if (o.col && o !== c && (o.metropole === old.id || [...topo.conts[o.id]].some((k) => topo.conts[c.id].has(k)))) o.col.contagion = clip(o.col.contagion + EXAMPLE);
  keepGap(s, c, () => {
    c.metropole = -1;
    c.col = null;
    if (c.archetype === 'colonia') c.archetype = s.scenario === '1950' ? 'recente' : topo.coastal[c.id] && (settler || (c.colonyType === 'entreposto' && c.gdpPerCap >= 2200)) ? 'maritimo' : topo.provs[c.id] >= 14 ? 'continental' : 'agrario';
    if (!settler) c.colonyType = null; // a terra aberta e a atração de imigrantes ficam com quem era de povoamento
    c.currency = w.global.conference >= 0 ? (w.global.bretton >= 0 ? 'BW' : 'FIAT') : c.archetype === 'maritimo' ? 'BIM' : 'MET'; // depois da conferência ninguém cunha prata
    c.mil = { ...emptyMil(), doctrine: c.mil.doctrine, mob: c.mil.mob, ww: c.mil.ww, warDmg: c.mil.warDmg };
    // Quem já tinha assembleia nasce república censitária; as outras, um caudilho ou uma casa real
    if (settler) Object.assign(a, { her: 0, pol: Math.max(a.pol, 0.35), lib: Math.max(a.lib, 0.45), leg: Math.max(a.leg, 0.5), pers: Math.min(a.pers, 0.35) });
    else Object.assign(a, { her: a.her > 0.5 || r.next() < 0.35 ? 0.75 : 0, pers: Math.max(a.pers, 0.45), pol: Math.max(a.pol, 0.1), lib: Math.max(a.lib, 0.15) });
    // Depois da conferência (design): a junta monetária vira banco central, e a metrópole democrática deixa a constituição dela, que muitos não seguram
    if (w.global.conference >= 0) {
      if (r.next() < 0.35) c.centralBank = true;
      if (peaceful && isDemocracy(old) && r.next() < 0.3) Object.assign(a, { her: 0, pol: Math.max(a.pol, 0.55), lib: Math.max(a.lib, 0.45), leg: Math.max(a.leg, 0.55), pers: Math.min(a.pers, 0.35) });
    }
    c.cest = Math.max(c.cest, 0.22);
    c.phiCred = Math.max(c.phiCred, 0.25);
    c.fiscal.lastDefault = -1;
    delete c.fiscal.rationUntil;
    c.regime = regimeLabel(c);
    fitRates(s, c);
    c.policy.rates.censorship = customCensorship(c);
    rebaseGhost(w, c);
    collect(s, c);
    c.debtPct = solventDebt(c); // o que o governo rebelde ficou devendo além disso ninguém honra
    initCountryPolitics(s, c, r, t, uprisingIdeology(c, settler || c.demo.literacy >= 0.35));
    c.policy.target = { ...c.policy.rates };
    settle(s, c);
  });
  rebaseGhost(w, old);
  const { global: g, dip } = w;
  g.borderVersion++;
  g.normDecolonization = clip(g.normDecolonization + NORM);
  for (const [x, y] of [[c.id, old.id], [old.id, c.id]]) addHostility(w, x, y, peaceful ? -0.2 : 0.3);
  if (peaceful && !old.econ.closedPorts && pactCount(w, old.id, 'fta') < 4) dip.pacts.push({ a: Math.min(c.id, old.id), b: Math.max(c.id, old.id), kind: 'fta', since: t });
  logEvent(s, { t, c: c.id, other: old.id, kind: 'independence', ok: peaceful });
  if (c.id === s.playerId) s.quarters = []; // o país ganhou governo, Ψ e grupos agora
}

/** A colônia muda de metrópole pela paz. Trocar de senhor não acalma ninguém. */
export function cedeColony(w: World, from: Country, to: Country, c: Country) {
  c.metropole = to.id;
  c.col!.indep = clip(c.col!.indep + 0.12);
  rebaseGhost(w, from);
  rebaseGhost(w, to);
  w.global.borderVersion++;
}

/** O jogador passa a governar `id`. O que era do país antigo (histórico, crise aberta) fica com ele, e a IA responde pela crise. */
function takeOver(s: GameState, id: number) {
  const old = s.world.countries[s.playerId];
  s.playerId = id;
  Object.assign(s.legacy, { slaves: false, demSince: -1, storm: -1, comSince: -1 }); // os marcos ficam; a contagem recomeça no país novo
  s.handover = null;
  s.quarters = [];
  s.history = [];
  if (crisisOf(old)) dropCrisis(s, old, localRng(s, old));
}

/** Escolha do jogador depois de perder o país. Só vale nessa hora: fora dela seria um jeito de trocar de lado quando convém. */
export function chooseCountry(s: GameState, id: number): boolean {
  const c = s.world.countries[id];
  if (!s.handover || !c || !playable(c)) return false;
  takeOver(s, id);
  return true;
}
