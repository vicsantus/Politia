// Guerra macro entre Estados (doc 9 A5; doc 4 §1): poder de combate, desgaste, ocupação, alianças e paz.
// Equações e design: docs/pesquisa/equacoes/guerra-a5.md. A guerra não tem batalhas: por mês, cada lado soma poder, e o placar WS anda.
import { signals } from '../economy/adapter.ts';
import { offGold, setCurrency } from '../economy/money.ts';
import { gdp } from '../economy/organic.ts';
import { moneyless } from '../economy/planned.ts';
import { logEvent } from '../events.ts';
import { normal, type Rng } from '../rng.ts';
import type { Country, GameState, PeaceDemand, Reparation, Truce, War, WarFinance, WarKind, WarState, World } from '../types.ts';
import { coloniesOf, isDemocracy, type Unlock } from '../unlock.ts';
import { TAXES } from '../content/levers.ts';
import { ambitious, honorsAlliance, warCabinet } from './ai.ts';
import { armsBoost, escalate } from './blocs.ts';
import { cedeColony, emancipate, provincesOf, subjugate, transferProvinces } from './territory.ts';
import { grantDominion, onMetropoleShock, release, TRIBUTE_MAX } from './colonies.ts';
import { crisisOf, openCrisis } from './crises.ts';
import { addHostility, endPact, hostilityOf, ideoDistance, isRival, pactOf, sanctionOf, threat, unlock } from './diplomacy.ts';
import { enemies, neighborsOf, topology } from './geo.ts';
import { shock } from './groups.ts';
import { removeExternalLeader } from './leaders.ts';
import { afterWar } from './order.ts';
import { psiShock } from './psi.ts';
import { collect, effortCap, inCivilWar, inWar, mobCap, mobGoal, solventDebt, syncWarState, treasury, warEffort } from './state.ts';
import { naval, type DipCtx } from './trade.ts';

const clip = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));

export const emptyWar = (): WarState => ({ nextId: 1, active: [], truces: [], reparations: [] });

export type Side = 'attackers' | 'defenders';
export const otherSide = (side: Side): Side => (side === 'attackers' ? 'defenders' : 'attackers');
/** Placar visto por um lado. */
export const scoreOf = (war: War, side: Side) => (side === 'attackers' ? war.score : -war.score);
/** Lado em que um país luta. */
export const sideOf = (war: War, id: number): Side | null => (war.attackers.includes(id) ? 'attackers' : war.defenders.includes(id) ? 'defenders' : null);
export const warsOf = (w: World, id: number) => w.war.active.filter((x) => sideOf(x, id));
/** Quem está ganhando; no empate, quem se defende. */
export const ahead = (war: War): Side => (war.score > 0 ? 'attackers' : 'defenders');
export const truceOf = (w: World, a: number, b: number): Truce | undefined => w.war.truces.find((x) => x.a === Math.min(a, b) && x.b === Math.max(a, b));
const monthsOf = (s: DipCtx, war: War) => s.tickIndex - war.started;

// ── Poder de combate ──────────────────────────────────────────────

/** Projeção logística Λ(d) (doc 9 A5, image118): cai com a distância, e a marinha corta metade disso. */
export function projection(s: DipCtx, c: Country, foe: number): number {
  const topo = topology(s.seed, s.world);
  if (!topo.adj[c.id].has(foe) && !(topo.coastal[c.id] && topo.coastal[foe])) return 0.05;
  return 1 / (1 + 0.45 * topo.dist[c.id][foe] * (1 - 0.5 * naval(c, topo.coastal[c.id])));
}

/** Vantagem de quem luta em casa (doc 4 §1): montanha, rio, vastidão e, sem fronteira terrestre, o mar. */
export function terrain(s: DipCtx, home: Country, from: Country): number {
  const topo = topology(s.seed, s.world), k = home.id;
  const sea = topo.adj[k].has(from.id) ? 0 : naval(from, topo.coastal[from.id]) > 0.7 ? 0.3 : 0.45;
  return 1 + 0.45 * topo.rugged[k] + 0.2 * topo.river[k] + (topo.provs[k] >= 16 ? 0.25 : 0) + sea;
}

/** US$ por soldado-ano que igualam o peso do equipamento ao do efetivo (design: exército de 4% do PIB com 0,8% do povo, a US$ 2.000 por pessoa). */
const KIT = 10000;

/**
 * Poder de combate mensal, sem distância nem terreno (doc 9 A5, image112 e image125; a da levée está cortada e é design). Efetivo e gasto em
 * milhões de soldados e de soldados equipados. `full` estima o país mobilizado, para decidir uma guerra que ainda não começou.
 */
export function combatPower(c: Country, full = false): number {
  const { doctrine, ww } = c.mil, { theta, canals } = c.econ, army = c.policy.rates.army, tMil = c.pol?.leader.tMil ?? 0;
  const mob = full ? Math.max(c.mil.mob, mobGoal(c)) : c.mil.mob, effort = full ? (mobGoal(c) / mobCap(c)) * Math.max(0, effortCap(c) - army) : warEffort(c);
  const E = Math.max(0.02, c.pop * Math.max(mob, 0.002 * army)), G = (((army + effort) / 100) * gdp(c)) / KIT;
  const K = 0.5 + 3 * theta + 0.5 * canals, morale = 1 - 0.5 * ww;
  if (doctrine === 'PROF') return (0.7 + 0.4 * c.cest + 0.3 * tMil) * (1 + 1.2 * theta + 0.4 * c.uknow) * E ** 0.65 * G ** 0.35 * morale;
  if (doctrine === 'LEVEE') return (0.8 + 0.4 * c.cest + 0.25 * tMil + 0.25 * (c.pol?.ideo.share.nationalism ?? 0)) * (1 + 1.8 * theta + 0.5 * c.uknow) * E ** 0.52 * (Math.sqrt(K) * G) ** 0.48 * morale;
  // A guerra da era nuclear é de máquinas: menos gente, e a técnica pesa mais
  return (doctrine === 'NUC' ? 1.5 : 1) * (0.9 + 0.35 * c.cest + 0.2 * tMil) * (1 + 2.2 * theta + 0.6 * c.uknow + 0.35 * c.era + 0.25 * canals) * E ** 0.35 * (K * G) ** 0.65 * morale;
}

/** Revolta de uma colônia: ela ataca, e luta em casa. */
const isRevolt = (war: War) => war.kind === 'independence';
/** Parte do seu poder que a metrópole manda além-mar: o resto guarda a casa. Depois de um colapso, menos (design; com o poder inteiro, nenhuma colônia vencia antes de 1830). */
const EXPEDITION = 0.5, EXPEDITION_WEAK = 0.35;

/** Força da colônia em casa contra a expedição da metrópole, com as tropas de hoje. A milícia ainda vai crescer. */
export const revoltOdds = (s: DipCtx, c: Country, m: Country) =>
  (combatPower(c) * terrain(s, c, m)) / (sent(c) * combatPower(m) * projection(s, m, c.id));
const sent = (rebel: Country) => ((rebel.col?.shockUntil ?? -1) >= 0 ? EXPEDITION_WEAK : EXPEDITION);

/** Poder de cada lado no palco. Quem luta em casa não paga distância e soma o terreno; a frente passa para a casa do atacante quando ele perde. */
function sides(s: DipCtx, war: War): { att: number; def: number } {
  const cs = s.world.countries, attHome = isRevolt(war) || war.score < 0, home = (attHome ? war.attackers : war.defenders)[0], away = (attHome ? war.defenders : war.attackers)[0];
  const total = (ids: number[]) => ids.reduce((t, id) => t + combatPower(cs[id]) * armsBoost(s.world, id) * (id === home ? 1 : projection(s, cs[id], home)), 0);
  const bonus = terrain(s, cs[home], cs[away]), att = total(war.attackers), def = (isRevolt(war) ? sent(cs[home]) : 1) * total(war.defenders);
  return attHome ? { att: att * bonus, def } : { att, def: def * bonus };
}

/** Quanto o atacante supera o alvo, com os dois mobilizados e parte dos aliados do alvo ao lado dele. */
export function odds(s: DipCtx, from: Country, to: Country): number {
  const w = s.world, allies = w.countries.filter((o) => o.pol && o !== from && pactOf(w, o.id, to.id, 'ally') && !pactOf(w, o.id, from.id, 'ally'));
  const help = allies.reduce((t, o) => t + combatPower(o, true) * projection(s, o, to.id), 0);
  return (combatPower(from, true) * projection(s, from, to.id)) / ((combatPower(to, true) + 0.75 * help) * terrain(s, to, from));
}

// ── Começo ────────────────────────────────────────────────────────

/** Quem pode ter um império além do que nasceu com ele: um industrial, ou uma potência marítima de Estado forte (design). */
const imperial = (c: Country) => c.era >= 1 || (c.archetype === 'maritimo' && c.cest >= 0.45 && c.uknow >= 0.45);
/** Quem pode virar protetorado: reino sem indústria e sem voto. */
const backward = (c: Country) => c.era === 0 && c.econ.theta < 0.05 && (c.archetype === 'agrario' || c.archetype === 'continental') && !isDemocracy(c);

/** Regra do jogo para declarar guerra. A mesma para o motor, a IA e a tela. */
export function canWar(s: DipCtx, from: Country, to: Country, kind: 'conquest' | 'openPorts' | 'colonial', power?: Map<number, number>): Unlock {
  const w = s.world, a = from.id, b = to.id;
  if (a === b || !from.pol || !to.pol) return { ok: false, falta: ['dois países soberanos'] };
  const topo = topology(s.seed, w), together = w.war.active.some((x) => sideOf(x, a) && sideOf(x, a) === sideOf(x, b));
  const cause = () => isRival(w, a, b) || hostilityOf(w, a, b) >= 0.2 || !!(sanctionOf(w, a, b) ?? sanctionOf(w, b, a)) || threat(s, to, from, power) >= 0.55;
  return unlock([
    enemies(w, a, b) && 'nenhuma guerra entre os dois',
    together && 'exércitos que não lutam do mesmo lado',
    !!truceOf(w, a, b) && 'fim da trégua entre os dois',
    !!pactOf(w, a, b, 'ally') && 'nenhuma aliança entre os dois',
    !topo.adj[a].has(b) && !(topo.coastal[a] && topo.coastal[b]) && 'fronteira comum, ou litoral nos dois países',
    inCivilWar(from) && 'paz interna',
    w.war.active.some((x) => x.attackers[0] === a) && 'nenhuma outra guerra declarada por você',
    kind === 'openPorts' ? !to.econ.closedPorts && 'portos fechados no outro país' : kind === 'conquest' && !cause() && 'rivalidade, hostilidade ≥ 0,20, sanção ou ameaça ≥ 0,55',
    kind === 'colonial' && !imperial(from) && 'Era 1, ou Império Marítimo com capacidade estatal e conhecimento útil ≥ 0,45',
    kind === 'colonial' && !backward(to) && 'reino agrário ou continental sem indústria nem democracia',
    kind === 'colonial' && w.global.normDecolonization >= 0.5 && 'norma de descolonização abaixo de 0,50',
  ]);
}

/** Aliados dispostos a atacar junto (design): vizinhos do alvo ou com litoral, em paz, sem trégua nem aliança com ele, e com motivo próprio. O jogador nunca é arrastado. */
export function willing(s: DipCtx & { playerId: number }, from: Country, to: Country): Country[] {
  const w = s.world, topo = topology(s.seed, w);
  return w.countries.filter((o) => o.pol && o !== from && o !== to && o.id !== s.playerId && pactOf(w, o.id, from.id, 'ally') && !pactOf(w, o.id, to.id, 'ally') && !truceOf(w, o.id, to.id) && !inWar(o) && !inCivilWar(o) && o.mil.ww < 0.3
    && (topo.adj[o.id].has(to.id) || (topo.coastal[o.id] && topo.coastal[to.id])) && (isRival(w, o.id, to.id) || hostilityOf(w, o.id, to.id) >= 0.15 || threat(s, to, o) >= 0.5) && !(isDemocracy(o) && isDemocracy(to))).slice(0, 3);
}

/** Aliado que não atende ao chamado: o pacto acaba, com a pecha de traidor. */
export function refuseCall(s: GameState, war: War, id: number) {
  war.called = war.called.filter((x) => x !== id);
  endPact(s, s.world.countries[id], s.world.countries[war.defenders[0]], 'ally', true);
}

/** O aliado entra na defesa. */
export function joinWar(s: GameState, war: War, id: number) {
  const w = s.world, foe = war.attackers[0];
  war.called = war.called.filter((x) => x !== id);
  if (!w.countries[id].pol || sideOf(war, id)) return;
  war.defenders.push(id);
  for (const a of war.attackers) endPact(s, w.countries[id], w.countries[a], 'fta');
  addHostility(w, foe, id, 0.2);
  addHostility(w, id, foe, 0.2);
  syncWarState(w);
  logEvent(s, { t: s.tickIndex, c: id, other: foe, kind: 'war', warKind: war.kind, allied: true });
}

/** Aliados de quem foi atacado que podem ser chamados: quem tem pacto ou trégua com o agressor fica de fora sem culpa. */
const callable = (w: World, war: War) => {
  const foe = war.attackers[0], friend = war.defenders[0];
  return w.countries.filter((o) => o.pol && o.id !== foe && pactOf(w, o.id, friend, 'ally') && !pactOf(w, o.id, foe, 'ally') && !truceOf(w, o.id, foe) && !sideOf(war, o.id)).map((o) => o.id);
};

/** Começa a guerra, sem perguntar se pode (`canWar`). Os aliados do alvo são chamados: a IA responde já, e o jogador, por uma crise. A revolta de uma colônia é assunto interno e não chama ninguém. `league`: quem ataca junto numa coalizão. */
export function startWar(s: GameState, from: number, to: number, kind: WarKind, r: Rng, league: number[] = []): War {
  const w = s.world, a = w.countries[from], b = w.countries[to];
  const war: War = { id: w.war.nextId++, kind, started: s.tickIndex, attackers: [from, ...league], defenders: [to], score: 0, occupied: [], casualties: {}, theater: [to], called: [] };
  for (const id of war.attackers) endPact(s, w.countries[id], b, 'fta');
  if (isRevolt(war)) a.mil.conscription = true; // a milícia é o povo em armas
  addHostility(w, from, to, 0.3);
  addHostility(w, to, from, 0.4);
  w.war.active.push(war);
  syncWarState(w);
  logEvent(s, { t: s.tickIndex, c: from, other: to, kind: 'war', warKind: kind });
  war.called = isRevolt(war) ? [] : callable(w, war);
  answerCalls(s, war, r);
  for (const c of [a, b]) if (c.id !== s.playerId) warCabinet(s, c);
  return war;
}

/** Um rival da metrópole entra ao lado dos rebeldes. */
export function joinRevolt(s: GameState, war: War, id: number) {
  const w = s.world, foe = war.defenders[0];
  war.attackers.push(id);
  endPact(s, w.countries[id], w.countries[foe], 'fta');
  addHostility(w, foe, id, 0.3);
  syncWarState(w);
  logEvent(s, { t: s.tickIndex, c: id, other: foe, kind: 'war', warKind: war.kind, allied: true });
}

/** Quem não é o jogador responde na hora: na declaração, ou depois que o jogador deixou o país que devia a resposta. */
function answerCalls(s: GameState, war: War, r: Rng) {
  for (const id of [...war.called]) if (id !== s.playerId) (honorsAlliance(s, s.world.countries[id], war, r) ? joinWar : refuseCall)(s, war, id);
}

/** Como pagar a guerra. A emissão suspende o ouro. */
export function setFinance(c: Country, mode: WarFinance) {
  if (c.mil.finance === mode || moneyless(c)) return; // sem dinheiro, a guerra se paga em trabalho
  c.mil.finance = mode;
  if (mode !== 'fiat' || c.currency !== 'GOLD') return;
  setCurrency(c, offGold(c));
  c.phiCred = clip(c.phiCred - 0.1);
}

// ── Paz ───────────────────────────────────────────────────────────

/** A ordem vai para o save (gatilho de `peaceOffer`): demanda nova só no fim. O preço está em COST. */
export const DEMANDS: PeaceDemand[] = ['white', 'openPorts', 'moderate', 'changeRegime', 'harsh', 'annex', 'takeColony', 'subjugate', 'independence'];
export const COST: Record<PeaceDemand, number> = { white: 0, openPorts: 20, moderate: 30, changeRegime: 55, harsh: 65, annex: 75, takeColony: 40, subjugate: 50, independence: 35 };
const DEAREST = [...DEMANDS].sort((a, b) => COST[b] - COST[a]);
/** O que se pede para acabar uma revolta, por lado: compromisso, submissão da colônia ou independência. */
const REVOLT_TERMS: Record<Side, PeaceDemand[]> = { attackers: ['white', 'independence'], defenders: ['white', 'moderate'] };
/** Demandas que cabem nesta guerra. */
export const termsOf = (war: War, side: Side) => (isRevolt(war) ? REVOLT_TERMS[side] : DEMANDS.filter((d) => d !== 'independence' && (d !== 'subjugate' || (war.kind === 'colonial' && side === 'attackers'))));
/** Placar que obriga a aceitar tudo. */
const SURRENDER = 85;
/** Meses de trégua depois da paz, e a janela em que a derrota ameaça o governante. */
const TRUCE = 60, DEFEAT = 36;

/**
 * Povo que uma paz incorpora, em fração do povo do vencedor (design). Sem o teto, um industrial pequeno que tomava meio país agrário deixava de ser
 * industrial no mesmo mês. Governar povos maiores que o seu é papel das colônias (Fase 5c).
 */
const DIGEST = 0.25, DIGEST_ALL = 0.8;

/** Províncias que a paz tira, das já ocupadas para as vizinhas. Só a anexação leva a última, e com a norma de integridade territorial alta é uma só. */
export function cession(s: DipCtx, war: War, side: Side, demand: PeaceDemand): number[] {
  const w = s.world, loser = w.countries[war[otherSide(side)][0]], all = provincesOf(w, loser.id), n = all.length;
  if (demand === 'annex') return all;
  if ((demand !== 'harsh' && demand !== 'moderate') || isRevolt(war)) return [];
  const want = demand === 'harsh' ? Math.max(1, Math.floor(n / 2)) : clip(Math.ceil(0.15 * n), 1, 3), max = Math.min(w.global.normTerritorialIntegrity >= 0.75 ? 1 : n, n - 1, want);
  return conquest(s, war[side], loser, ahead(war) === side ? war.occupied : [], max, DIGEST * w.countries[war[side][0]].pop);
}

/**
 * Indenização total, em % do PIB de quem paga, e o prazo em anos. Âncoras do doc 9 A5: 2–22% de um PIB; a França pagou 22% em 2 anos depois de
 * 1871, com o melhor crédito da Europa. O teto (design) é o que o perdedor consegue levantar por ano com imposto e empréstimo.
 */
export function reparation(w: World, war: War, side: Side, demand: PeaceDemand): { pct: number; years: number } {
  const lead = clip(scoreOf(war, side) / 100), loser = w.countries[war[otherSide(side)][0]];
  const [pct, years] = isRevolt(war) ? [0, 0] : demand === 'moderate' ? [4 + 6 * lead, 3] : demand === 'changeRegime' ? [6, 3] : demand === 'harsh' ? [12 + 10 * lead, lead >= SURRENDER / 100 ? 2 : 4] : [0, 0];
  return { pct: Math.min(pct, years * treasury(loser) * (0.05 + 0.4 * loser.phiCred)), years };
}

/** A colônia que uma paz tira do perdedor: a mais próxima do vencedor. */
function prize(s: DipCtx, winner: Country, loser: Country): Country | undefined {
  const topo = topology(s.seed, s.world);
  if (!topo.coastal[winner.id]) return;
  return coloniesOf(s.world, loser.id).filter((o) => !inWar(o)).sort((x, y) => topo.dist[winner.id][x.id] - topo.dist[winner.id][y.id])[0];
}

/** O que falta para o outro lado aceitar a paz que `side` propõe. A mesma conta para a IA, o jogador e a tela. */
export function acceptsPeace(s: DipCtx, war: War, side: Side, demand: PeaceDemand): Unlock {
  const w = s.world, loser = w.countries[war[otherSide(side)][0]], n = provincesOf(w, loser.id).length, view = scoreOf(war, side), me = w.countries[war[side][0]];
  const weary = 35 * loser.mil.ww + (monthsOf(s, war) >= 48 ? 15 : 0), need = Math.max(-100, Math.ceil(COST[demand] - weary));
  return unlock([
    !termsOf(war, side).includes(demand) && 'outro tipo de guerra',
    view < SURRENDER && view + weary < COST[demand] && `placar de guerra ≥ ${Math.min(SURRENDER, need)}`,
    demand === 'openPorts' && !loser.econ.closedPorts && 'portos fechados no outro país',
    demand === 'annex' && w.global.normTerritorialIntegrity >= 0.75 && 'norma de integridade territorial abaixo de 0,75',
    demand === 'annex' && n > 4 && !(n <= 7 && view >= 92) && 'país com até 4 províncias, ou até 7 com placar ≥ 92',
    demand === 'annex' && loser.pop > DIGEST_ALL * me.pop && 'país com até 80% do povo do vencedor',
    demand === 'moderate' && !isRevolt(war) && n < 2 && 'país com 2 províncias ou mais',
    demand === 'harsh' && n < 2 && 'país com 2 províncias ou mais',
    demand === 'subjugate' && !backward(loser) && 'reino agrário ou continental sem indústria nem democracia', // a guerra dura anos, e ele pode ter se industrializado nela
    demand === 'takeColony' && !prize(s, me, loser) && 'colônia do outro país, e litoral no seu',
  ]);
}

/** A paz que a IA pede: a mais cara que o outro lado aceita, até a do governante dela. Nos portos basta abri-los, na guerra colonial, o protetorado, e o governante só cai se for de outra ideologia. */
export function bestDemand(s: DipCtx, war: War, side: Side): PeaceDemand | null {
  const w = s.world, me = w.countries[war[side][0]], foe = w.countries[war[otherSide(side)][0]], ok = (d: PeaceDemand) => acceptsPeace(s, war, side, d).ok;
  if (side === 'attackers' && war.kind === 'openPorts' && ok('openPorts')) return 'openPorts';
  if (ok('subjugate')) return 'subjugate';
  return DEAREST.find((d) => ok(d) && (d !== 'changeRegime' || ideoDistance(me, foe) >= 0.2) && (COST[d] < COST.harsh || ambitious(me))) ?? null;
}

/**
 * A próxima província que o vencedor toma do inimigo: a mais cercada pelas suas e pelas já ocupadas; sem fronteira, um porto; e a capital por
 * último.
 */
function nextProvince(s: DipCtx, winners: number[], loser: Country, taken: number[], room: number): number | null {
  const P = s.world.provinces, near = neighborsOf(s.seed), got = new Set(taken);
  let best: number | null = null, top = -1;
  P.forEach((p, i) => {
    if (p.owner !== loser.id || got.has(i) || p.pop > room) return;
    const front = near[i].filter((k) => got.has(k) || winners.includes(P[k].owner)).length;
    const value = i === loser.capital ? 0 : 1 + (front ? 10 + front : p.coastal ? 5 : 0);
    if (value > top) (top = value), (best = i);
  });
  return best;
}
/** Até `n` províncias, a começar pelas de `start`, com até `room` milhões de pessoas. */
function conquest(s: DipCtx, winners: number[], loser: Country, start: number[], n: number, room = Infinity): number[] {
  const P = s.world.provinces, out: number[] = [];
  const take = (i: number) => (out.push(i), (room -= P[i].pop));
  for (const i of start) if (out.length < n && P[i].pop <= room) take(i);
  for (let next: number | null; out.length < n && (next = nextProvince(s, winners, loser, out, room)) !== null; ) take(next);
  return out;
}

/** Povo em armas a partir do qual a guerra é de massas. */
const MASS = 0.02;

/** Assina a paz que `side` impõe, sem perguntar se o outro aceita (`acceptsPeace`). */
export function signPeace(s: GameState, war: War, side: Side, demand: PeaceDemand, r: Rng) {
  const w = s.world, t = s.tickIndex, winner = w.countries[war[side][0]], loser = w.countries[war[otherSide(side)][0]], view = scoreOf(war, side);
  const all = [...war.attackers, ...war.defenders].map((id) => w.countries[id]), losers = demand === 'white' ? [] : war[otherSide(side)].map((id) => w.countries[id]);
  const provs = cession(s, war, side, demand), { pct, years } = reparation(w, war, side, demand);
  // O imposto que a guerra ensinou a pagar não volta todo (Peacock e Wiseman), e a guerra que recruta o povo todo aproxima ricos e pobres (Scheve
  // e Stasavage). Valendo para qualquer guerra, a renda dos pobres subia a cada paz e enchia os bancos de crédito
  for (const { policy, soc, mil } of all) {
    for (const k of TAXES) policy.target[k] += 0.65 * Math.max(0, policy.rates[k] - policy.target[k]);
    if (mil.conscription && mil.mob >= MASS) soc.g0 -= 0.04; // o piso do Gini está em classes.ts
  }
  w.war.active = w.war.active.filter((x) => x !== war);
  for (const a of war.attackers) for (const b of war.defenders) {
    w.war.truces = w.war.truces.filter((x) => x !== truceOf(w, a, b));
    w.war.truces.push({ a: Math.min(a, b), b: Math.max(a, b), until: t + TRUCE });
  }
  syncWarState(w);
  afterWar(s, war);
  if (isRevolt(war)) return endRevolt(s, war, demand, r);
  if (provs.length) transferProvinces(s, loser.id, winner.id, provs);
  const colony = demand === 'takeColony' ? prize(s, winner, loser) : undefined;
  if (colony) cedeColony(w, loser, winner, colony);
  if (demand === 'subjugate') subjugate(s, winner, loser);
  // A liga que quebrou um império solta quem ele tinha subjugado, e a revolta de quem já lutava acaba junto
  if (war.kind === 'coalition' && side === 'attackers' && losers.length && loser.pol) for (const o of coloniesOf(w, loser.id).filter((o) => !o.colonyType).slice(0, 2)) release(s, o, r);
  if (loser.pol) {
    if (pct) {
      const due: Reparation = { from: loser.id, to: winner.id, annualUsd: ((pct / 100) * gdp(loser)) / years, until: t + 12 * years };
      w.war.reparations.push(due);
      // Acima de 8% do PIB por ano a conta vira revanchismo (doc 9 A5)
      if (pct / years > 8) psiShock(loser, 0.25), addHostility(w, loser.id, winner.id, 0.4);
    }
    if (demand === 'openPorts' || demand === 'harsh') loser.econ.closedPorts = false;
    if (demand === 'changeRegime' || (demand === 'harsh' && view >= 70 && !isDemocracy(loser))) removeExternalLeader(s, loser, winner, r);
  }
  for (const c of losers) if (c.pol) (c.mil.defeatUntil = t + DEFEAT), psiShock(c, 0.1), shock(c, { FA: -0.1 });
  if (losers.length) for (const id of war[side]) psiShock(w.countries[id], -0.08), shock(w.countries[id], { FA: 0.08 });
  // Na anexação total o feed já diz que o país acabou
  logEvent(s, { t, c: winner.id, other: loser.id, kind: 'peace', ...(provs.length && { provs: provs.length }), ...(pct && loser.alive && { rep: Math.round(pct) }), ...(colony && { colony: colony.id }) }, !!loser.pol);
}

/** Fim da revolta de uma colônia: livre, submetida ou num compromisso. Em todo caso a milícia vai para casa, e ninguém honra a dívida que não cabe no Tesouro. */
function endRevolt(s: GameState, war: War, demand: PeaceDemand, r: Rng) {
  const w = s.world, c = w.countries[war.attackers[0]], m = w.countries[war.defenders[0]], k = c.col!, t = s.tickIndex;
  c.mil.conscription = false;
  collect(s, c);
  c.debtPct = solventDebt(c);
  if (demand === 'independence') {
    if (w.global.conference >= 0) (c.econ.kMerc *= 0.8), (c.sfc.credit *= 0.8); // C2: sair pela guerra destrói um quinto do capital
    emancipate(s, c, r, false);
    m.mil.defeatUntil = t + DEFEAT;
    psiShock(m, 0.05), shock(m, { FA: -0.1 });
  } else if (demand === 'moderate') Object.assign(k, { indep: 0.25, agitate: 0, taxRate: Math.min(TRIBUTE_MAX, k.taxRate + 0.5) });
  else if (c.colonyType === 'povoamento' && !k.dominion) grantDominion(s, c);
  else k.indep = 0.35;
  if (demand !== 'independence') logEvent(s, { t, c: m.id, other: c.id, kind: 'peace' });
}

/** Põe na mesa do jogador a paz que `side` impõe. Ele não a vê com outro card aberto, nem nos 6 meses depois de recusar uma: aí a guerra continua. */
function offer(s: GameState, war: War, side: Side, demand: PeaceDemand, r: Rng) {
  const w = s.world, me = w.countries[s.playerId], win = war[side][0] === me.id;
  if (crisisOf(me) || ((me.pol ?? me.col!).cooldown.peaceOffer ?? -1) > s.tickIndex) return;
  openCrisis(s, me, 'peaceOffer', { war: war.id, other: war[win ? otherSide(side) : side][0], demand: DEMANDS.indexOf(demand), win: +win, revolt: +isRevolt(war), provs: cession(s, war, side, demand).length, rep: reparation(w, war, side, demand).pct }, r);
}

/** O país não aguenta mais: o líder aceita a melhor oferta do inimigo, e o aliado sai com trégua. Se o inimigo é o jogador, é ele quem decide. */
export function sueForPeace(s: GameState, c: Country, r: Rng) {
  const w = s.world;
  for (const war of warsOf(w, c.id)) {
    if (!w.war.active.includes(war) || !sideOf(war, c.id)) continue; // a paz anterior pode ter acabado com esta guerra, ou com a soberania dele
    const side = sideOf(war, c.id)!, foes = otherSide(side);
    if (war[side][0] === c.id) {
      const demand = scoreOf(war, side) >= 0 ? 'white' : bestDemand(s, war, foes) ?? 'white';
      if (war[foes][0] === s.playerId) offer(s, war, foes, demand, r);
      else signPeace(s, war, foes, demand, r);
      continue;
    }
    war[side] = war[side].filter((id) => id !== c.id);
    for (const id of war[foes]) w.war.truces.push({ a: Math.min(id, c.id), b: Math.max(id, c.id), until: s.tickIndex + TRUCE });
    logEvent(s, { t: s.tickIndex, c: war[foes][0], other: c.id, kind: 'peace' });
  }
  syncWarState(w);
}

// ── O mês de guerra ───────────────────────────────────────────────

/** Parte dos mobilizados que morre por mês, e a do capital destruída por ano no palco (doc 9 A5, por doutrina; design). */
const LOSSES = { PROF: 0.004, LEVEE: 0.007, TOTAL: 0.011, NUC: 0.008 }, RUIN = { PROF: 0.03, LEVEE: 0.05, TOTAL: 0.08, NUC: 0.06 };
/** Quanto o placar anda por mês com vantagem total, e a sorte das armas (design). */
const PACE = 4, LUCK = 1.2;

/** Mortos do mês, tirados dos 15 aos 44 anos do país e das províncias. */
function bury(w: World, c: Country, dead: number) {
  const was = c.pop, a = c.soc.ages;
  a[1] -= 0.55 * dead;
  a[2] -= 0.45 * dead;
  c.pop = a.reduce((x, y) => x + y, 0);
  for (const p of w.provinces) if (p.owner === c.id) p.pop *= c.pop / was;
}

/** Doutrina (doc 9 A5): só a nuclear volta atrás, com o desarmamento. */
function drill(c: Country) {
  const m = c.mil, nat = c.pol?.ideo.share.nationalism ?? 0;
  if (m.doctrine === 'PROF' && (m.conscription || nat >= 0.15 || (c.cest >= 0.35 && m.ws !== null && m.ws <= -25))) m.doctrine = 'LEVEE';
  else if (m.doctrine === 'LEVEE' && c.era >= 3 && c.econ.theta >= 0.3 && c.cest >= 0.55) m.doctrine = 'TOTAL';
  else if (m.doctrine === 'TOTAL' && m.nukes > 0) m.doctrine = 'NUC';
  else if (m.doctrine === 'NUC' && !m.nukes) m.doctrine = 'TOTAL';
}

/** Mensal, no começo da fase 5: tropas e cansaço de todos, desgaste e ocupação de cada guerra, chamados de aliados e paz. */
export function monthWars(s: GameState, r: Rng) {
  const w = s.world, t = s.tickIndex, cs = w.countries;
  w.war.truces = w.war.truces.filter((x) => x.until > t);
  w.war.reparations = w.war.reparations.filter((x) => x.until > t);
  const dead = new Map<number, number>();
  for (const war of w.war.active) {
    const { att, def } = sides(s, war), R = att / Math.max(1e-6, def), A = cs[war.attackers[0]], D = cs[war.defenders[0]];
    for (const [ids, mine, theirs] of [[war.attackers, att, def], [war.defenders, def, att]] as const)
      for (const id of ids) {
        const c = cs[id], n = c.mil.mob * c.pop * LOSSES[c.mil.doctrine] * clip(Math.sqrt(theirs / Math.max(1e-6, mine)), 0.5, 2.2);
        dead.set(id, (dead.get(id) ?? 0) + n);
        war.casualties[id] = (war.casualties[id] ?? 0) + n;
      }
    war.score = clip(war.score + PACE * Math.tanh(Math.log(Math.max(1e-6, R))) + 0.8 * (D.mil.ww - A.mil.ww) + LUCK * normal(r), -100, 100);
    // O palco segue a frente; parada na fronteira, os dois lados sofrem
    const border = topology(s.seed, w).adj[A.id].has(D.id);
    war.theater = isRevolt(war) ? [A.id] : war.score < -10 ? [A.id] : war.score > 10 || !border ? [D.id] : [A.id, D.id];
    // O mapa acompanha o placar: 50 pontos = metade das províncias do líder que perde
    const loser = war.score > 0 ? D : A, winners = war[ahead(war)], held = war.occupied.filter((i) => w.provinces[i].owner === loser.id);
    war.occupied = isRevolt(war) && loser === D ? [] : conquest(s, winners, loser, held, Math.floor((Math.abs(war.score) / 100) * provincesOf(w, loser.id).length));
    if (war.occupied.includes(loser.capital)) onMetropoleShock(s, loser);
  }
  for (const war of [...w.war.active]) escalate(s, war, r);
  for (const c of cs) if (c.pol || inWar(c)) monthForces(s, c, dead.get(c.id) ?? 0);
  syncWarState(w);
  for (const war of [...w.war.active]) if (w.war.active.includes(war)) negotiate(s, war, r);
  syncWarState(w);
}

/** Tropas, destruição e cansaço de um país no mês. */
function monthForces(s: GameState, c: Country, dead: number) {
  const m = c.mil, w = s.world, fighting = inWar(c), stage = w.war.active.filter((x) => x.theater.includes(c.id));
  drill(c);
  if (stage.length) {
    // Combate em casa: perto de 8% do produto por ano, metade disso com a frente parada na fronteira (Federle)
    m.warDmg = Math.min(0.32, m.warDmg + Math.max(...stage.map((x) => (x.theater.length === 1 ? 0.007 : 0.0035))));
    c.econ.kMerc *= 1 - RUIN[m.doctrine] / 12;
    if (c.econ.plan) c.econ.plan.k *= 1 - RUIN[m.doctrine] / 12;
  } else m.warDmg = m.warDmg < 0.001 ? 0 : m.warDmg * 0.99;
  if (!fighting) {
    m.mob = m.mob < 0.0005 ? 0 : m.mob * 0.88;
    m.ww = Math.max(0, m.ww - 0.025);
    return;
  }
  const shareDead = dead / c.pop, drop = clip((0.6 * warEffort(c)) / 100 + m.warDmg, 0, 0.5), months = Math.max(...warsOf(w, c.id).map((x) => monthsOf(s, x)));
  if (dead) bury(w, c, dead);
  m.mob += (mobGoal(c) - m.mob) / (m.conscription ? 6 : 10);
  // image118. O termo da duração está cortado na fonte (design); o imposto de guerra divide o sacrifício e cansa menos
  const tired = (0.012 * shareDead) / 0.002 + 0.015 * drop + 0.004 * (1 + 0.04 * months) + (m.finance === 'fiat' ? 0.008 : 0);
  m.ww = Math.min(1, m.ww + tired * (m.finance === 'tax' ? 0.82 : 1));
  if (m.ww >= 0.75) psiShock(c, 0.015);
  if (m.finance === 'fiat') (c.phiCred = Math.max(0, c.phiCred - 0.005)), shock(c, { SIN: -0.015 });
  if (s.tickIndex % 3) return;
  if (m.finance === 'tax') shock(c, { GC: -0.025 });
  if (c.id !== s.playerId) warCabinet(s, c);
}

function negotiate(s: GameState, war: War, r: Rng) {
  const w = s.world, side = ahead(war), view = Math.abs(war.score), top = w.countries[war[side][0]], low = w.countries[war[otherSide(side)][0]], months = monthsOf(s, war);
  const me = w.countries[s.playerId], mine = top === me || low === me;
  answerCalls(s, war, r);
  // O card do chamado espera o jogador resolver o que já tem aberto
  if (war.called.includes(s.playerId) && !crisisOf(me)) openCrisis(s, me, 'callToArms', { war: war.id, other: war.defenders[0], enemy: war.attackers[0] }, r);
  // Guerra também acaba quando acaba o dinheiro: com 30% da receita em juros, um dos dois governos procura a paz. A colônia em revolta passa disso em
  // meses, e segue lutando com os títulos que ninguém vai honrar
  const broke = months >= 12 && [top, low].some((c) => c.pol && signals(c).fiscalStress >= 30);
  const tired = broke || (months >= 18 && view >= 25 && low.mil.ww >= 0.5) || (months >= 24 && top.mil.ww >= 0.55 && low.mil.ww >= 0.55) || months >= 72;
  if (view < 75 && !tired) return;
  const demand = bestDemand(s, war, side) ?? 'white';
  // Sem terra livre não há o que negociar: a rendição do jogador também é ditada
  if (!mine || (low === me && view >= 100)) signPeace(s, war, side, demand, r);
  else offer(s, war, side, demand, r);
}
