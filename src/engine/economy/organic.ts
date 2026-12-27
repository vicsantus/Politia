// Economia orgânica da Era 0 (doc 9 B1). Equações e design: docs/pesquisa/equacoes/economia-era0.md.
import { normal, range, type Rng } from '../rng.ts';
import { skillMods } from '../systems/skills.ts';
import type { Archetype1771, ColonyType, Country, Province } from '../types.ts';
import { THETA2 } from './limits.ts';
import { planOutput } from './plan.ts';
import { wayFactory, wayFarm, wayTrade } from './planned.ts';

export const ALPHA = 0.35;
const G_AGR = 0.001;
/**
 * Agronomia (design): o governo que banca escola de verdade leva o conhecimento útil à lavoura, e a produtividade do campo sobe até isto a mais por ano, antes
 * do vapor. É como o jogador aumenta o salário e chega à decolagem. Começa com 0,5% do PIB em escolas e rende por inteiro com 1,5%. Só com a alfabetização na
 * conta, sem o gasto, o mundo inteiro enriquecia, e o D1 de 1900 caía de 91% para 57%.
 */
const G_SCHOOL = 0.025;
export const agronomy = (c: Country) => (c.era < 2 ? G_SCHOOL * Math.min(1, Math.max(0, c.policy.rates.schools - 0.5)) * c.demo.literacy * c.uknow : 0);
const G_MAN = 0.002;
const DELTA_H = 0.03;
const BARE = 730; // cesta bare-bones, US$ PPC 2021/ano (A3)

/** Partida por tipo (design): fração agrária do PIB, proto-indústria rural (fração do trabalho), K_merc/Y, comércio/PIB. */
type Kind = Archetype1771 | ColonyType;
const START: Record<Kind, { sAgr: number; proto: number; kY: number; open: number }> = {
  cidade: { sAgr: 0.2, proto: 0.1, kY: 1.2, open: 0.5 },
  maritimo: { sAgr: 0.45, proto: 0.12, kY: 0.8, open: 0.3 },
  continental: { sAgr: 0.65, proto: 0.06, kY: 0.2, open: 0.08 },
  agrario: { sAgr: 0.7, proto: 0.05, kY: 0.15, open: 0.12 },
  povoamento: { sAgr: 0.6, proto: 0.04, kY: 0.25, open: 0.25 },
  plantation: { sAgr: 0.6, proto: 0.02, kY: 0.2, open: 0.4 },
  extrativa: { sAgr: 0.5, proto: 0.02, kY: 0.15, open: 0.3 },
  entreposto: { sAgr: 0.3, proto: 0.04, kY: 0.6, open: 0.5 },
  colonia: { sAgr: 0.6, proto: 0.03, kY: 0.2, open: 0.3 },
  fronteira: { sAgr: 0.85, proto: 0.01, kY: 0, open: 0.03 },
};
const kindOf = (c: Country): Kind => c.colonyType ?? (c.archetype as Archetype1771);

/** Antes da decolagem (B2): sem θ, o produto e o salário são os da Era 0. */
export const NO_INDUSTRY = { theta: 0, aInd: 4500, yInd: 0, canals: 0, ga: 0, ga0: 0, patents: false, infant: false, hist: [], inst: 0, energy: 0, adapt: {}, adaptYear: [-1, -1, -1, -1], rent: 0, fund: 0, saving: false, thrift: 0 } satisfies Partial<Country['econ']>;
export const nascent = (c: Country) => c.econ.infant && c.econ.theta < THETA2;

/** PIB com a demanda no normal. As parcelas setoriais somam 100% deste, não do efetivo. */
export const potentialGdp = (c: Country) => c.econ.yAgr + c.econ.yMan + c.econ.yMerc + c.econ.yInd;
/** PIB efetivo: o potencial movido pelo hiato (sfc.ts). O gerador ainda não tem `sfc`. */
export const gdp = (c: Country) => potentialGdp(c) * (1 + (c.sfc?.gap ?? 0));
/** Abertura que sobra com os portos fechados. */
export const reach = (c: Country) => c.econ.open * (c.econ.closedPorts ? 0.15 : 1);
/** Comércio exterior / PIB de fato: portos fechados deixam 15%, o monopólio estatal da planificação corta à metade, e as habilidades ampliam. */
export const openness = (c: Country) => reach(c) * wayTrade(c) * (1 + skillMods(c).trade);
const rMerc = (c: Country, coastal: boolean) => 0.08 * (1 + (coastal ? 0.3 * c.econ.merc : 0));

/** Com subsídio do pão a quebra de safra pesa metade no salário real. */
const harvestPull = (c: Country) => (c.policy.subsidy && c.econ.harvest < 1 ? Math.sqrt(c.econ.harvest) : c.econ.harvest);
/** Salário sem o choque de safra do ano. */
export const wageBase = (c: Country) => c.wageRatio / harvestPull(c);

/** Carvão acessível: a bacia do país, o que canais e ferrovias alcançam e, da Era 3 em diante, a energia importada. */
export const coalAccess = (c: Country) => Math.min(1, c.coal + 0.4 * c.econ.canals + c.econ.energy);

/** Estoques guardados em % do PIB. */
const STOCKS = ['cash', 'res', 'ext', 'credit', 'trend', 'remit', 'ca', 'nx'] as const;

/** Recalcula produção, PIB/cap e salário a partir dos estoques. É o único ponto que reajusta ao novo PIB o que é medido em % dele. */
export function output(c: Country, coastal: boolean, gap?: number) {
  const e = c.econ;
  const before = gdp(c);
  if (gap !== undefined) c.sfc.gap = gap;
  // A indústria tira gente do campo e dos ofícios por igual: lAgr + lMan + lInd = pop.
  // A ordem dos parênteses mantém o resultado idêntico ao da Era 0 com θ = 0 e ga = ga0.
  const la0 = c.pop * e.agrLabor, la = la0 * (1 - e.theta);
  // Guerra: quem está em armas não produz, e o palco do combate perde parte da produção. O salário divide o que sobra por todos
  const civ = 1 - 0.85 * c.mil.mob, keep = 1 - c.mil.warDmg;
  const x = e.x * ((1 + e.ga) / (1 + e.ga0));
  const trend = e.aAgr * x ** ALPHA * (la * civ) ** (1 - ALPHA) * (1 + 0.15 * e.enclosure) * keep;
  e.yAgr = trend * e.harvest * (e.way ? wayFarm(c) : 1);
  e.yMan = e.aMan * (1 + e.hArt) * (c.pop - la0) * (1 - e.theta) * civ * keep;
  e.yMerc = rMerc(c, coastal) * e.kMerc * keep;
  e.yInd = (e.plan ? planOutput(c) : e.theta * c.pop * e.aInd) * civ * keep * (e.way ? wayFactory(c) : 1);
  const y = gdp(c);
  c.gdpPerCap = y / c.pop;
  if (before > 0) {
    c.debtPct *= before / y;
    if (c.sfc) for (const k of STOCKS) c.sfc[k] *= before / y;
    e.fund *= before / y;
  }
  // Salário = produto marginal agrário; a tarifa da indústria nascente encarece o consumo em 5%. Quem perde a terra comum
  // não fica com o ganho do cercamento: a renda vai para o dono, e o salário cai até 5%
  c.wageRatio = ((e.kappa * (1 - ALPHA) * trend * harvestPull(c)) / la / BARE) * (nascent(c) ? 0.95 : 1) * ((1 - 0.05 * e.enclosure) / (1 + 0.15 * e.enclosure));
}

/** Partida de quem já tem fábricas (1950): parcela do campo no PIB, trabalho no campo entre os de fora da fábrica, θ, produto por operário, K_merc/Y, comércio/PIB e terra cercada. */
export interface Industrial { sAgr: number; agrLabor: number; theta: number; aInd: number; kY: number; open: number; enclosure: number }
/** Calibra produtividades para o estado nascer com o PIB/cap e o WR sorteados (B5.1). Sem `at`, a partida é a da Era 0. */
export function initEconomy(c: Country, provinces: Province[], coastal: boolean, comp: number, merc: number, bFin: number, at?: Industrial) {
  const s = at ?? START[kindOf(c)], theta = at?.theta ?? 0, enclosure = at?.enclosure ?? 0;
  const Y = c.gdpPerCap * c.pop;
  const x = provinces.reduce((sum, p) => (p.owner === c.id ? sum + p.arable + 0.2 : sum), 0);
  const agrLabor = at?.agrLabor ?? Math.min(0.97, Math.max(0.1, 1 - c.demo.urban - START[kindOf(c)].proto));
  const la = c.pop * agrLabor * (1 - theta);
  const hArt = (0.012 * c.gguild * (1 - 0.5 * c.gguild)) / DELTA_H; // estado estacionário
  c.econ = { x, aAgr: 0, aMan: 0, agrLabor, kMerc: 0, hArt, kappa: 0, yAgr: 0, yMan: 0, yMerc: 0, harvest: 1, merc, comp, bFin, open: s.open, enclosure, enclosing: 'free', companyLoss: 0, serfdom: false, closedPorts: false, plan: null, way: null, ...structuredClone(NO_INDUSTRY) };
  const yAgr = s.sAgr * Y;
  c.econ.kMerc = Math.min(s.kY * Y, (0.5 * (1 - s.sAgr) * Y) / rMerc(c, coastal));
  const yMan = Y - yAgr - rMerc(c, coastal) * c.econ.kMerc - (at ? theta * c.pop * at.aInd : 0);
  c.econ.aAgr = yAgr / (x ** ALPHA * la ** (1 - ALPHA)) / (1 + 0.15 * enclosure);
  c.econ.aMan = yMan / ((1 + hArt) * (c.pop - c.pop * agrLabor) * (1 - theta));
  if (at) Object.assign(c.econ, { theta, aInd: at.aInd });
  c.econ.kappa = ((c.wageRatio * BARE) / ((1 - ALPHA) * yAgr / la)) * ((1 + 0.15 * enclosure) / (1 - 0.05 * enclosure));
  output(c, coastal);
}

/** Trimestral: produtividade, guildas (efeito duplo) e capital mercantil. */
export function quarterEconomy(c: Country, coastal: boolean) {
  const e = c.econ;
  const g = c.gguild;
  e.aAgr *= 1 + (G_AGR + agronomy(c)) / 4;
  e.aMan *= 1 + (G_MAN * (1 - 0.65 * g)) / 4;
  e.hArt += (0.012 * g * (1 - 0.5 * g) - DELTA_H * e.hArt) / 4;
  e.kMerc += (0.25 * e.yMerc - 0.02 * e.kMerc) / 4;
  output(c, coastal);
}

/** Muda a PTF (efeito do líder: A6, image142): multiplica as produtividades. Antes de yearEconomy, que recalcula a produção. `farm` falso poupa a terra. */
export function applyTfp(c: Country, dg: number, farm = true) {
  if (farm) c.econ.aAgr *= 1 + dg;
  c.econ.aMan *= 1 + dg;
  c.econ.aInd *= 1 + dg;
}

/** Avanço anual da terra cercada: decreto, ou o comércio puxando sozinho (design). */
const enclosing = (c: Country) => ({ free: 0.01 * c.econ.open, promoted: 0.03, banned: 0 })[c.econ.enclosing];

/** Anual: cercamentos e safra. Devolve a mortalidade de choque (fome) do ano, que society.ts aplica à população. */
export function yearEconomy(c: Country, coastal: boolean, r: Rng): number {
  const e = c.econ;
  e.enclosure = Math.min(1, e.enclosure + enclosing(c));
  let h = Math.exp(0.06 * normal(r));
  if (r.next() < 0.04) h *= range(r, 0.7, 0.85);
  e.harvest = h;
  output(c, coastal);
  return h < 0.8 && c.wageRatio < 1 ? range(r, 0.015, 0.04) * (c.policy.subsidy ? 0.5 : 1) : 0;
}
