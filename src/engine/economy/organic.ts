// Economia orgânica da Era 0 (doc 9 B1). Equações e design: docs/pesquisa/equacoes/economia-era0.md.
import { normal, range, type Rng } from '../rng.ts';
import type { Archetype, ColonyType, Country, Province } from '../types.ts';

export const ALPHA = 0.35;
const BETA_M = 0.015;
/** Salário de equilíbrio malthusiano em WR_bb (design): freio preventivo mais forte onde há alfabetização (padrão de Hajnal). */
const wS = (c: Country) => 0.85 + c.demo.literacy;
const G_AGR = 0.001;
const G_MAN = 0.002;
const DELTA_H = 0.03;
const BARE = 730; // cesta bare-bones, US$ PPC 2021/ano (A3)

/** Partida por tipo (design): fração agrária do PIB, proto-indústria rural (fração do trabalho), K_merc/Y, comércio/PIB. */
type Kind = Archetype | ColonyType;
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
export const kindOf = (c: Country): Kind => c.colonyType ?? c.archetype;

export const gdp = (c: Country) => c.econ.yAgr + c.econ.yMan + c.econ.yMerc;
const rMerc = (c: Country, coastal: boolean) => 0.08 * (1 + (coastal ? 0.3 * c.econ.merc : 0));

/** Recalcula produção, PIB/cap e salário a partir dos estoques. Reajusta a dívida/PIB ao novo PIB. */
export function output(c: Country, coastal: boolean) {
  const e = c.econ;
  const before = gdp(c);
  const la = c.pop * e.agrLabor;
  const trend = e.aAgr * e.x ** ALPHA * la ** (1 - ALPHA);
  e.yAgr = trend * e.harvest;
  e.yMan = e.aMan * (1 + e.hArt) * (c.pop - la);
  e.yMerc = rMerc(c, coastal) * e.kMerc;
  const y = gdp(c);
  c.gdpPerCap = y / c.pop;
  if (before > 0) c.debtPct *= before / y;
  // Salário = produto marginal agrário; com subsídio do pão a quebra de safra pesa metade no salário real
  const h = c.policy.subsidy && e.harvest < 1 ? Math.sqrt(e.harvest) : e.harvest;
  c.wageRatio = (e.kappa * (1 - ALPHA) * trend * h) / la / BARE;
}

/** Calibra produtividades para o estado nascer com o PIB/cap e o WR sorteados (B5.1). */
export function initEconomy(c: Country, provinces: Province[], coastal: boolean, comp: number, merc: number, bFin: number) {
  const s = START[kindOf(c)];
  const Y = c.gdpPerCap * c.pop;
  const x = provinces.reduce((sum, p) => (p.owner === c.id ? sum + p.arable + 0.2 : sum), 0);
  const agrLabor = Math.min(0.97, Math.max(0.1, 1 - c.demo.urban - s.proto));
  const la = c.pop * agrLabor;
  const hArt = (0.012 * c.gguild * (1 - 0.5 * c.gguild)) / DELTA_H; // estado estacionário
  c.econ = { x, aAgr: 0, aMan: 0, agrLabor, kMerc: 0, hArt, kappa: 0, yAgr: 0, yMan: 0, yMerc: 0, harvest: 1, merc, comp, bFin, open: s.open, companyLoss: 0 };
  const yAgr = s.sAgr * Y;
  c.econ.kMerc = Math.min(s.kY * Y, (0.5 * (1 - s.sAgr) * Y) / rMerc(c, coastal));
  const yMan = Y - yAgr - rMerc(c, coastal) * c.econ.kMerc;
  c.econ.aAgr = yAgr / (x ** ALPHA * la ** (1 - ALPHA));
  c.econ.aMan = yMan / ((1 + hArt) * (c.pop - la));
  c.econ.kappa = (c.wageRatio * BARE) / ((1 - ALPHA) * yAgr / la);
  output(c, coastal);
}

/** Trimestral: produtividade, guildas (efeito duplo) e capital mercantil. */
export function quarterEconomy(c: Country, coastal: boolean) {
  const e = c.econ;
  const g = c.gguild;
  e.aAgr *= 1 + G_AGR / 4;
  e.aMan *= 1 + (G_MAN * (1 - 0.65 * g)) / 4;
  e.hArt += (0.012 * g * (1 - 0.5 * g) - DELTA_H * e.hArt) / 4;
  e.kMerc += (0.25 * e.yMerc - 0.02 * e.kMerc) / 4;
  output(c, coastal);
}

/** Efeito do líder na PTF (A6, image142): multiplica as duas produtividades. Antes de yearEconomy, que recalcula a produção. */
export function applyTfp(c: Country, dg: number) {
  c.econ.aAgr *= 1 + dg;
  c.econ.aMan *= 1 + dg;
}

/** Anual: safra, malthusiano e reescala das províncias. Devolve a mortalidade de choque (fome) do ano. */
export function yearEconomy(c: Country, provinces: Province[], coastal: boolean, r: Rng): number {
  const e = c.econ;
  let h = Math.exp(0.06 * normal(r));
  if (r.next() < 0.04) h *= range(r, 0.7, 0.85);
  e.harvest = h;
  output(c, coastal);
  const famine = h < 0.8 && c.wageRatio < 1 ? range(r, 0.015, 0.04) * (c.policy.subsidy ? 0.5 : 1) : 0;
  const g = BETA_M * Math.log(c.wageRatio / wS(c)) - famine;
  c.pop *= 1 + g;
  for (const p of provinces) if (p.owner === c.id) p.pop *= 1 + g;
  output(c, coastal);
  return famine;
}
