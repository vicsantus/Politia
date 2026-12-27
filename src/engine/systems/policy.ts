// Execução de alavancas e decretos (A1, B1, B3, A3), vontade do governante e veto (doc 2, doc 9 A6). Mesmas regras para jogador e IA.
import { ADAPT, isAdapt } from '../content/eras.ts';
import { DECREE, DECREE_DEBT, DECREE_SHOCK, EMPIRE_DECREES, LAPSING, LEVER, POLITICAL_DECREES, RIVAL } from '../content/levers.ts';
import { signals } from '../economy/adapter.ts';
import { inForce } from '../economy/eras.ts';
import { offGold, setCurrency } from '../economy/money.ts';
import { leaveWay, rupture, setPhase, takeExit } from '../economy/planned.ts';
import { logEvent } from '../events.ts';
import { available, canOrder, isDemocracy, rateCap, sovereign } from '../unlock.ts';
import type { AdaptId, Country, DecreeId, GameState, GroupId, LeverId, VetoBy } from '../types.ts';
import { PROGRAM, standBy } from './blocs.ts';
import { abolish } from './colonies.ts';
import { onClosePorts } from './diplomacy.ts';
import { FA_CRIT, GROUPS, shock } from './groups.ts';
import { personalize } from './leaders.ts';
import { psiShock } from './psi.ts';
import { icn, localRng, pConst, syncRegime } from './regime.ts';
import { cutSupply } from './energy.ts';
import { ruling, skillMods } from './skills.ts';
import { askComecon, joinComecon, leaveComecon } from './comecon.ts';
import { openCrisis } from './crises.ts';
import { KIN, readiness, STEP } from './ways.ts';
import { affPol } from './society.ts';
import { adjustDebt, inAnyWar, inWar, restructureDebt, warEffort } from './state.ts';

const clip = (v: number) => Math.min(1, Math.max(0, v));
/** Confiança e integridade perdidas por uma decisão, com o piso de 0,05 das duas. */
export const erode = (c: Country, trust: number, iq: number) => {
  c.soc.trustGen = Math.max(0.05, c.soc.trustGen - trust);
  c.fiscal.iq = Math.max(0.05, c.fiscal.iq - iq);
};

/** Censura (%) que uma democracia tolera. */
const FREE_PRESS = 20;

/**
 * Menor e maior valor que uma ordem de hoje alcança. A censura anda 1 passo por trimestre (design): solta, cairia só para o jogador
 * espiar os números e voltaria sem custo. As opções de crise não passam por aqui.
 */
export function leverRange(c: Country, lever: LeverId): [number, number] {
  const { max, step } = LEVER[lever], cap = rateCap(c, lever, max), now = c.policy.rates[lever];
  if (lever !== 'censorship') return [0, cap];
  const free = isDemocracy(c) && c.axes.lib > 0.8; // democracia plena: acima de FREE_PRESS, a censura só desce
  return [Math.max(0, now - step), Math.min(cap, now + step, free ? Math.max(now, FREE_PRESS) : cap)];
}

/** Ajusta uma alavanca −/+ dentro do passo, do teto e dos pré-requisitos. Devolve false se recusada. */
export function setLever(s: GameState, c: Country, lever: LeverId, value: number): boolean {
  const def = LEVER[lever];
  if (!canOrder(s, c, lever).ok || !Number.isFinite(value)) return false;
  const stepped = Math.round(value / def.step) * def.step, [lo, hi] = leverRange(c, lever), before = c.policy.rates[lever];
  const now = (c.policy.rates[lever] = Math.min(hi, Math.max(lo, +stepped.toFixed(2))));
  if (lever === 'censorship' && now > before && now > FREE_PRESS && isDemocracy(c)) erode(c, 0.02, 0.01);
  return true;
}

/** Como o leitor conhece Ψ e as lealdades: o motor, os valores reais; a tela, os relatórios (`seenPol`). */
export type Read = (k: 'psi' | GroupId) => number;
const real = (c: Country): Read => (k) => (k === 'psi' ? c.pol!.psi.v : c.pol!.groups[k].loy);

/** Reformas do Tesouro que uma guerra cara torna aceitáveis (Peacock e Wiseman), e quanto do atrito sobra. */
const WAR_REFORMS: DecreeId[] = ['consolidateDebt', 'centralBank', 'taxPrivileged', 'abolishTaxFarming'], WAR_FRICTION = 0.4;
const urgent = (c: Country, id: DecreeId) => WAR_REFORMS.includes(id) && inWar(c) && c.policy.rates.army + warEffort(c) >= 15;

/** Uma adaptação em vigor, promulgada de novo, é revogada. */
export const revokes = (c: Country, id: DecreeId) => isAdapt(id) && inForce(c, id);
/** Dívida que o decreto cria quando vale. Revogar não custa nada. */
export const decreeDebt = (c: Country, id: DecreeId) => (revokes(c, id) ? 0 : (DECREE_DEBT[id] ?? 0));

/** Choque do decreto em cada grupo. Na purga, um exército desleal perde em vez de ganhar. Revogar inverte: quem ganhou com a lei perde. */
export function decreeShock(c: Country, id: DecreeId, read = real(c)): Partial<Record<GroupId, number>> {
  if (id === 'purgeCircle' && read('FA') < FA_CRIT) return { ...DECREE_SHOCK[id], FA: -0.1 };
  const all = DECREE_SHOCK[id] ?? {};
  if (revokes(c, id)) return Object.fromEntries(Object.entries(all).map(([g, v]) => [g, -v]));
  return urgent(c, id) ? Object.fromEntries(Object.entries(all).map(([g, v]) => [g, v < 0 ? WAR_FRICTION * v : v])) : all;
}

/**
 * Vontade do governante (A6). Quem concentra o poder não o divide sem pressão: `blocked` recusa o decreto; `friction` o aceita contra a
 * vontade, com prazo e perdas 50% maiores, e custa confiança e integridade.
 */
export function agencyOf(c: Country, id: DecreeId, read = real(c)): 'aligned' | 'friction' | 'blocked' {
  const { pers } = c.axes, L = c.pol!.leader, svc = signals(c).fiscalStress / 100, reform = id === 'grantConstitution' || id === 'expandSuffrage';
  if (id === 'grantConstitution' && pers > 0.7 && read('psi') < 0.5 && pConst(c) < 0.5 && L.tEdu <= 0.3 && L.tWest <= 0.5 && svc < 0.45) return 'blocked';
  if (id === 'expandSuffrage' && pers > 0.65 && read('psi') < 0.45 && L.tWest <= 0.5) return 'blocked';
  if (reform && pers > 0.55 && read('psi') < 0.45 && L.tEdu <= 0.3 && L.tWest <= 0.5) return 'friction';
  if (id === 'consolidateDebt' && pers > 0.75 && svc < 0.3 && L.tEdu < 0) return 'friction';
  if (id === 'revokeAutonomy' && isDemocracy(c) && !inAnyWar(c)) return 'friction';
  if (STEP[id] && !KIN.includes(ruling(c))) return 'friction'; // qualquer governo pode seguir o caminho; o que não acredita nele paga mais
  return 'aligned';
}

/** Meses que negociar o veto soma ao prazo. */
export const VETO_DELAY = 6;

/** Grupos com poder de barrar um decreto (doc 2: veto players): a coalizão e quem os eixos do regime armam. */
export function vetoPlayers(c: Country): GroupId[] {
  const a = c.axes, p = c.pol!, who = new Set<GroupId>(p.coalition);
  if (a.olig >= 0.65) who.add(c.regime === 'República Oligárquica' ? 'GC' : 'EA');
  if (a.cler >= 0.5) who.add('IR');
  if (a.mil >= 0.5) who.add('FA');
  // O Legislativo dá voz ao maior grupo fora do governo
  if (a.leg >= 0.5) who.add(GROUPS.filter((g) => !p.coalition.includes(g) && g !== 'FA' && g !== 'BUR').reduce((x, y) => (p.groups[y].w > p.groups[x].w ? y : x)));
  return [...who];
}

/**
 * Quem barra o decreto e o preço de negociar: dívida em p.p. do PIB e integridade. Veta quem tem poder para isso, perde com o decreto e já
 * está insatisfeito. Na República Presidencial, um Congresso fragmentado também veta. Uma habilidade da família no poder tira o veto de um decreto.
 */
export function vetoCheck(c: Country, id: DecreeId, read = real(c)): { by: VetoBy[]; debt: number; iq: number } {
  const p = c.pol!, loss = decreeShock(c, id, read), skill = skillMods(c);
  if (skill.fast.includes(id)) return { by: [], debt: 0, iq: 0 };
  const by: VetoBy[] = vetoPlayers(c).filter((g) => (loss[g] ?? 0) <= -0.1 && read(g) < 0.45);
  const presidential = c.regime === 'República Presidencial', conflict = presidential ? icn(c) : 0;
  if (conflict > 35 && POLITICAL_DECREES.includes(id) && p.coalition.reduce((t, g) => t + read(g), 0) / p.coalition.length < 0.5) by.push('LEG');
  return { by, debt: +((urgent(c, id) ? WAR_FRICTION : 1) * Math.max(0.25, 1 + skill.veto) * Math.min(1, 0.4 + 0.25 * by.length + 0.01 * conflict)).toFixed(2), iq: +(0.02 * (0.5 + affPol(c))).toFixed(3) };
}

/** Prazo do decreto em meses: metade com a habilidade que o facilita. */
export const decreeDelay = (c: Country, id: DecreeId) => DECREE[id].delay * (skillMods(c).fast.includes(id) ? 0.5 : 1);

/**
 * Promulga um decreto: entra na fila com o prazo do decreto. O subsídio do pão é liga/desliga imediato. O governante pode recusar, e quem
 * perde com o decreto pode vetar, a menos que se negocie (`negotiate`). Opções de crise (`fromCrisis`) passam por cima dos dois.
 */
export function decree(s: GameState, c: Country, id: DecreeId, negotiate = false, fromCrisis = false): boolean {
  if (fromCrisis && isAdapt(id)) c.policy.pending = c.policy.pending.filter((p) => !isAdapt(p.id)); // a carta decide no lugar do que estava na fila
  if (!sovereign(c) || !available(s, c, id).ok || c.policy.pending.some((p) => p.id === id)) return false;
  if (id === 'breadSubsidy') {
    c.policy.subsidy = !c.policy.subsidy;
    return true;
  }
  const will = fromCrisis ? 'aligned' : agencyOf(c, id), { by, debt, iq } = fromCrisis ? { by: [], debt: 0, iq: 0 } : vetoCheck(c, id);
  if (will === 'blocked' || (by.length && !negotiate)) {
    if (c.id === s.playerId) logEvent(s, { t: s.tickIndex, c: c.id, kind: 'veto', decree: id, ...(will !== 'blocked' && { by }) });
    return false;
  }
  // Decretos opostos (cercamentos, ouro) se substituem, inclusive na fila
  c.policy.pending = c.policy.pending.filter((p) => p.id !== RIVAL[id]);
  const delay = fromCrisis && isAdapt(id) ? 0 : decreeDelay(c, id); // a carta da virada vale na hora
  c.policy.pending.push({
    id,
    due: s.tickIndex + Math.round(delay * (will === 'friction' ? 1.5 : 1)) + (by.length ? VETO_DELAY : 0),
    ...(will === 'friction' && { friction: true as const }),
    ...(by.length > 0 && { vetoDebt: debt, vetoIq: iq }),
  });
  if (delay === 0) enactDue(s, c);
  return true;
}

/** Liga ou desliga uma adaptação. A oposta sai junto, e as leis da era só mudam de novo daqui a 5 anos. */
function toggleAdapt(s: GameState, c: Country, id: AdaptId) {
  const { era, rival, lib = 0 } = ADAPT[id], on = !inForce(c, id), adapt = { ...c.econ.adapt }; // objeto novo: skills.ts guarda a soma por objeto
  delete adapt[id];
  if (on) {
    if (rival) delete adapt[rival];
    adapt[id] = s.year;
  }
  c.econ.adapt = adapt;
  c.econ.adaptYear[era - 3] = s.year;
  c.axes.lib = clip(c.axes.lib + (on ? lib : -lib));
}

/** Meses em que quem saltou não é cobrado de novo pelo mesmo motivo. */
const LEAP_REST = 36;
/** Avança na transição socialista. Sem as condições é um salto: a indústria desorganizada perde na proporção do que falta (doc 8: Comunismo de Guerra). */
function advance(s: GameState, c: Country, id: DecreeId) {
  const { phase, cut, missing } = readiness(s, c, id)!, w = c.econ.way!, from = w.phase;
  setPhase(s, c, phase);
  logEvent(s, { t: s.tickIndex, c: c.id, kind: 'way', way: phase, ...(cut && { cut }) });
  if (!cut) return;
  if (c.econ.plan) c.econ.plan.a *= 1 - cut;
  else c.econ.aInd *= 1 - cut;
  c.pol!.cooldown.planRetreat = Math.max(c.pol!.cooldown.planRetreat ?? 0, s.tickIndex + LEAP_REST);
  if (!c.pol!.crisis) openCrisis(s, c, 'warCommunism', { cut: 100 * cut, missing: missing.length, from }, localRng(s, c));
}

/** Aplica os decretos cujo prazo venceu, com o choque imediato nos grupos (DECREE_SHOCK). */
export function enactDue(s: GameState, c: Country) {
  const due = c.policy.pending.filter((p) => p.due <= s.tickIndex);
  if (!due.length) return;
  c.policy.pending = c.policy.pending.filter((p) => p.due > s.tickIndex);
  for (const { id, friction, vetoDebt = 0, vetoIq = 0 } of due) {
    // Uma revolução ou um golpe no meio do prazo: a república não coroa ninguém, a junta não amplia o voto, e sem leninistas não há plano
    if (LAPSING.includes(id) && !available(s, c, id).ok) {
      logEvent(s, { t: s.tickIndex, c: c.id, kind: 'veto', decree: id, by: [] }, c.id === s.playerId);
      continue;
    }
    const loss = Object.entries(decreeShock(c, id)) as [GroupId, number][], debt = decreeDebt(c, id) + vetoDebt, ended = revokes(c, id);
    shock(c, Object.fromEntries(loss.map(([g, v]) => [g, friction && v < 0 ? 1.5 * v : v])));
    adjustDebt(c, debt);
    erode(c, friction ? 0.04 : 0, vetoIq + (friction ? 0.03 : 0));
    logEvent(s, { t: s.tickIndex, c: c.id, kind: 'decree', decree: id, ...(debt && { debt }), ...(ended && { ended }) }, c.id === s.playerId && !EMPIRE_DECREES.includes(id)); // a abolição tem notícia própria
    if (isAdapt(id)) {
      toggleAdapt(s, c, id);
      continue;
    }
    switch (id) {
      case 'consolidateDebt': // B1: exige ceder o orçamento ao Legislativo (ConfLeg +0,20)
        c.fiscal.consolidated = true;
        c.axes.leg = clip(c.axes.leg + 0.2);
        break;
      case 'centralBank':
        c.centralBank = true;
        c.econ.bFin = clip(c.econ.bFin + 0.1);
        break;
      case 'abolishGuilds': // B1: −0,50
        c.gguild = clip(c.gguild - 0.5);
        break;
      case 'protectGuilds':
        c.gguild = clip(c.gguild + 0.2);
        break;
      case 'navigationActs':
        c.econ.merc = clip(c.econ.merc + 0.3);
        c.econ.comp = clip(c.econ.comp + 0.2);
        break;
      case 'taxPrivileged': // B3: Priv_est −0,40
        c.privest = clip(c.privest - 0.4);
        break;
      case 'breadSubsidy':
        break;
      case 'patents': // B2
        c.econ.patents = true;
        break;
      case 'infantIndustry': // B2: protege kMerc e aMan; barreira e salário em industry.ts e organic.ts
        c.econ.infant = true;
        c.econ.merc = clip(c.econ.merc + 0.2);
        break;
      case 'promoteEnclosures':
        c.econ.enclosing = 'promoted';
        break;
      case 'banEnclosures':
        c.econ.enclosing = 'banned';
        break;
      case 'autonomy':
        c.soc.autonomy = true;
        break;
      case 'lolr':
        c.sfc.lolr = true;
        break;
      case 'adoptGold': // A2: juro, comércio e aperto em state.ts e sfc.ts
        setCurrency(c, 'GOLD');
        break;
      case 'leaveGold':
        setCurrency(c, offGold(c));
        c.phiCred = clip(c.phiCred - 0.1);
        break;
      case 'issueFiat':
        setCurrency(c, 'FIAT');
        break;
      case 'joinBretton': // A2: câmbio fixo ao da âncora, juro mais baixo
        setCurrency(c, 'BW');
        break;
      case 'floatCurrency':
        setCurrency(c, 'FLOAT');
        break;
      case 'bankIndependence': // doc 9 A2: a inércia da inflação cai em cerca de 3 anos
        c.mon.independent = true;
        break;
      case 'endIndependence':
        c.mon.independent = false;
        c.mon.cred = clip(c.mon.cred - 0.15);
        break;
      case 'abolishTaxFarming': // A1: o Tesouro cobra direto, sem a parte do arrendatário
        c.fiscal.taxFarming = false;
        c.policy.rates.land = Math.min(c.policy.rates.land, rateCap(c, 'land', LEVER.land.max)); // sem arrendatário nem cadastro, o teto volta a 5%
        break;
      case 'civilService':
        c.fiscal.civilService = true;
        break;
      case 'bigBangReform': // doc 3 §3: 10 anos fora da armadilha
        c.fiscal.bigBangUntil = s.tickIndex + 120;
        break;
      case 'abolishSerfdom':
        c.econ.serfdom = false;
        c.privest = clip(c.privest - 0.2);
        break;
      case 'revokeAutonomy':
        c.soc.autonomy = false;
        c.soc.cc = Math.max(0.1, c.soc.cc - 0.05);
        break;
      case 'grantConstitution': // B3: o caminho de cima, antes da revolução
        c.axes.lib = clip(c.axes.lib + 0.2);
        c.axes.leg = clip(c.axes.leg + 0.25);
        c.axes.pers = clip(c.axes.pers - 0.25);
        c.privest = clip(c.privest - 0.4);
        c.policy.rates.censorship = Math.min(50, c.policy.rates.censorship);
        psiShock(c, -0.2);
        break;
      case 'expandSuffrage': // um passo por geração: 15 anos até o próximo. Depois da conferência o voto universal é a norma: passo maior, a cada 5 anos
        c.axes.pol = clip(c.axes.pol + (s.world.global.conference >= 0 ? 0.2 : 0.13));
        c.axes.lib = clip(c.axes.lib + 0.04);
        c.axes.olig = clip(c.axes.olig - 0.08);
        c.pol!.suffrageUntil = s.tickIndex + (s.world.global.conference >= 0 ? 60 : 180);
        psiShock(c, -0.1);
        break;
      case 'formalizeSuccession':
        c.axes.her = Math.max(c.axes.her, 0.75);
        c.axes.olig = clip(c.axes.olig - 0.15);
        c.pol!.leader.tDyn = Math.max(c.pol!.leader.tDyn, 0.85);
        break;
      case 'groomSuccessor':
        c.pol!.groomed = true;
        break;
      case 'purgeCircle':
        personalize(c, 0.15);
        c.axes.leg = clip(c.axes.leg - 0.08);
        c.cest = Math.min(c.cest, Math.max(0.2, c.cest - 0.08));
        erode(c, 0.04, 0.05);
        c.pol!.vacuumUntil = -1; // o expurgo encerra a disputa pela sucessão
        break;
      case 'nationalize':
        rupture(s, c);
        logEvent(s, { t: s.tickIndex, c: c.id, kind: 'way', way: 1 });
        break;
      case 'centralPlanning':
      case 'labourVouchers':
      case 'abolishMoney':
        advance(s, c, id);
        break;
      case 'selfManagement':
      case 'dualTrack': {
        const way = id === 'dualTrack' ? 'dual' : 'self';
        takeExit(s, c, way);
        logEvent(s, { t: s.tickIndex, c: c.id, kind: 'way', way });
        break;
      }
      case 'recentralize':
        setPhase(s, c, 2);
        logEvent(s, { t: s.tickIndex, c: c.id, kind: 'way', way: 2 });
        break;
      case 'councils':
      case 'endCouncils':
        c.econ.way!.councils = id === 'councils';
        break;
      case 'joinComecon':
        joinComecon(s, c);
        break;
      case 'leaveComecon':
        leaveComecon(s, c);
        break;
      case 'askComecon':
        askComecon(s, c);
        break;
      case 'marketReform':
        c.axes.lib = clip(c.axes.lib + 0.08);
        leaveWay(s, c);
        logEvent(s, { t: s.tickIndex, c: c.id, kind: 'way', ended: true });
        break;
      case 'oilFund':
        c.econ.saving = true;
        break;
      case 'spendFund':
        c.econ.saving = false;
        break;
      case 'oilEmbargo':
        cutSupply(s, c, localRng(s, c));
        break;
      case 'voteDistrict':
        c.pol!.rule = 'smd';
        break;
      case 'voteTwoRound':
        c.pol!.rule = 'twoRound';
        break;
      case 'voteProportional':
        c.pol!.rule = 'pr';
        break;
      case 'snapElection':
        c.pol!.nextVote = s.tickIndex + 2;
        break;
      case 'nuclearProgram': // A5: 5 anos até as primeiras ogivas (blocs.ts)
        c.mil.nukeProg = PROGRAM;
        break;
      case 'dismantle':
        c.mil.nukes = 0;
        c.mil.nukeProg = -1;
        s.world.bloc.tension = clip(s.world.bloc.tension - 0.05);
        break;
      case 'joinFund': // C1: a cota sai do caixa
        c.mon.fund = true;
        adjustDebt(c, 0.5);
        break;
      case 'leaveFund':
        c.mon.fund = false;
        break;
      case 'askFund': // C1: o Stand-By sem esperar a crise
        standBy(s, c);
        psiShock(c, 0.05);
        break;
      case 'restructure':
        restructureDebt(s, c);
        break;
      case 'conscription': // A5: o exército vira o povo em armas; doutrina e efetivo em war.ts e state.ts
        c.mil.conscription = true;
        break;
      case 'endConscription':
        c.mil.conscription = false;
        break;
      case 'abolitionCompensated':
        abolish(s, c, 'compensated');
        break;
      case 'abolitionGradual':
        abolish(s, c, 'gradual');
        break;
      case 'abolitionImmediate':
        abolish(s, c, 'immediate');
        break;
      case 'closePorts':
        c.econ.closedPorts = true;
        onClosePorts(s, c);
        break;
      case 'openPorts':
        c.econ.closedPorts = false;
        break;
    }
  }
  if (c.pol) syncRegime(s, c); // consolidar a dívida, a constituição, o voto, a coroa e a purga mexem nos eixos
}
