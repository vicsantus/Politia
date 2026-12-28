// Blocos, armas nucleares, guerras por procuração, ajuda e FMI (doc 9 A5 e C1). Nada aqui tem data nem lista de países: um mundo pode nunca ter
// Guerra Fria. Equações e design: docs/pesquisa/equacoes/blocos-6c.md.
import { signals } from '../economy/adapter.ts';
import { applyTfp, gdp } from '../economy/organic.ts';
import { reserveGoal } from '../economy/sfc.ts';
import { moneyless } from '../economy/planned.ts';
import { logEvent } from '../events.ts';
import { normal, type Rng } from '../rng.ts';
import type { BlocSide, BlocState, Country, GameState, War, World } from '../types.ts';
import { available, isDemocracy, sovereign, type Unlock } from '../unlock.ts';
import { crisisOf, openCrisis } from './crises.ts';
import { addHostility, cinc, hostilityOf, ideoDistance, pactOf, threat, unlock } from './diplomacy.ts';
import { enemies } from './geo.ts';
import { shock } from './groups.ts';
import { psiShock } from './psi.ts';
import { adjustDebt, collect, inAnyWar, inCivilWar, inWar, rationed, startCivilWar } from './state.ts';
import type { DipCtx } from './trade.ts';
import { sideOf, signPeace, warsOf } from './war.ts';

const clip = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));

export const emptyBloc = (): BlocState => ({ lead: [-1, -1], since: -1, ended: -1, tension: 0, side: {}, arms: [], slump: [0, 0], last: [0, 0] });
/** Há dois blocos no mundo. Um líder que perdeu a soberania no meio do ano já não conta; janeiro encerra a disputa. */
export const cold = (w: World) => w.bloc.lead.every((id) => !!w.countries[id]?.pol);
/** Bloco de um país: 0 e 1 seguem os líderes, 2 é não alinhado, e undefined, neutro. */
export const blocOf = (w: World, id: number): BlocSide | undefined => (w.bloc.lead[0] === id ? 0 : w.bloc.lead[1] === id ? 1 : w.bloc.side[id]);
/** Líder do bloco de um país, se ele tem um e não é o próprio. */
export function patron(w: World, id: number): Country | undefined {
  const k = blocOf(w, id);
  return k === undefined || k === 2 || w.bloc.lead[k] === id ? undefined : w.countries[w.bloc.lead[k]];
}
const apart = (w: World, a: number, b: number) => { const x = blocOf(w, a), y = blocOf(w, b); return x !== undefined && y !== undefined && x < 2 && y < 2 && x !== y; };

// ── Armas nucleares ───────────────────────────────────────────────

/** Ogivas dos dois lados a partir das quais ninguém ataca (doc 9 A5), quanto sobra da vontade de guerra direta, e meses do programa. */
export const DETERRENT = 20, MAD = 0.03, PROGRAM = 60;
/** Donos que o mundo tolera (não proliferação; design), ogivas novas por ano dos líderes na Guerra Fria e dos demais, e os estoques de cada um. */
const CLUB = 9, BUILD = { lead: 14, other: 3 }, STOCK = { lead: 300, other: 45, peace: 80 };

/** Quanto resta da vontade de `c` de atacar `o`: dissuasão, os dois líderes frente a frente e o guarda-chuva do bloco. */
export function shield(w: World, c: Country, o: Country): number {
  const guard = patron(w, o.id), mad = c.mil.nukes >= DETERRENT && o.mil.nukes >= DETERRENT;
  return mad ? MAD : o.mil.nukes >= DETERRENT ? 0.1 : cold(w) && apart(w, c.id, o.id) && w.bloc.lead.includes(c.id) && w.bloc.lead.includes(o.id) ? 0.1 : guard && guard !== c && guard.mil.nukes >= DETERRENT ? 0.2 : 1;
}

/** Mensal: programas que terminam. Janeiro: quem começa um, e o tamanho dos arsenais. */
export function monthNukes(s: GameState, r: Rng) {
  const w = s.world, t = s.tickIndex;
  for (const { id, mil } of w.countries) {
    if (mil.nukeProg < 0 || --mil.nukeProg >= 0) continue;
    mil.nukes = 3;
    w.bloc.tension = clip(w.bloc.tension + 0.08);
    logEvent(s, { t, c: id, kind: 'nuke' });
    for (const o of w.countries) if (o.pol && o.id !== id && !pactOf(w, id, o.id, 'ally') && (o.mil.nukes > 0 || apart(w, id, o.id))) addHostility(w, o.id, id, 0.15);
  }
  if (s.month !== 1 || w.global.front < 4) return;
  const owners = w.countries.filter((c) => c.mil.nukes > 0 || c.mil.nukeProg >= 0), power = cinc(w), top = Math.max(...power.values());
  for (const c of w.countries) {
    const m = c.mil, lead = w.bloc.lead.includes(c.id);
    if (m.nukes > 0) m.nukes = lead && cold(w) ? Math.min(STOCK.lead, m.nukes + BUILD.lead) : m.nukes > STOCK.peace ? Math.round(m.nukes * 0.95) : Math.min(Math.max(m.nukes, STOCK.other), m.nukes + BUILD.other);
    if (c.id === s.playerId || !c.pol || !available(s, c, 'nuclearProgram').ok || owners.length >= CLUB || rationed(s, c)) continue;
    const scared = w.countries.some((o) => o.mil.nukes > 0 && (hostilityOf(w, c.id, o.id) >= 0.25 || apart(w, c.id, o.id)) && o !== c), rank = power.get(c.id)! / top;
    if (r.next() < (lead ? 0.5 : rank < 0.25 ? 0 : scared ? 0.05 : rank > 0.7 ? 0.04 : 0.004)) m.nukeProg = PROGRAM, owners.push(c);
  }
}

/** O que `n` ogivas fazem a um país: até 18% do povo e metade do capital (design). */
function devastate(w: World, c: Country, n: number) {
  const hit = clip(n / 60), left = 1 - 0.18 * hit;
  c.pop *= left;
  c.soc.ages = c.soc.ages.map((x) => x * left) as typeof c.soc.ages;
  for (const p of w.provinces) if (p.owner === c.id) p.pop *= left;
  c.econ.kMerc *= 1 - 0.5 * hit;
  c.econ.aInd *= 1 - 0.3 * hit;
  c.econ.aMan *= 1 - 0.2 * hit;
  c.mil.warDmg = Math.max(c.mil.warDmg, 0.32 * hit);
  c.mil.ww = 1;
  psiShock(c, 0.3 * hit);
}

export const canStrike = (w: World, c: Country, o: Country): Unlock =>
  unlock([!sovereign(c) || !o.pol ? 'dois países soberanos' : false, c.mil.nukes < 1 && 'ogivas prontas', !enemies(w, c.id, o.id) && 'guerra entre os dois']);
/** Ataque nuclear. Quem tem ogivas, ou um líder de bloco que as tenha, responde na mesma moeda. A guerra acaba, e o mundo não perdoa. */
export function strike(s: GameState, c: Country, o: Country, r: Rng) {
  const w = s.world, t = s.tickIndex, guard = patron(w, o.id), back = o.mil.nukes > 0 ? o : guard && guard !== c && guard.mil.nukes >= DETERRENT ? guard : undefined;
  devastate(w, o, Math.min(60, c.mil.nukes));
  if (back) devastate(w, c, Math.min(60, back.mil.nukes));
  for (const x of back ? [c, back] : [c]) x.mil.nukes = Math.max(0, x.mil.nukes - 60);
  w.bloc.tension = 1;
  for (const x of w.countries) if (x.pol && x !== c) addHostility(w, x.id, c.id, x === o ? 1 : 0.6);
  shock(c, { IE: -0.4, IR: -0.3, SIN: -0.15 });
  logEvent(s, { t, c: c.id, other: o.id, kind: 'strike', ok: !!back });
  const war = w.war.active.find((x) => sideOf(x, c.id) && sideOf(x, o.id));
  if (war) signPeace(s, war, sideOf(war, c.id)!, 'white', r);
}
/** Mensal: o governo com ogivas que está perdendo tudo pode usá-las. O jogador só ataca quando manda. */
export function escalate(s: GameState, war: War, r: Rng) {
  if (!s.world.countries.some((c) => c.mil.nukes > 0)) return;
  const w = s.world, low = w.countries[war.score > 0 ? war.defenders[0] : war.attackers[0]], high = w.countries[war.score > 0 ? war.attackers[0] : war.defenders[0]];
  if (Math.abs(war.score) < 60 || low.mil.nukes < 5 || low.id === s.playerId || !high.pol || !low.pol) return;
  if (r.next() < (high.mil.nukes >= DETERRENT ? 0.004 : 0.012)) strike(s, low, high, r);
}

// ── Guerra Fria ───────────────────────────────────────────────────

/** Fatia de poder e distância ideológica que fazem dois polos, e anos sem outra bipolaridade depois de uma (design; calibram 40 a 80% dos mundos). */
const POLE = { weight: 0.07, rift: 0.2 }, REST = 20;
/** Tensão que leva os dois líderes à beira do abismo (doc 9 C1), e a chance por ano. */
const BRINK = 0.62, P_BRINK = 0.35;
/** Anos seguidos de estagnação que derrubam um líder (C1), e a tensão abaixo da qual dois líderes de ideias parecidas encerram a disputa (design). */
const SLUMP = 5, THAW = 0.2;
/** Guerra civil por procuração: base por ano (design), sobre a conta do C1. Só em Estado fraco. */
const PROXY = 0.009;

/** O que separa dois sistemas (design): as famílias no poder, voto contra autocracia e mercado contra plano. */
export const rift = (a: Country, b: Country) => ideoDistance(a, b) + 0.1 * +(isDemocracy(a) !== isDemocracy(b)) + 0.12 * +(!a.econ.plan !== !b.econ.plan);

/** O quanto um país pende para cada líder: ideias, pacto, ajuda, medo do outro e mágoa. */
export function leaning(s: DipCtx, c: Country, power?: Map<number, number>): [number, number] {
  const w = s.world, [A, B] = w.bloc.lead.map((id) => w.countries[id]);
  const pull = (L: Country, foe: Country) => 0.55 * (1 - Math.min(1, rift(c, L) / 0.4)) + 0.25 * +!!pactOf(w, c.id, L.id, 'ally') + 0.2 * +w.war.reparations.some((x) => x.aid && x.from === L.id && x.to === c.id) + 0.35 * threat(s, foe, c, power) - 0.5 * hostilityOf(w, c.id, L.id);
  return [pull(A, B), pull(B, A)];
}

function join(s: GameState, id: number, k: BlocSide | undefined) {
  const b = s.world.bloc;
  if (b.side[id] === k) return;
  if (k === undefined) delete b.side[id];
  else b.side[id] = k;
  logEvent(s, { t: s.tickIndex, c: id, kind: 'align', ...(k !== undefined && k !== 2 ? { other: b.lead[k] } : { ended: k === undefined }) }, id === s.playerId);
}

/** Janeiro, depois da ordem mundial: polos, alinhamento, tensão, ajuda, guerras por procuração e o fim de um dos blocos. */
export function yearBlocs(s: GameState, r: Rng) {
  const w = s.world, b = w.bloc, g = w.global, t = s.tickIndex;
  for (const c of w.countries) if (c.pol && c.mon.program >= 0 && t >= c.mon.program) c.mon.program = -1;
  b.arms = b.arms.filter((x) => x.until > t && inWar(w.countries[x.to]) && w.countries[x.from].pol);
  if (g.conference < 0) return;
  const power = cinc(w);
  aidGrowth(w);
  armRebels(s, r, power);
  if (b.lead[0] < 0) {
    b.tension = Math.max(0, b.tension - 0.04);
    if (b.ended >= 0 && s.year - b.ended < REST) return;
    const [A, B] = w.countries.filter((c) => c.pol && c.era >= 4).sort((x, y) => power.get(y.id)! - power.get(x.id)!);
    if (!B || power.get(B.id)! < POLE.weight || pactOf(w, A.id, B.id, 'ally') || r.next() >= clip((rift(A, B) - POLE.rift) / 0.15) ** 2) return; // quanto mais opostos os sistemas, mais cedo
    Object.assign(b, { ...emptyBloc(), lead: [A.id, B.id], since: s.year, tension: Math.max(0.4, b.tension), arms: b.arms, last: [A.gdpPerCap, B.gdpPerCap] });
    addHostility(w, A.id, B.id, 0.3), addHostility(w, B.id, A.id, 0.3);
    logEvent(s, { t, c: A.id, other: B.id, kind: 'bloc' });
  }
  const [A, B] = b.lead.map((id) => w.countries[id]);
  if (decline(s, power)) return;

  for (const c of w.countries) {
    if (!c.pol || c === A || c === B) continue;
    if (c.id === s.playerId) { invite(s, c, power, r); continue; }
    if (r.next() >= (b.side[c.id] === undefined ? 0.3 : 0.08)) continue;
    const [x, y] = leaning(s, c, power), need = c.colonyType ? 0.22 : 0.1; // quem nasceu de um império desconfia dos dois (Bandung)
    join(s, c.id, Math.abs(x - y) >= need ? (x > y ? 0 : 1) : c.colonyType || r.next() < 0.3 ? 2 : undefined);
  }

  // Tensão: anda para o que os dois líderes fazem, com sustos
  const proxies = w.countries.filter((c) => c.pol && inCivilWar(c)).length, arms = (A.policy.rates.army + B.policy.rates.army) / 2, armed = A.mil.nukes > 0 && B.mil.nukes > 0;
  const goal = 0.1 + 0.6 * rift(A, B) + 0.04 * Math.min(4, proxies) + 0.03 * arms + 0.1 * +armed + 0.12 * +enemies(w, A.id, B.id);
  b.tension = clip(b.tension + 0.2 * (goal - b.tension) + 0.07 * normal(r));
  for (const [x, y] of [[A, B], [B, A]]) if (hostilityOf(w, x.id, y.id) < 0.3 * b.tension) addHostility(w, x.id, y.id, 0.06);
  if (b.tension >= BRINK && r.next() < P_BRINK) {
    const me = B.id === s.playerId ? B : A; // com o jogador num dos lados, a decisão é dele
    if (me.id !== s.playerId || !crisisOf(me)) openCrisis(s, me, 'brink', { other: me === A ? B.id : A.id, tension: b.tension, luck: r.next() }, r);
  }
  proxyWars(s, r);
  for (const L of [A, B]) if (L.id !== s.playerId && !inAnyWar(L) && signals(L).fiscalStress < 30) grantAid(s, L, r);
}

/** Um líder que para no tempo, encolhe ou muda de ideias perde o bloco. Devolve true se a Guerra Fria acabou. */
function decline(s: GameState, power: Map<number, number>): boolean {
  const w = s.world, b = w.bloc, L = b.lead.map((id) => w.countries[id]);
  L.forEach((c, k) => {
    b.slump[k] = c.gdpPerCap < 1.005 * b.last[k] ? b.slump[k] + 1 : 0;
    b.last[k] = c.gdpPerCap;
  });
  const weak = (k: number) => !L[k].pol || (power.get(L[k].id) ?? 0) < 0.6 * POLE.weight || b.slump[k] >= SLUMP || (b.slump[k] >= 3 && L[k].pol!.psi.v > 0.6);
  // Ideias próximas esfriam a rivalidade aos poucos: só acaba quando a tensão já cedeu
  const peace = L.every((c) => c.pol) && rift(L[0], L[1]) < 0.12 && b.tension < THAW, k = weak(0) ? 0 : weak(1) ? 1 : -1;
  if (k < 0 && !peace) return false;
  const loser = k >= 0 ? L[k] : undefined;
  logEvent(s, { t: s.tickIndex, c: b.lead[k === 0 ? 1 : 0], other: b.lead[k === 0 ? 0 : 1], kind: 'bloc', ended: true, ok: peace && k < 0 });
  if (loser?.pol) {
    psiShock(loser, 0.15);
    shock(loser, { GER: -0.15, FA: -0.1 });
  }
  // A queda de um bloco corre os satélites como a onda de 1848 correu a Europa
  if (k >= 0) for (const [id, side] of Object.entries(b.side)) if (side === k && w.countries[+id].pol) psiShock(w.countries[+id], 0.1);
  if (k >= 0) w.global.globalWaveRev = Math.max(w.global.globalWaveRev, 0.7);
  Object.assign(b, { ...emptyBloc(), ended: s.year, tension: 0.15, arms: b.arms });
  return true;
}

/** Convite ao jogador, que nunca é respondido pela IA. */
function invite(s: GameState, c: Country, power: Map<number, number>, r: Rng) {
  const b = s.world.bloc;
  if (b.side[c.id] !== undefined || crisisOf(c) || (c.pol!.cooldown.blocInvite ?? -1) > s.tickIndex || r.next() >= 0.35) return;
  const [x, y] = leaning(s, c, power), k = x >= y ? 0 : 1;
  openCrisis(s, c, 'blocInvite', { side: k, other: b.lead[k], foe: b.lead[1 - k] }, r);
}

/** C1: Estado fraco, dividido ou que acabou de mudar de lado vira palco dos dois. */
function proxyWars(s: GameState, r: Rng) {
  const w = s.world, b = w.bloc, [A, B] = b.lead.map((id) => w.countries[id]);
  for (const c of w.countries) {
    if (!c.pol || c === A || c === B || c.id === s.playerId || c.cest >= 0.5 || inAnyWar(c)) continue;
    const shift = s.tickIndex - c.pol.leader.since < 24 ? 0.8 : 0;
    if (r.next() >= PROXY * (b.tension / 0.45) * (1 + 1.4 * b.tension * c.soc.rq + shift)) continue;
    startCivilWar(c, s.tickIndex, 36 + Math.floor(36 * r.next()));
    for (const L of [A, B]) adjustDebt(L, Math.min(0.5, (3 * gdp(c)) / gdp(L)));
    b.tension = clip(b.tension + 0.05);
    logEvent(s, { t: s.tickIndex, c: c.id, other: A.id, kind: 'proxy' });
  }
}

// ── Armas, ajuda e FMI ────────────────────────────────────────────

/** Força a mais de quem recebe armas de fora, por fornecedor, até dois; e o custo por ano para quem manda, em p.p. do PIB. */
const ARMED = 0.4, ARMS_COST = 0.3, ARMS_YEARS = 3;
export const armsBoost = (w: World, id: number) => (w.bloc.arms.length ? 1 + ARMED * Math.min(2, w.bloc.arms.filter((x) => x.to === id).length) : 1);
export const canArm = (w: World, c: Country, o: Country): Unlock =>
  unlock([!c.pol && 'soberania', c === o && 'outro país', !inWar(o) && 'país em guerra', enemies(w, c.id, o.id) && 'nenhuma guerra com ele', c.era < 2 && 'Era 2 (vapor e ferrovias)', w.bloc.arms.some((x) => x.from === c.id && x.to === o.id) && 'ainda sem remessa sua']);
export function sendArms(s: GameState, c: Country, o: Country) {
  const w = s.world;
  w.bloc.arms.push({ from: c.id, to: o.id, until: s.tickIndex + 12 * ARMS_YEARS });
  adjustDebt(c, ARMS_YEARS * ARMS_COST);
  for (const x of warsOf(w, o.id)) for (const id of x[sideOf(x, o.id) === 'attackers' ? 'defenders' : 'attackers']) addHostility(w, id, c.id, 0.2);
  logEvent(s, { t: s.tickIndex, c: c.id, other: o.id, kind: 'arms' }, c.id === s.playerId || o.id === s.playerId);
}
/** A IA arma a colônia que se levanta contra o outro bloco, ou contra um rival, depois que a conferência condenou os impérios. */
function armRebels(s: GameState, r: Rng, power: Map<number, number>) {
  const w = s.world;
  for (const war of w.war.active) {
    if (war.kind !== 'independence') continue;
    const rebel = w.countries[war.attackers[0]], m = w.countries[war.defenders[0]];
    const giver = w.countries.filter((c) => c.pol && c.id !== s.playerId && c.era >= 3 && canArm(w, c, rebel).ok && signals(c).fiscalStress < 30 && (apart(w, c.id, m.id) || hostilityOf(w, c.id, m.id) >= 0.3)).sort((x, y) => power.get(y.id)! - power.get(x.id)!)[0];
    if (giver && r.next() < 0.35) sendArms(s, giver, rebel);
  }
}

/** Ajuda externa: % do PIB de quem recebe por ano, prazo e o teto do custo para quem dá (Plano Marshall: 1,1% do PIB dos EUA). */
export const AID = { rate: 2, years: 5, cap: 1.2 };
/** O que a ajuda padrão a `o` custa a `c`, em % do PIB por ano. */
export const aidCost = (c: Country, o: Country) => (AID.rate * gdp(o)) / gdp(c);
export const canAid = (w: World, c: Country, o: Country): Unlock =>
  unlock([!c.pol || !o.pol ? 'dois países soberanos' : false, c === o && 'outro país', c.era < 3 && 'Era 3 (aço e eletricidade)', w.war.reparations.some((x) => x.aid && x.to === o.id) && 'país sem outra ajuda em curso', enemies(w, c.id, o.id) && 'nenhuma guerra entre os dois', o.gdpPerCap >= 0.6 * c.gdpPerCap && 'renda abaixo de 60% da sua', aidCost(c, o) > AID.cap && `custo até ${AID.cap}% do seu PIB`]);
/** Passa pelas contas das indenizações: o que um paga, o outro recebe, e o mundo segue fechando em zero. */
export function sendAid(s: GameState, c: Country, o: Country) {
  const w = s.world;
  w.war.reparations.push({ from: c.id, to: o.id, annualUsd: (AID.rate / 100) * gdp(o), until: s.tickIndex + 12 * AID.years, aid: true });
  addHostility(w, o.id, c.id, -0.2);
  shock(o, { BUR: 0.05, GC: 0.05 });
  logEvent(s, { t: s.tickIndex, c: c.id, other: o.id, kind: 'aid' }, c.id === s.playerId || o.id === s.playerId);
}
function grantAid(s: GameState, L: Country, r: Rng) {
  const w = s.world, mine = blocOf(w, L.id), giving = w.war.reparations.filter((x) => x.aid && x.from === L.id).reduce((t, x) => t + (100 * x.annualUsd) / gdp(L), 0);
  if (giving >= AID.cap || r.next() >= 0.5) return;
  const to = w.countries.filter((o) => canAid(w, L, o).ok && (blocOf(w, o.id) === mine || blocOf(w, o.id) === undefined || blocOf(w, o.id) === 2) && giving + aidCost(L, o) <= AID.cap).sort((x, y) => +(blocOf(w, y.id) === mine) - +(blocOf(w, x.id) === mine) || x.gdpPerCap - y.gdpPerCap)[0];
  if (to) sendAid(s, L, to);
}
/** Crescimento de quem recebe ajuda (C1): 0,25 por ponto, e até 1 p.p. para quem tem governo capaz de cumprir o combinado. */
function aidGrowth(w: World) {
  for (const x of w.war.reparations) {
    const o = x.aid ? w.countries[x.to] : undefined;
    if (o?.pol) applyTfp(o, 0.25 * (x.annualUsd / gdp(o)) + 0.01 * o.fiscal.iq * o.cest);
  }
}

/** Empréstimo do FMI: % do PIB, juro oficial e meses sob metas. */
export const FUND = { loan: 5, rate: 0.04, months: 36 };
export const canBorrow = (c: Country) => c.mon.fund && c.mon.program < 0 && !moneyless(c);
/** Stand-By: reservas e dívida barata em troca de metas. O que era subsídio acaba, e a rua sente. */
export function standBy(s: GameState, c: Country) {
  const f = c.fiscal, swap = Math.min(c.debtPct, 2 * FUND.loan), rates = c.policy.rates;
  c.sfc.res = Math.max(c.sfc.res, Math.min(reserveGoal(c), c.sfc.res + FUND.loan)); // acima da meta, o metal fugiria de novo em meses
  c.sfc.stress *= 0.5;
  c.debtPct += FUND.loan;
  f.coupon = (f.coupon * (c.debtPct - FUND.loan - swap) + FUND.rate * (swap + FUND.loan)) / c.debtPct;
  Object.assign(rates, { subsidies: 0, energy: 0, transfers: Math.max(0, rates.transfers - 1) });
  c.policy.subsidy = false;
  c.mon.cred = clip(c.mon.cred + 0.1);
  c.mon.program = s.tickIndex + FUND.months;
  collect(s, c);
}

// ── O que o jogador manda ─────────────────────────────────────────

export type BlocAction = 'align' | 'aid' | 'arm' | 'strike';
/** Regra de cada ação. No alinhamento, `target` é 0 ou 1 (o bloco), 2 (não alinhado) ou −1 (neutro). */
export function canBloc(s: DipCtx, c: Country, action: BlocAction, target: number): Unlock {
  const w = s.world, o = w.countries[target];
  if (action === 'align') return unlock([!cold(w) && 'dois blocos no mundo', !c.pol && 'soberania', w.bloc.lead.includes(c.id) && 'não liderar um bloco', (blocOf(w, c.id) ?? -1) === target && 'outra posição', ![-1, 0, 1, 2].includes(target) && 'bloco que existe']);
  if (!o) return { ok: false, falta: ['outro país'] };
  return action === 'aid' ? canAid(w, c, o) : action === 'arm' ? canArm(w, c, o) : canStrike(w, c, o);
}
export function doBloc(s: GameState, c: Country, action: BlocAction, target: number, r: Rng) {
  if (!canBloc(s, c, action, target).ok) return;
  const w = s.world, o = w.countries[target];
  if (action === 'align') align(s, c, target);
  else if (action === 'aid') sendAid(s, c, o);
  else if (action === 'arm') sendArms(s, c, o);
  else strike(s, c, o, r);
}
/** Muda de lado. Largar um bloco irrita o líder dele. */
export function align(s: GameState, c: Country, target: number) {
  const w = s.world, was = patron(w, c.id);
  join(s, c.id, target < 0 ? undefined : (target as BlocSide));
  if (was) addHostility(w, was.id, c.id, 0.25);
  const now = patron(w, c.id);
  if (now) addHostility(w, now.id, c.id, -0.2), addHostility(w, w.bloc.lead[1 - w.bloc.lead.indexOf(now.id)], c.id, 0.15);
}
/** Quem perde a soberania sai do jogo dos blocos. */
export function forgetBloc(w: World, id: number) {
  delete w.bloc.side[id];
  w.bloc.arms = w.bloc.arms.filter((x) => x.from !== id && x.to !== id);
}
