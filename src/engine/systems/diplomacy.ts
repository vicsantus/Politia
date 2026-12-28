// Diplomacia (doc 4 §3 a §5): poder, ameaça, pactos, rivalidades, sanções e operações secretas.
// Equações e design: docs/pesquisa/equacoes/geopolitica-doc4.md.
import { gdp } from '../economy/organic.ts';
import { logEvent } from '../events.ts';
import type { Rng } from '../rng.ts';
import type { Country, DiplomacyState, GameState, Pact, PactKind, Sanction, World } from '../types.ts';
import { isDemocracy, sovereign, type Unlock } from '../unlock.ts';
import { enemies, topology } from './geo.ts';
import { GROUPS, shock } from './groups.ts';
import { affinity } from './ideology.ts';
import { psiShock } from './psi.ts';
import { ruling } from './skills.ts';
import { adjustDebt, inCivilWar, invaded, startCivilWar } from './state.ts';
import { gravity, propaganda, type DipCtx, type Gravity } from './trade.ts';
import { weaponize } from './hegemony.ts';

const clip = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
const dirKey = (from: number, to: number) => `${from}>${to}`;

export const emptyDip = (): DiplomacyState => ({ pacts: [], sanctions: [], rivals: [], hostility: {}, diaspora: {}, covertCd: {} });

const between = (a: number, b: number) => (p: { a: number; b: number }) => p.a === Math.min(a, b) && p.b === Math.max(a, b);
// A IA faz esta pergunta sobre cada par de países, todo ano. O índice vale enquanto a lista for a mesma: quem mexe nela só acrescenta ou a troca por outra
const pactIndex = new WeakMap<Pact[], { size: number; map: Map<number, Pact> }>();
const pactKey = (lo: number, hi: number, kind: PactKind) => 2 * (4096 * lo + hi) + +(kind === 'fta');
export function pactOf(w: World, a: number, b: number, kind: PactKind): Pact | undefined {
  const { pacts } = w.dip;
  let found = pactIndex.get(pacts);
  if (found?.size !== pacts.length) pactIndex.set(pacts, (found = { size: pacts.length, map: new Map(pacts.map((p) => [pactKey(p.a, p.b, p.kind), p])) }));
  return found.map.get(pactKey(Math.min(a, b), Math.max(a, b), kind));
}
export function isRival(w: World, a: number, b: number) {
  const lo = Math.min(a, b), hi = Math.max(a, b);
  for (const p of w.dip.rivals) if (p[0] === lo && p[1] === hi) return true;
  return false;
}
export const sanctionOf = (w: World, from: number, to: number) => w.dip.sanctions.find((x) => x.from === from && x.to === to);
export const hostilityOf = (w: World, from: number, to: number) => w.dip.hostility[dirKey(from, to)] ?? 0;
export const pactCount = (w: World, id: number, kind: PactKind) => w.dip.pacts.filter((p) => p.kind === kind && (p.a === id || p.b === id)).length;
export const rivalCount = (w: World, id: number) => w.dip.rivals.filter((p) => p.includes(id)).length;

export function addHostility(w: World, from: number, to: number, delta: number) {
  const v = clip(hostilityOf(w, from, to) + delta, -1, 1);
  if (Math.abs(v) < 0.02) delete w.dip.hostility[dirKey(from, to)];
  else w.dip.hostility[dirKey(from, to)] = +v.toFixed(3);
}

/** Distância entre as famílias no poder, 0–0,35: quanto diferem as afinidades delas com cada grupo (A4.1). */
export function ideoDistance(a: Country, b: Country): number {
  const x = ruling(a), y = ruling(b);
  return x === y ? 0 : clip((sum(GROUPS.map((g) => Math.abs(affinity(x, g) - affinity(y, g)))) / 24) * 0.35, 0, 0.35);
}

/** CINC (doc 4 image13), por país: média das fatias mundiais de população, cidades, indústria, gasto militar, PIB e efetivo. Soma 1 entre os soberanos. */
export function cinc(w: World): Map<number, number> {
  const sov = w.countries.filter(sovereign);
  const parts = [(c: Country) => c.pop, (c: Country) => c.pop * c.demo.urban, (c: Country) => c.econ.yInd + 0.3 * c.econ.yMan, (c: Country) => c.policy.rates.army * gdp(c), gdp, (c: Country) => c.pop * Math.max(0.002 * c.policy.rates.army, c.mil.mob)].map((f) => {
    const v = sov.map(f), t = sum(v);
    return v.map((x) => (t > 0 ? x / t : 1 / sov.length));
  });
  return new Map(sov.map((c, i) => [c.id, sum(parts.map((p) => p[i])) / parts.length]));
}

/** Ameaça de `from` sentida por `to`, 0–1 (Walt, doc 4 image14): poder, proximidade, força ofensiva e intenção. */
export function threat(s: DipCtx, from: Country, to: Country, power = cinc(s.world)): number {
  const w = s.world, topo = topology(s.seed, w), L = from.pol!.leader;
  const might = clip(Math.log1p(power.get(from.id)! / Math.max(0.005, power.get(to.id)!)) / Math.log(8));
  const near = topo.adj[to.id].has(from.id) ? 1 : [...topo.conts[to.id]].some((k) => topo.conts[from.id].has(k)) ? 0.38 : 0.12;
  const offense = clip(0.25 * Math.max(0, from.era - to.era) + from.policy.rates.army / 12 + 0.35 * from.econ.theta);
  const ties = (isDemocracy(from) && isDemocracy(to) ? -0.25 : 0) + (pactOf(w, from.id, to.id, 'ally') ? -0.25 : 0) + (pactOf(w, from.id, to.id, 'fta') ? -0.1 : 0);
  const intent = clip(0.2 + ideoDistance(from, to) + 0.22 * from.axes.pers + 0.18 * L.tMil - 0.18 * L.tWest + 0.35 * hostilityOf(w, from.id, to.id) + (isRival(w, from.id, to.id) ? 0.18 : 0) + ties);
  return clip(0.28 * might + 0.32 * near + 0.18 * offense + 0.22 * intent);
}

export type DipAction = 'ally' | 'breakAlly' | 'fta' | 'breakFta' | 'rival' | 'endRival' | 'sanction' | 'liftSanction' | 'covert';
/** Quantas alianças um país sustenta, e com quantos rivais ele ainda abre outra rivalidade (design). Acordo de comércio não tem limite. */
const MAX_ALLIES = 3, MAX_RIVALS = 3;
/** Meses entre duas operações secretas contra o mesmo país. */
const COVERT_EVERY = 36;
/** Aliança entre afins rompida antes disto custa credibilidade. */
const YOUNG = 120;
/** Distância ideológica a partir da qual romper uma aliança é esperado. */
export const RUPTURE = 0.22;

export const unlock = (falta: (string | false)[]): Unlock => {
  const f = falta.filter((x) => x !== false);
  return { ok: f.length === 0, falta: f };
};

/** Regra do jogo para uma ação de um soberano sobre outro. A mesma para o motor, a IA e a tela. */
export function canDip(s: DipCtx, from: Country, to: Country, action: DipAction, reason: Sanction['reason'] = 'rival'): Unlock {
  const w = s.world, a = from.id, b = to.id;
  if (a === b || !from.pol || !to.pol) return { ok: false, falta: ['dois países soberanos'] };
  const rival = isRival(w, a, b), ally = !!pactOf(w, a, b, 'ally'), hostile = hostilityOf(w, a, b);
  switch (action) {
    case 'ally':
    case 'fta': {
      const bar = [
        !!pactOf(w, a, b, action) && 'pacto ainda não assinado',
        enemies(w, a, b) && 'nenhuma guerra entre os dois',
        !!(sanctionOf(w, a, b) ?? sanctionOf(w, b, a)) && 'nenhuma sanção entre os dois',
      ];
      if (action === 'fta') return unlock([...bar, (from.econ.closedPorts || to.econ.closedPorts) && 'portos abertos nos dois países']);
      return unlock([
        ...bar,
        rival && 'nenhuma rivalidade entre os dois',
        pactCount(w, a, 'ally') >= MAX_ALLIES && `menos de ${MAX_ALLIES} pactos deste tipo`,
        pactCount(w, b, 'ally') >= MAX_ALLIES && `menos de ${MAX_ALLIES} pactos deste tipo no outro país`,
      ]);
    }
    case 'breakAlly':
      return unlock([!ally && 'aliança em vigor']);
    case 'breakFta':
      return unlock([!pactOf(w, a, b, 'fta') && 'acordo de comércio em vigor']);
    case 'rival':
      return unlock([rival && 'ainda não é rival', ally && 'nenhuma aliança entre os dois', rivalCount(w, a) >= MAX_RIVALS && `menos de ${MAX_RIVALS} rivais`]);
    case 'endRival':
      return unlock([!rival && 'rivalidade em vigor']);
    case 'sanction':
      return unlock([
        !!sanctionOf(w, a, b) && 'ainda sem sanção',
        from.econ.closedPorts && 'portos abertos',
        reason !== 'tariff' && ally && 'nenhuma aliança entre os dois', // a retaliação a tarifa vale até entre aliados
        reason !== 'tariff' && !rival && hostile < 0.2 && ideoDistance(from, to) < 0.2 && 'rivalidade, hostilidade ≥ 0,20 ou ideologia oposta',
      ]);
    case 'liftSanction':
      return unlock([!sanctionOf(w, a, b) && 'sanção em vigor']);
    case 'covert':
      return unlock([
        from.cest < 0.3 && 'capacidade estatal ≥ 0,30',
        ally && 'nenhuma aliança entre os dois',
        !rival && hostile < 0.25 && 'rivalidade ou hostilidade ≥ 0,25',
        (w.dip.covertCd[dirKey(a, b)] ?? 0) > s.tickIndex && '3 anos desde a última operação',
      ]);
  }
}

/** O inimigo comum que justifica uma aliança: o que mais ameaça `to` entre os que também ameaçam `from`. */
export function commonThreat(s: DipCtx, to: Country, from: Country, power = cinc(s.world)): { foe: Country; t: number } | null {
  let best: { foe: Country; t: number } | null = null;
  for (const foe of s.world.countries) {
    if (!foe.pol || foe === to || foe === from) continue;
    const t = threat(s, foe, to, power);
    if (t >= 0.55 && t > (best?.t ?? 0) && threat(s, foe, from, power) >= 0.45) best = { foe, t };
  }
  return best;
}

/** O que um acordo soma ao comércio no 1º ano (Baier e Bergstrand, doc 4), e o ganho mínimo para valer a pena assinar, como fração do PIB (design). */
const FIRST_YEAR = 0.43, WORTH = 0.0012;
/** O que `x` ganha no 1º ano de um acordo de comércio com `y`, como fração do próprio PIB. */
export const ftaGain = ({ dep, idx }: Gravity, x: Country, y: Country) => FIRST_YEAR * dep[idx[x.id]][idx[y.id]];
/** O ganho que `x` exige. Ideologia não entra: mercantilismo, rivalidade e hostilidade encarecem, e nenhum deles proíbe. */
export const ftaNeed = (w: World, x: Country, y: Country) => WORTH * (1 + 8 * x.econ.merc ** 2 + 1.2 * +isRival(w, x.id, y.id) + 2 * Math.max(0, hostilityOf(w, x.id, y.id)));
const pctOf = (v: number) => `${(100 * v).toFixed(2).replace('.', ',')}%`;

/** O que `to` exige para assinar com `from`. Quem propõe já decidiu por si. */
export function accepts(s: DipCtx, to: Country, from: Country, kind: PactKind, power?: Map<number, number>, g?: Gravity): Unlock {
  if (kind === 'ally')
    return unlock([ideoDistance(to, from) > 0.15 && 'governos de ideologia próxima', hostilityOf(s.world, to.id, from.id) >= 0.25 && 'hostilidade abaixo de 0,25', !commonThreat(s, to, from, power) && 'uma ameaça comum aos dois']);
  const gain = ftaGain(g ?? gravity(s), to, from), need = ftaNeed(s.world, to, from);
  return unlock([gain < need && `ganho comercial de ${pctOf(need)} do PIB dele (hoje ${pctOf(gain)})`]);
}

/** Assinar (1) ou romper (−1) um acordo de comércio: um desfaz o outro. Com um rival é só negócio, e a relação não muda. */
function tradeMood(w: World, a: Country, b: Country, way: 1 | -1) {
  for (const c of [a, b]) shock(c, { GC: 0.02 * way, EA: -0.02 * way });
  if (isRival(w, a.id, b.id)) return;
  addHostility(w, a.id, b.id, -0.05 * way);
  addHostility(w, b.id, a.id, -0.05 * way);
}

const feed = (s: GameState, a: number, b: number) => a === s.playerId || b === s.playerId;

/** `a` encerra o pacto. `broken`: deixou o aliado sozinho numa guerra. */
export function endPact(s: GameState, a: Country, b: Country, kind: PactKind, broken = false) {
  const w = s.world, p = pactOf(w, a.id, b.id, kind);
  if (!p) return;
  w.dip.pacts = w.dip.pacts.filter((x) => x !== p);
  if (kind === 'ally') {
    const betrayal = broken || (s.tickIndex - p.since < YOUNG && ideoDistance(a, b) < RUPTURE);
    addHostility(w, b.id, a.id, betrayal ? 0.35 : 0.12);
    if (betrayal) a.phiCred = clip(a.phiCred - 0.03);
  } else tradeMood(w, a, b, -1);
  logEvent(s, { t: s.tickIndex, c: a.id, other: b.id, kind: 'pact', pact: kind, ended: true }, feed(s, a.id, b.id));
}

/** Os dois assinam, sem perguntar se podem. */
export function signPact(s: GameState, a: Country, b: Country, kind: PactKind) {
  const w = s.world, t = s.tickIndex;
  w.dip.pacts.push({ a: Math.min(a.id, b.id), b: Math.max(a.id, b.id), kind, since: t });
  if (kind === 'fta') tradeMood(w, a, b, 1);
  else addHostility(w, a.id, b.id, -0.15), addHostility(w, b.id, a.id, -0.15);
  logEvent(s, { t, c: a.id, other: b.id, kind: 'pact', pact: kind }, feed(s, a.id, b.id));
}

/**
 * Executa uma ação diplomática se a regra permite e, nos pactos, se o outro lado aceita. O jogador nunca assina sem pedir: proposta feita a ele
 * é recusada. `r` só é usado na operação secreta. Devolve false se nada aconteceu.
 */
export function doDip(s: GameState, fromId: number, toId: number, action: DipAction, r: Rng | null, reason: Sanction['reason'] = 'rival'): boolean {
  const w = s.world, a = w.countries[fromId], b = w.countries[toId];
  if (!a || !b || !canDip(s, a, b, action, reason).ok) return false;
  const t = s.tickIndex, log = (kind: 'rival' | 'sanction', ended = false) => logEvent(s, { t, c: fromId, other: toId, kind, ...(ended && { ended }) }, feed(s, fromId, toId));
  switch (action) {
    case 'ally':
    case 'fta':
      if (toId === s.playerId || !accepts(s, b, a, action).ok) return false;
      signPact(s, a, b, action);
      return true;
    case 'breakAlly':
    case 'breakFta':
      endPact(s, a, b, action === 'breakAlly' ? 'ally' : 'fta');
      return true;
    case 'rival':
      w.dip.rivals.push([Math.min(fromId, toId), Math.max(fromId, toId)]);
      addHostility(w, fromId, toId, 0.25);
      addHostility(w, toId, fromId, 0.25);
      log('rival');
      return true;
    case 'endRival':
      w.dip.rivals = w.dip.rivals.filter(([x, y]) => !between(fromId, toId)({ a: x, b: y }));
      log('rival', true);
      return true;
    case 'sanction':
      endPact(s, a, b, 'fta');
      w.dip.sanctions.push({ from: fromId, to: toId, since: t, reason });
      addHostility(w, toId, fromId, 0.25);
      weaponize(w, fromId, 0.08);
      log('sanction');
      return true;
    case 'liftSanction':
      w.dip.sanctions = w.dip.sanctions.filter((x) => x.from !== fromId || x.to !== toId);
      log('sanction', true);
      return true;
    case 'covert':
      return !!r && covert(s, a, b, r);
  }
}

/** Operação secreta (O'Rourke, doc 4 §4): 39% de sucesso e 70% de exposição, sorteados à parte. */
function covert(s: GameState, a: Country, b: Country, r: Rng): boolean {
  const w = s.world, debt = 0.5, ok = r.next() < 0.39, exposed = r.next() < 0.7;
  w.dip.covertCd[dirKey(a.id, b.id)] = s.tickIndex + COVERT_EVERY;
  adjustDebt(a, debt);
  if (ok) {
    psiShock(b, 0.1);
    shock(b, Object.fromEntries(b.pol!.coalition.map((g) => [g, -0.08])));
  }
  if (exposed) {
    addHostility(w, b.id, a.id, 0.5);
    weaponize(w, a.id, 0.08);
    for (const p of w.dip.pacts) {
      const friend = p.a === b.id ? p.b : p.a;
      if (p.kind === 'ally' && (p.a === b.id || p.b === b.id) && friend !== a.id) addHostility(w, friend, a.id, 0.2);
    }
    // Os 40% de guerra civil em 10 anos do doc são de Estados já frágeis
    if (!inCivilWar(b) && b.soc.minority >= 0.15 && b.soc.cc < 0.4 && b.pol!.psi.v > 0.6 && r.next() < 0.15) startCivilWar(b, s.tickIndex, 24);
  }
  // O alvo só fica sabendo do que veio a público
  logEvent(s, { t: s.tickIndex, c: a.id, other: b.id, kind: 'covert', ok, exposed, debt }, a.id === s.playerId || (exposed && b.id === s.playerId));
  return true;
}

/** Fechar os portos encerra os acordos de comércio e a propaganda. */
export function onClosePorts(s: GameState, c: Country) {
  c.policy.rates.propaganda = 0;
  for (const p of s.world.dip.pacts) if (p.kind === 'fta' && (p.a === c.id || p.b === c.id)) endPact(s, c, s.world.countries[p.a === c.id ? p.b : p.a], 'fta');
}

/** Tarifa que o parceiro lê como agressão, e não como ajuste do Tesouro. */
export const tariffSurge = (c: Country) => {
  const { customs } = c.policy.rates;
  return (customs >= 26 && customs - c.policy.target.customs >= 10) || (customs >= 32 && c.econ.merc >= 0.7);
};

/** Parceiro a partir do qual uma tarifa vira guerra comercial, como fração do PIB. */
const TRADE_WAR = 0.05;
export interface TradeWar { other: number; dep: number; own: boolean } // own: a tarifa que abriu a disputa é do próprio país

/**
 * Janeiro: a disputa comercial mais cara de cada soberano, jogador incluído. Ou um parceiro subiu a tarifa, ou um parceiro sancionou o país por
 * causa da tarifa dele.
 */
export function tradeWars(s: DipCtx, { dep, idx }: Gravity): Map<number, TradeWar> {
  const w = s.world, sov = w.countries.filter(sovereign), out = new Map<number, TradeWar>();
  for (const c of sov)
    for (const o of sov) {
      const d = c === o ? 0 : dep[idx[c.id]][idx[o.id]];
      if (d < TRADE_WAR || d <= (out.get(c.id)?.dep ?? 0)) continue;
      const own = tariffSurge(c) && sanctionOf(w, o.id, c.id)?.reason === 'tariff';
      if (own || (tariffSurge(o) && !sanctionOf(w, c.id, o.id))) out.set(c.id, { other: o.id, dep: d, own });
    }
  return out;
}

/** Janeiro: a hostilidade esfria, a sanção longa corrói as instituições do alvo e a propaganda irrita as autocracias vizinhas. */
export function yearDiplomacy(s: GameState) {
  const w = s.world, { dip } = w, t = s.tickIndex, topo = topology(s.seed, w);
  for (const [k, v] of Object.entries(dip.hostility)) {
    if (Math.abs(v * 0.9) < 0.02) delete dip.hostility[k];
    else dip.hostility[k] = +(v * 0.9).toFixed(3);
  }
  for (const [k, until] of Object.entries(dip.covertCd)) if (until <= t) delete dip.covertCd[k];
  // Giro estatista (doc 4 §4): depois de 3 anos de sanção, o governo centraliza os mercados
  for (const id of new Set(dip.sanctions.filter((x) => t - x.since >= 36).map((x) => x.to))) {
    const f = w.countries[id].fiscal;
    f.iq = Math.max(0.05, f.iq - 0.008);
  }
  for (const c of w.countries) {
    if (!c.pol || !propaganda(c)) continue;
    for (const nb of topo.adj[c.id]) {
      const o = w.countries[nb];
      if (o.pol && !isDemocracy(o) && ideoDistance(c, o) >= 0.2) addHostility(w, nb, c.id, 0.03 * propaganda(c));
    }
  }
}

/** PTF de ofícios e fábricas perdida por ano com guerra do outro lado da fronteira: 0,7 p.p. por vizinho em guerra civil, 1,1 p.p. por vizinho invadido, até 2,2 p.p. (doc 4 §5; Federle: −10% do PIB em 5 anos). */
export const neighborWarDrag = (s: DipCtx, c: Country) =>
  -Math.min(0.022, sum([...topology(s.seed, s.world).adj[c.id]].map((nb) => (invaded(s.world, nb) ? 0.011 : inCivilWar(s.world.countries[nb]) ? 0.007 : 0))));
