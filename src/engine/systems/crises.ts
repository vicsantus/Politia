// Gatilhos, abertura e resolução das crises. Só soberanos as abrem sozinhos; a colônia do jogador recebe as que vêm da metrópole. Opções e efeitos:
// content/crises.ts.
import { CRISES } from '../content/crises.ts';
import { TURN, type AdaptEra } from '../content/eras.ts';
import { DECREE_SHOCK } from '../content/levers.ts';
import { signals } from '../economy/adapter.ts';
import { capability, tide } from '../economy/eras.ts';
import { live } from '../economy/money.ts';
import { planKY, stagnant } from '../economy/plan.ts';
import { CASH, dls, eroi, moneyless, saturation, SCISSORS } from '../economy/planned.ts';
import { reserveGoal } from '../economy/sfc.ts';
import { logEvent } from '../events.ts';
import type { Rng } from '../rng.ts';
import { coloniesOf, isDemocracy, MINORITY, SABOTAGE, type Ctx } from '../unlock.ts';
import type { Axes, Country, Global, CrisisId, GameState, GroupId } from '../types.ts';
import { aiChoose, STRONGMAN } from './ai.ts';
import type { TradeWar } from './diplomacy.ts';
import { countCrisis, medianVoter } from './modern.ts';
import { canWar, odds } from './war.ts';
import { shock } from './groups.ts';
import { isPopulist } from './leaders.ts';
import { decree } from './policy.ts';
import { psiShock } from './psi.ts';
import { icn, oPol, syncRegime } from './regime.ts';
import { affPol, youthShare } from './society.ts';
import { adjustDebt, elderly, inAnyWar, inWar, netEmpire, treasury } from './state.ts';
import { breakAway } from './territory.ts';
import { gravity } from './trade.ts';

const clip = (v: number) => Math.min(1, Math.max(0, v));

/** Quem guarda a crise aberta e as carências: o governo do soberano, ou a administração da dependência. */
const holder = (c: Country) => c.pol ?? c.col!;
/** Crise que espera o jogador. */
export const crisisOf = (c: Country | undefined) => c?.pol?.crisis ?? c?.col?.crisis ?? null;

export const optionOk = (s: Ctx, c: Country, id: CrisisId, k: number) => CRISES[id].options[k]?.ok?.(s, c) ?? k < CRISES[id].options.length;

/** Choques de lealdade de uma opção, incluindo os do decreto que ela promulga (para a IA e para o card). */
export function optionLoy(id: CrisisId, k: number): Partial<Record<GroupId, number>> {
  const o = CRISES[id].options[k];
  const out: Partial<Record<GroupId, number>> = { ...o.loy };
  for (const [g, v] of Object.entries((o.decree && DECREE_SHOCK[o.decree]) ?? {}) as [GroupId, number][]) out[g] = (out[g] ?? 0) + v;
  return out;
}

/**
 * Abre a crise: no país do jogador fica pendente (card); nos demais a IA escolhe na hora.
 * Se o jogador já tem uma crise aberta (só ocorre se o tick rodar com ela pendente), a nova é resolvida pela IA.
 */
export function openCrisis(s: GameState, c: Country, id: CrisisId, trigger: Record<string, number>, r: Rng) {
  if (c.id === s.playerId && !crisisOf(c)) {
    holder(c).crisis = { id, opened: s.tickIndex, trigger };
    logEvent(s, { t: s.tickIndex, c: c.id, kind: 'crisis', crisis: id });
    return;
  }
  applyOption(s, c, id, aiChoose(s, c, id, r, trigger), trigger);
}

/** Contágio (doc 4 §5): a quebra de um país assusta os bancos de quem faz com ele 10% do PIB ou mais, menos onde sobram reservas. */
function contagion(s: GameState, c: Country) {
  const { dep, idx } = gravity(s);
  for (const o of s.world.countries) {
    if (!o.pol || o === c || o.econ.plan) continue;
    const d = dep[idx[o.id]][idx[c.id]];
    if (d >= 0.1) o.sfc.stress += 0.12 * Math.min(1.5, d / 0.15) * Math.max(0.3, clip(1.2 - o.sfc.res / reserveGoal(o)));
  }
}

function applyOption(s: GameState, c: Country, id: CrisisId, k: number, trigger: Record<string, number>) {
  const o = CRISES[id].options[k];
  if (o.loy) shock(c, o.loy);
  for (const [a, d] of Object.entries(o.axes ?? {}) as [keyof Axes, number][]) c.axes[a] = clip(c.axes[a] + d);
  if (o.psi) psiShock(c, o.psi);
  if (o.debt) adjustDebt(c, o.debt);
  if (o.decree) decree(s, c, o.decree, false, true);
  if (o.bread && !moneyless(c)) c.policy.subsidy = true;
  o.act?.(s, c, trigger);
  if (moneyless(c)) (c.mon.pi = 0), CASH.forEach((k) => (c.policy.rates[k] = 0)); // a carta é a mesma de quem usa dinheiro: aqui não há tarifa, aposentadoria nem preço para ela mexer
  if (!c.alive) return logEvent(s, { t: s.tickIndex, c: c.id, kind: 'crisis', crisis: id, option: k }, c.id === s.playerId); // a paz aceita acabou com o país
  if (id === 'bankingCrisis' || id === 'suddenStop') contagion(s, c);
  if (c.pol) syncRegime(s, c);
  countCrisis(s, c, id);
  // A própria escolha pode ter comprado um prazo maior (obras de prevenção)
  if (CRISES[id].cooldown) holder(c).cooldown[id] = Math.max(s.tickIndex + CRISES[id].cooldown, holder(c).cooldown[id] ?? 0);
  logEvent(s, { t: s.tickIndex, c: c.id, kind: 'crisis', crisis: id, option: k }, c.id === s.playerId);
}

/** Escolha do jogador. O Worker chama entre dois ticks; o replay chama no início do tick seguinte. Não usa rng. */
export function resolveCrisis(s: GameState, option: number): boolean {
  const c = s.world.countries[s.playerId], crisis = crisisOf(c);
  if (!crisis || !Number.isInteger(option) || !optionOk(s, c, crisis.id, option)) return false;
  const { id, trigger } = crisis;
  holder(c).crisis = null;
  applyOption(s, c, id, option, trigger);
  return true;
}

/** O jogador deixou o país com uma crise aberta: a IA, que agora o governa, responde. */
export function dropCrisis(s: GameState, c: Country, r: Rng) {
  const { id, trigger } = crisisOf(c)!;
  holder(c).crisis = null;
  applyOption(s, c, id, aiChoose(s, c, id, r, trigger), trigger);
}

/** Alta de θ em 12 meses que, com o salário parado há 3 anos, abre a agitação ludista (B2, image201). */
const LUDDITE = 0.012;

/** Pressão cambial (0–100) que abre a parada súbita (design: o limiar está cortado na imagem). */
export const SUDDEN_STOP = 20;
/** Queda do produto que, com o crédito 2 p.p. acima da tendência, quebra os bancos (design; era 0,017 até as guerras da 5b agitarem o comércio, 0,020 até os impérios da 5c, e 0,022 até a IA comprar habilidades, na 8a). */
const SLUMP = 0.026;

/** Desigualdade horizontal (doc 2 §5, Østby): exclusão política da região, renda abaixo da do núcleo e falta de autonomia. */
export const exclusion = (c: Country) =>
  clip((c.pol!.coalition.includes('GER') ? 0 : 0.55 * (1 - c.pol!.groups.GER.loy)) + 0.6 * c.soc.ineq - (c.soc.autonomy ? 0.25 : 0));

/** O que janeiro trouxe de fora: refugiados do ano (fração da população) e a disputa comercial de cada país. */
export interface Abroad { refugees: number[]; tradeWars: Map<number, TradeWar>; choke: Map<number, { other: number; dep: number }> }
/** Entrada de refugiados em um ano que abre a crise. */
const REFUGEES = 0.005;
/** Chance anual de a IA tratar uma tarifa agressiva como guerra comercial (design). O jogador sempre decide. */
const P_TRADE_WAR = 0.3;

/** Crédito acima da tendência que quebra os bancos, em p.p.: sozinho, ou com o produto caindo. Depois da conferência há regra e seguro de depósito, e só um excesso maior os quebra. */
export const bankLimits = (g: Global): [boom: number, bust: number] => (g.conference < 0 ? [10, 2] : [15, 6]);

/** Mensal (fase 5): no máximo uma crise por país por vez, fora do cooldown. */
export function checkCrises(s: GameState, c: Country, r: Rng, abroad?: Abroad) {
  const p = c.pol!, t = s.tickIndex, m = signals(c), f = c.fiscal;
  if (p.crisis) return;
  const ready = (id: CrisisId) => (p.cooldown[id] ?? -1) <= t;
  const open = (id: CrisisId, trigger: Record<string, number>) => openCrisis(s, c, id, trigger, r);
  const svc = m.fiscalStress / 100;
  // Acima de 80% a crise fiscal ignora o cooldown: sempre há saída (calote de emergência)
  const cash = !moneyless(c); // o que é crise de dinheiro não abre sem ele. A parada súbita fica: lá fora ainda se paga em moeda
  if (cash && (ready('crownFiscal') || svc > 0.8) && ((svc > 0.45 && c.phiCred < 0.4) || svc > 0.6)) return open('crownFiscal', { svc: 100 * svc, phi: c.phiCred });
  if (inWar(c)) {
    // A5: o cansaço, ou menos comida por safra ruim, terra arrasada e braços em armas, somados
    const { ww, mob, warDmg } = c.mil, food = 1 - Math.min(1, c.econ.harvest) * (1 - warDmg) * (1 - 0.85 * mob) ** 0.65;
    if (ready('rearCollapse') && (ww >= 0.8 || (c.econ.agrLabor > 0.45 && food > 0.25))) {
      // Como a Áustria-Hungria de 1918: o império exausto perde a sua maior região de minoria antes de escolher o que fazer
      if (ww >= 0.8 && c.soc.minority >= 0.25 && p.groups.GER.loy < 0.35 && r.next() < 0.35) breakAway(s, c, r);
      return open('rearCollapse', { ww: 100 * ww, food: 100 * food });
    }
    if (cash && ready('warDebtSpiral') && c.debtPct > 130 && c.phiCred < 0.5) return open('warDebtSpiral', { debt: c.debtPct, phi: c.phiCred });
  }
  // Doc 1 (Basileia III) e A2: crédito 10 p.p. acima da tendência, ou 2 p.p. com o produto caindo
  const x = c.sfc, creditGap = x.credit - x.trend;
  const [boom, bust] = bankLimits(s.world.global);
  if (c.era >= 4 && ready('balanceSheet') && !c.econ.plan && creditGap >= 9) return open('balanceSheet', { creditGap, gap: 100 * x.gap });
  if (ready('bankingCrisis') && !c.econ.plan && c.econ.bFin >= 0.25 && (creditGap >= boom || (creditGap >= bust && x.gap < -SLUMP)))
    return open('bankingCrisis', { creditGap, gap: 100 * x.gap });
  // A2 (image384): pressão cambial, ou reservas 35% menores em 2 trimestres com déficit externo
  // É súbita: só reabre depois de a pressão ceder por 12 meses
  if (m.pressure > SUDDEN_STOP && !ready('suddenStop')) p.cooldown.suddenStop = Math.max(p.cooldown.suddenStop!, t + 12);
  if (ready('suddenStop') && c.mon.program < 0 && (m.pressure > SUDDEN_STOP || (x.ca < -1 && x.res < 0.65 * x.prev[0])))
    return open('suddenStop', { pressure: m.pressure, ca: x.ca, res: x.res });
  const money = c.mon;
  if (live(c) && !c.econ.plan) {
    if (ready('hyperinflation') && money.pi > 0.4) return open('hyperinflation', { pi: 100 * money.pi, cred: money.cred });
    if (ready('stagflation') && c.era >= 3 && money.pi > 0.07 && x.gap < -0.008 && x.u > money.nairu + 0.005) return open('stagflation', { pi: 100 * money.pi, unemp: 100 * x.u });
  }
  const rho = s.world.global.globalMetallicRatio;
  if (cash && ready('gresham') && c.currency === 'BIM' && Math.abs(rho - f.legalRatio) > 0.5) return open('gresham', { mkt: rho, legal: f.legalRatio });
  // Doc 3 §1: jovens em 25% dos adultos, sem trabalho e na cidade
  const young = youthShare(c);
  if (ready('youthRevolt') && c.demo.urban >= 0.15 && young >= 0.25 && m.unemployment >= 15) return open('youthRevolt', { young: 100 * young, unemp: m.unemployment });
  // Meio da era: a bolha da tecnologia nova estoura (doc 5 §3)
  if (c.era >= 3 && c.econ.inst >= 0.5 && c.econ.adaptYear[c.era - 3] < 0) return open(TURN[c.era as AdaptEra], { era: c.era });
  // Antes do motim e da revolta regional, que são a forma branda das duas
  const S = c.soc, censorship = c.policy.rates.censorship, ger = p.groups.GER.loy, hi = exclusion(c);
  if (ready('cascade') && censorship >= 70 && p.psi.v > 0.65) return open('cascade', { cens: censorship, psi: p.psi.v });
  if (ready('ethnicCivilWar') && S.minority >= 0.15 && S.rq > 0.7 && hi > 0.45 && S.cc < 0.45 && ger < SABOTAGE) return open('ethnicCivilWar', { rq: S.rq, hi, cc: S.cc, loy: ger });
  // A onda de 1848 passa por quem está fechado e agitado (doc 9 B3); quem já está em revolução não a sente
  const L = p.leader, loy = p.coalition.map((g) => p.groups[g].loy), worst = Math.min(...loy), mean = loy.reduce((a, b) => a + b, 0) / loy.length;
  const democracy = isDemocracy(c), opening = oPol(c), split = affPol(c);
  if (ready('wave1848') && s.world.global.globalWaveRev > 0.5 && opening < 0.35 && p.psi.v > 0.45 && !democracy && p.revSince < 0 && r.next() < 0.45)
    return open('wave1848', { opening, psi: p.psi.v });
  // Escândalo nos últimos 12 meses: o cooldown dele é de 48
  const scandal = (p.cooldown.corruptionScandal ?? 0) > t + 36;
  if (ready('impeachment') && c.regime === 'República Presidencial' && (worst < 0.48 || mean < 0.58) && split > 0.35 && (x.gap < -0.02 || p.psi.v > 0.42 || scandal || L.tChar < -0.2))
    return open('impeachment', { loy: worst, split, scandal: +scandal });
  // Quem já fechou o Legislativo volta mais cedo, e num país menos dividido, para o degrau seguinte
  const eroding = c.axes.leg <= 0.45 && c.axes.pers >= 0.35, bold = eroding || STRONGMAN.includes(L.ideology) || isPopulist(c);
  // No recuo do entreguerras bastam um governante com vontade de mandar e um país menos dividido
  const flow = tide(s.world.global), ebb = flow < 0;
  if (ready('autogolpe') && democracy && L.tPers > (ebb ? 0.35 : 0.65) && split > (eroding ? 0.35 : 0.42) - (ebb ? 0.2 : 0) && (ebb || p.psi.v > 0.3 || x.gap < -0.015 || f.iq < 0.52) && r.next() < (bold ? 0.18 : ebb ? 0.09 : 0.06) * (flow > 0 ? 0.4 : 1))
    return open('autogolpe', { pers: L.tPers, split });
  if (ready('riot') && p.psi.v > 0.6) return open('riot', { psi: p.psi.v, mass: p.psi.mass, elite: p.psi.elite, state: p.psi.state });
  if (ready('regional') && S.minority >= MINORITY && ger < SABOTAGE) return open('regional', { minority: 100 * S.minority, loy: ger });
  if (s.month !== 1) return;
  const junta = p.juntaSince < 0 ? 0 : t - p.juntaSince;
  if (ready('juntaExit') && c.regime === 'Ditadura Militar' && junta >= 48 && r.next() < 0.25 + (p.psi.v > 0.45 ? 0.1 : 0)) return open('juntaExit', { years: Math.floor(junta / 12), psi: p.psi.v });
  const way = c.econ.way;
  if (way && ready('scissors') && way.scissors >= SCISSORS - 0.05) return open('scissors', { scissors: way.scissors, quota: c.policy.rates.farmQuota });
  if (way && way.phase >= 3 && ready('planRetreat')) {
    const energy = eroi(s.world, c), floor = dls(c), plenty = saturation(c);
    if (way.phase === 3 ? energy < 5 || floor < 0.85 : plenty < 0.85 || !way.councils) return open('planRetreat', { phase: way.phase, eroi: energy, dls: 100 * floor, sat: 100 * plenty, councils: +way.councils });
  }
  // Na fase 4 a medida já não é o produto: parar de crescer não é crise
  if (ready('planStagnation') && stagnant(c) && way?.phase !== 4) return open('planStagnation', { ky: planKY(c), ky0: c.econ.plan!.ky0, years: c.econ.plan!.low });
  const harvest = 0.6 + (0.6 * m.harvest) / 100;
  if (ready('subsistence') && harvest < 0.8 && c.wageRatio < 1) return open('subsistence', { harvest, wr: c.wageRatio });
  const rise = f.revHist[2] - f.revHist[0];
  if (cash && ready('fiscalRevolt') && !inWar(c) && rise > 2.5 && f.lAdm < 0.4 && c.axes.leg < 0.5) return open('fiscalRevolt', { rise, lAdm: f.lAdm, leg: c.axes.leg });
  const h = c.econ.hist, dTheta = h[3][0] - h[2][0], dWage = h[3][1] / h[0][1] - 1;
  if (ready('luddite') && dTheta >= LUDDITE && dWage <= 0.03) return open('luddite', { rise: 100 * dTheta, wage: 100 * dWage });
  if (ready('company') && m.company > 60 && c.econ.companyLoss >= 3) return open('company', { comp: m.company / 100, years: c.econ.companyLoss });
  if (ready('corruptionScandal') && f.iq < 0.55 && r.next() < 0.3 * (0.55 - f.iq) * (1 - censorship / 100) * (0.3 + 0.7 * c.axes.lib))
    return open('corruptionScandal', { iq: f.iq, cens: censorship });
  const rel = c.gdpPerCap / s.world.global.yFrontier, take = treasury(c);
  if (ready('middleIncome') && s.world.global.front >= 4.5 && c.era >= 2 && c.era <= 4 && rel > 0.15 && rel < 0.4 && capability(c) < 0.85 && r.next() < 0.05) return open('middleIncome', { rel: 100 * rel, literacy: 100 * c.demo.literacy });
  if (cash && ready('informalSpiral') && s.world.global.conference >= 0 && c.era >= 1 && take < 13 && money.informal > 0.38 && r.next() < 0.1) return open('informalSpiral', { informal: 100 * money.informal, take });
  // Doc 5 e doc 3, só com o mundo na Era 3 em diante: antes, mudariam o que já está calibrado
  const g = s.world.global, front = g.front;
  if (front >= 3) {
    const old = elderly(c), choke = abroad?.choke.get(c.id);
    if (ready('ecoCatastrophe') && front >= 4 && r.next() < 0.004 * (1 + front - 4) * (0.6 + c.demo.urban)) return open('ecoCatastrophe', { cost: 1 + 2 * r.next() });
    if (choke && ready('chokepoint')) return open('chokepoint', { other: choke.other, dep: 100 * choke.dep });
    if (ready('generalStrike') && c.era >= 3 && p.groups.SIN.loy < 0.68 && (x.u > 0.1 || c.mon.pi > 0.07 || c.econ.hist[3][1] / c.econ.hist[0][1] <= 1.01) && r.next() < 0.12 + 0.002 * c.policy.rates.unions) return open('generalStrike', { loy: p.groups.SIN.loy, unemp: 100 * x.u, pi: 100 * c.mon.pi });
    if (ready('constitutionalImpasse') && democracy && c.era >= 3 && icn(c) > 30 && (c.debtPct > 80 || p.psi.v > 0.35) && r.next() < 0.08) return open('constitutionalImpasse', { icn: icn(c), psi: p.psi.v });
    if (ready('housingCrisis') && S.housing > 0.75 && r.next() < 0.15) return open('housingCrisis', { housing: S.housing });
    if (ready('demographicWinter') && S.lowTfr >= 5 && old > 0.27) return open('demographicWinter', { tfr: c.demo.tfr, old: 100 * old });
    if (ready('pensionLock') && old > 0.24 && c.debtPct > 85 && c.policy.rates.transfers >= 7) return open('pensionLock', { old: 100 * old, debt: c.debtPct, age: medianVoter(c) });
    if (ready('diversionaryWar') && c.era >= 2 && p.psi.v > 0.5 && !democracy && !inAnyWar(c) && r.next() < 0.1) {
      const foe = s.world.countries.find((o) => o.pol && canWar(s, c, o, 'conquest').ok && odds(s, c, o) > 0.9);
      if (foe) return open('diversionaryWar', { other: foe.id, psi: p.psi.v });
    }
  }
  if (!abroad) return;
  const refugees = abroad.refugees[c.id], war = abroad.tradeWars.get(c.id);
  if (ready('refugeeWave') && refugees >= REFUGEES) return open('refugeeWave', { refugees: 100 * refugees });
  if (ready('tradeWar') && war && (c.id === s.playerId || r.next() < P_TRADE_WAR)) return open('tradeWar', { other: war.other, dep: 100 * war.dep, own: +war.own });
}

/** Custo militar colonial (B1) como fração do exército: a parte da população do império que está nas colônias. */
const K_COST = 0.5;
/** Lucro da companhia: fatia do PIB mercantil, sujeita às safras das colônias (modelo Bengal 1770). */
const K_PROFIT = 0.3;

/** Anual: conta os anos seguidos em que o custo militar colonial supera o lucro da companhia, ou em que o império dá prejuízo ao Tesouro. */
export function yearCompany(s: GameState, c: Country) {
  const cols = coloniesOf(s.world, c.id).filter((o) => o.colonyType); // protetorado se governa pelo Estado, não pela companhia
  if (!cols.length || c.econ.comp <= 0) return void (c.econ.companyLoss = 0);
  const colPop = cols.reduce((a, o) => a + o.pop, 0);
  const harvest = cols.reduce((a, o) => a + 0.6 + (0.6 * signals(o).harvest) / 100, 0) / cols.length;
  const m = signals(c);
  const cost = K_COST * c.policy.rates.army * (colPop / (colPop + c.pop));
  const profit = K_PROFIT * (m.company / 100) * m.merc * harvest;
  c.econ.companyLoss = cost > profit || netEmpire(c) < -0.3 ? c.econ.companyLoss + 1 : 0;
}
