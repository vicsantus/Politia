// Transição socialista (doc 8): quatro fases e duas saídas sobre o modo PLAN de plan.ts. Medidas físicas (pisos, EROI, saturação, tempo livre),
// escassez, tesoura e o que cada estado muda no resto da economia. Equações e design: docs/pesquisa/equacoes/transicao-8a.md.
import { sabot, type Ctx } from '../unlock.ts';
import { collect, fillHistory, RATION_YEARS, strain } from '../systems/state.ts';
import type { Country, SocialistWay, WayExit, WayPhase, World } from '../types.ts';
import { thirst } from './oil.ts';
import { coalAccess, applyTfp } from './organic.ts';
import { activatePlan, deactivatePlan } from './plan.ts';
import { keepGap } from './sfc.ts';

const clip = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));

// ── Em que estado o país está ─────────────────────────────────────

/**
 * Fase 3 em diante: sem dinheiro para o consumo. Não há imposto, transferência, déficit nem dívida interna: o Estado vive das deduções do trabalho, e o
 * que os serviços não usam vira investimento (state.ts).
 */
export const moneyless = (c: Country) => (c.econ.way?.phase ?? 0) >= 3;
/** Parte vendida a preço livre no preço duplo. */
export const marketShare = (c: Country) => (c.econ.way?.exit === 'dual' ? c.econ.way.market : 0);
/** Comércio que sobra: o monopólio estatal corta à metade, o preço duplo o devolve aos poucos, e a autogestão perde pouco. */
export const wayTrade = (c: Country) => (c.econ.plan ? 0.5 + 0.5 * marketShare(c) : c.econ.way?.exit === 'self' ? 0.85 : 1);
/** Quanto a transição comprime o Gini. */
export function wayGini(c: Country): number {
  const w = c.econ.way;
  if (!w) return c.econ.plan ? 0.1 : 0;
  if (w.exit === 'self') return 0.05;
  if (w.exit === 'dual') return 0.1 * (1 - 1.4 * w.market);
  return w.phase === 1 ? 0.04 * w.heights : [0.1, 0.16, 0.2][w.phase - 2];
}

// ── Escassez ──────────────────────────────────────────────────────

/** Erro que sobra na primeira conta do plano, e as rodadas a mais que uma rede inteira permite: cada uma corta o erro à metade (doc 8, E = A^k·E0). */
const ERROR = 0.35, ROUNDS = 4;
/** Quadros técnicos de uma economia normal. */
const TECHS = 0.8;
/** Escassez do plano: erro de cálculo, capacidade escondida e falta de técnicos. O preço livre a dissolve. */
export const planShort = (w: SocialistWay) => (ERROR * 2 ** (-ROUNDS * w.net) + w.ratchet + 0.25 * Math.max(0, TECHS - w.techs)) * (1 - w.market);
/** Capacidade que a fábrica esconde: a meta de amanhã sai do resultado de hoje (efeito catraca). */
const ratchetGoal = (w: SocialistWay) => (0.05 + 0.25 * w.nomen * (1 - 0.6 * w.net)) * (w.councils ? 0.5 : 1);
/** Produto que a escassez tira, e o máximo que um plano melhor devolve (design). */
const LOSS = 0.6, REGAIN = 0.09;
/** O que a transição faz com o produto da fábrica: 1 no dia em que o plano começa. */
export function wayFactory(c: Country): number {
  const w = c.econ.way;
  if (!w) return 1;
  return (1 - (c.econ.plan ? clip(LOSS * (w.short - w.short0), -REGAIN, 0.4) : 0)) * (1 - 0.3 * Math.max(0, TECHS - w.techs));
}
/** Tesoura a partir da qual o campo guarda a safra, e a que abre a crise (URSS, 1923: 3 para 1). */
const HOLD = 1.8;
export const SCISSORS = 3;
/** Safra que chega à cidade: com a fábrica cara, o camponês planta para si. */
export const wayFarm = (c: Country) => 1 - 0.18 * clip(((c.econ.way?.scissors ?? 1) - HOLD) / (SCISSORS - HOLD), 0, 1.3);

// ── Medidas no lugar do PIB ───────────────────────────────────────

/** Energia que o COMECON põe em comum: as bacias e as jazidas dos membros. */
const pool = (w: World) => {
  const all = w.countries.filter((c) => c.econ.way?.comecon);
  if (!all.length) return 0;
  let oil = 0, mine = 0;
  for (const p of w.provinces) if (p.oil > 0) (oil += p.oil), w.countries[p.owner]?.econ.way?.comecon && (mine += p.oil);
  return clip(0.6 * (all.reduce((t, c) => t + c.coal, 0) / all.length) + (oil ? (3 * mine) / oil : 0));
};
/** Energia entregue por energia gasta. Abaixo de 5 o excedente desaba; o sistema de saúde e a indústria pedem 7 a 11 (doc 8). */
export function eroi(w: World, c: Country): number {
  const e = c.econ;
  return 3 + 3 * coalAccess(c) + 2 * clip(e.rent / 10) + (e.way?.comecon ? 1.5 * pool(w) : 0) + 2 * clip(c.policy.rates.energy / 2) + (c.era >= 6 ? 3.5 * (0.5 + 0.5 * e.inst) : 0) - 2.5 * thirst(c) * Math.max(0, w.global.oil - 1);
}
export type Floor = 'income' | 'health' | 'school' | 'home' | 'supply';
/** Renda por pessoa depois do que as filas comem. */
const real = (c: Country) => c.gdpPerCap * (1 - 0.5 * (c.econ.way?.short ?? 0));
/** Os pisos de vida decente (DLS), cada um de 0 a 1. */
export const floors = (c: Country): Record<Floor, number> => ({
  income: clip(real(c) / 7500),
  health: clip(c.demo.e0 / 68),
  school: clip(c.demo.literacy / 0.85),
  home: clip((1 - c.soc.housing) / 0.55),
  supply: clip((1 - (c.econ.way?.short ?? 0)) / 0.85),
});
/** Cobertura dos pisos: vale o pior deles. */
export const dls = (c: Country) => Math.min(...Object.values(floors(c)));
/** Renda em que a maioria dos bens passa da procura saturada (design). */
const PLENTY = 30000;
export const saturation = (c: Country) => clip((real(c) / PLENTY) * (0.7 + 0.3 * (c.econ.way?.net ?? 0)) * (dls(c) >= 1 ? 1 : 0.7), 0, 3);
/** Horas livres por semana a mais que a jornada de 40. É a medida da fase 4. */
export const freeTime = (w: World, c: Country) => clip(40 * (1 - 1 / Math.max(1, saturation(c) * (1 + 0.4 * c.econ.inst) * (eroi(w, c) / 7))), 0, 32);

// ── Entrar, avançar e sair ────────────────────────────────────────

const emptyWay = (year: number): SocialistWay => ({ phase: 1, exit: null, since: year, heights: 0.35, techs: TECHS, scissors: 1, net: 0, nomen: 0.2, ratchet: 0, short: 0, short0: 0, overhang: 0, market: 0, councils: false, comecon: false });
/** O plano começa na própria escassez: o produto não salta no dia em que ele entra em vigor. */
export function settlePlan(w: SocialistWay) {
  w.ratchet = ratchetGoal(w);
  w.short = w.short0 = planShort(w);
}
/** Quem já tem plano, em 1950 ou num save antigo: a fase 2 com tudo parado. */
export function matureWay(year: number): SocialistWay {
  const w: SocialistWay = { ...emptyWay(year), phase: 2, heights: 0.9, nomen: 0.45, overhang: 0.05 };
  settlePlan(w);
  return w;
}

/** Fase 1: bancos, energia e grandes fábricas passam ao Estado, e o latifúndio é dividido. O capital foge, e com ele de 32% a 52% dos técnicos. */
export function rupture(s: Ctx, c: Country) {
  const w = (c.econ.way = emptyWay(s.year));
  w.techs = clip(0.5 + 0.15 * (c.pol?.groups.IE.loy ?? 0.5), 0.48, 0.68);
  c.sfc.res *= 0.65;
  c.econ.kMerc *= 0.85;
  c.privest = clip(c.privest - 0.4);
  collect(s, c);
}

/** O que só existe com dinheiro. */
export const CASH = ['land', 'tithe', 'customs', 'excise', 'income', 'payroll', 'corp', 'lvt', 'wealth', 'vat', 'transfers', 'jobless', 'audit', 'minWage'] as const;
/** O dinheiro volta, e com ele os impostos e as transferências de antes. */
function remint(c: Country) {
  Object.assign(c.policy.rates, c.econ.way!.shelf);
  delete c.econ.way!.shelf;
  c.mon.pi = 0.04;
}

/** Leva o país a uma fase, para a frente ou para trás. */
export function setPhase(s: Ctx, c: Country, phase: WayPhase) {
  const w = c.econ.way!, was = w.phase;
  if (w.exit === 'self') w.overhang = 0; // na autogestão ele media os vícios dela, e não dinheiro parado
  w.exit = null;
  w.market = 0;
  if (phase >= 2 && !c.econ.plan) activatePlan(s, c);
  if (phase === 1 && c.econ.plan) deactivatePlan(s, c), (w.short = w.short0 = 0);
  // Sem mexer no hiato: a conta do Estado muda inteira num dia, e isso não é recessão nem euforia
  keepGap(s, c, () => switchCash(s, c, phase, was));
  fillHistory(c); // a troca de regime não é alta de imposto
}
/** Abole o dinheiro, ou o traz de volta, conforme a fase. */
function switchCash(s: Ctx, c: Country, phase: WayPhase, was: WayPhase) {
  const w = c.econ.way!;
  w.phase = phase;
  w.since = s.year;
  if (phase >= 3 && was < 3) {
    // Sem dinheiro não há imposto nem dívida na própria moeda. O credor de dentro perde tudo, e o de fora não esquece
    w.shelf = Object.fromEntries(CASH.map((k) => [k, c.policy.rates[k]]));
    for (const k of CASH) c.policy.rates[k] = 0;
    c.policy.rates.farmQuota = 0; // sem preço não há tesoura, e a cota renderia de graça
    if (c.debtPct > 1) (c.phiCred = clip(c.phiCred - 0.25)), (c.fiscal.rationUntil = s.year + RATION_YEARS);
    c.debtPct *= c.mon.fx;
    w.overhang = c.mon.pi = c.sfc.cash = 0;
    c.policy.subsidy = false; // o pão já é gratuito
    c.mil.finance = 'bonds'; // nem imposto de guerra nem emissão
  } else if (phase < 3 && was >= 3) remint(c);
  collect(s, c);
}

/** Abre uma saída. Na autogestão as fábricas são dos operários e competem; no preço duplo a cota segue tabelada, e o resto vai ao mercado. */
export function takeExit(s: Ctx, c: Country, exit: WayExit) {
  const w = c.econ.way!;
  if (moneyless(c)) setPhase(s, c, 2);
  // Como em setPhase: a conta do Estado muda num dia, e o hiato fica onde estava
  keepGap(s, c, () => {
    w.phase = 2;
    if (exit === 'self' && c.econ.plan) deactivatePlan(s, c), burst(c, 0.5);
    if (exit === 'dual' && !c.econ.plan) activatePlan(s, c);
    Object.assign(w, { exit, since: s.year, market: exit === 'dual' ? 0.15 : 0, comecon: exit === 'dual' && w.comecon });
    if (exit === 'self') w.short = w.short0 = w.overhang = c.policy.rates.farmQuota = 0;
    collect(s, c);
  });
  fillHistory(c);
}

/** O dinheiro que as filas represaram corre atrás do que há (URSS, 1988 a 1991). `f`: quanto dele sai de uma vez. */
function burst(c: Country, f: number) {
  const { overhang } = c.econ.way!;
  c.mon.pi += 1.2 * f * overhang;
  c.mon.trend += 0.5 * f * overhang;
  c.mon.cred = clip(c.mon.cred - 0.4 * f * overhang, 0.05);
}
/** Volta ao mercado. */
export function leaveWay(s: Ctx, c: Country) {
  if (moneyless(c)) setPhase(s, c, 2);
  if (c.econ.plan) deactivatePlan(s, c);
  if (!c.econ.way) return;
  if (c.econ.way.exit !== 'self') burst(c, 1);
  c.econ.aInd *= wayFactory(c); // os técnicos que faltam não voltam no dia da mudança
  c.econ.way = null;
  c.policy.rates.farmQuota = c.policy.rates.planNet = 0;
  collect(s, c);
}

// ── O dia a dia ───────────────────────────────────────────────────

/** Anos em que a autogestão ainda rende, e depois dos quais pesa (Iugoslávia: 11,8% ao ano até 1965, desemprego de 16% em 1990). */
const BLOOM = 10;
const age = (c: Country, year: number) => year - c.econ.way!.since;
/** Autogestão: pressão dos salários sobre os preços (por ano), gente que a empresa não contrata e o que se importa a mais (% do PIB). */
export const wagePush = (c: Country) => (c.econ.way?.exit === 'self' ? 0.05 * c.econ.way.overhang : 0);
export const illyrian = (c: Country) => (c.econ.way?.exit === 'self' ? 0.08 * c.econ.way.overhang : 0);
export const selfImports = (c: Country) => (c.econ.way?.exit === 'self' ? 1.2 * c.econ.way.overhang : 0);

/** Trimestral, com a indústria. Na autogestão, `overhang` conta o quanto os vícios dela já amadureceram. */
export function quarterWay(c: Country, year: number) {
  const w = c.econ.way;
  if (!w) return;
  const r = c.policy.rates, up = (k: 'heights' | 'techs' | 'net' | 'nomen' | 'market', d: number) => (w[k] = clip(w[k] + d / 4));
  up('techs', w.techs < 1 ? 0.012 + 0.03 * clip(r.schools / 4) * c.demo.literacy : 0);
  if (w.phase === 1 && !w.exit) up('heights', 0.12 * c.cest * (0.5 + 0.5 * c.kcad) * (0.5 + 0.5 * w.techs) * (1 + (0.4 * r.farmQuota) / 100) * (sabot(c, 'GC') ? 0.5 : 1));
  const squeeze = w.exit === 'self' || w.phase >= 3 ? 0 : r.farmQuota / 100;
  w.scissors += 0.12 * (1 + 2.5 * squeeze * (1 - 0.3 * c.econ.theta) - w.scissors);
  if (w.exit === 'self') return void (w.overhang = clip((year - w.since - BLOOM / 2) / BLOOM));
  // Quem manda no plano não quer uma rede que mostre o que ele esconde (síndrome do OGAS)
  up('net', 0.035 * (r.planNet / 2) * (0.5 + 0.5 * c.demo.literacy) * (1 - 0.65 * w.nomen) - 0.01 * w.net);
  up('nomen', w.councils ? -0.02 - 0.02 * c.fiscal.iq : 0.02 * c.axes.part * (1 - c.axes.lib) - 0.01 * c.fiscal.iq);
  if (!c.econ.plan) return;
  if (w.exit === 'dual') up('market', 0.015 + 0.025 * c.axes.lib + 0.02 * Math.min(1, 2 * c.econ.open));
  w.ratchet += 0.05 * (ratchetGoal(w) - w.ratchet);
  w.short += 0.25 * (clip(planShort(w) + strain(c)) - w.short);
  if (w.phase === 2) w.overhang = clip(w.overhang + (0.05 * Math.max(0, w.short - 0.1) - 0.04 * w.overhang * (w.exit ? 2 : 1)) / 4);
}

/** Investimento e gente para a fábrica que a cota do campo paga (Preobrajenski). */
export const primitive = (c: Country) => 1 + (0.25 * (c.econ.way ? c.policy.rates.farmQuota : 0)) / 100;

/** Janeiro: a produtividade que cada fase dá ou tira. Devolve true quando o mercado engoliu o plano (capitalismo de Estado). */
export function yearWay(c: Country, year: number): boolean {
  const w = c.econ.way;
  if (!w) return false;
  const councils = w.councils ? 0.002 : 0;
  if (w.exit === 'self') applyTfp(c, 0.012 - 0.018 * w.overhang + councils, false);
  else if (w.exit === 'dual') applyTfp(c, 0.012 * w.market * (1 - 0.5 * w.market) + councils, false);
  else if (w.phase >= 3) c.econ.plan!.a *= 1 + (w.councils ? 0.004 + 0.014 * w.net : 0.004 * w.net - 0.008); // a automação rende com quem a discuta; sem conselhos ninguém propõe nada novo
  if (w.exit === 'dual') c.econ.plan!.a *= 1 + 0.012 * w.market;
  return w.exit === 'dual' && w.market >= 0.75 && age(c, year) >= 5;
}
