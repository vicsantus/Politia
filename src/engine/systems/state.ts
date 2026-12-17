// Tesouro e capacidade fiscal (doc 9 A1 + B1). Equações e design: docs/pesquisa/equacoes/fiscal-a1.md e economia-era0.md.
import { FISCAL_START, LEVER, DEFAULT_RATES, TAXES } from '../content/levers.ts';
import { range, type Rng } from '../rng.ts';
import { available, rateCap, type Ctx } from '../unlock.ts';
import type { Country, Tax } from '../types.ts';

const CHI: Record<Tax, number> = { land: 0.55, tithe: 0.3, customs: 0.25, excise: 0.35 };
const GAMMA: Record<Tax, number> = { land: 1.5, tithe: 1.0, customs: 0.8, excise: 1.2 };
export const S_C = 0.8; // consumo/PIB em 1771 (A3; valor cortado na imagem, design)
const ETA_CAD = 25; // design: η = 2,5 do doc dá ~250 anos, contra os 20–40 do texto
const DELTA_CAD = 0.005;
const DEFAULT_SHARE = 0.6; // serviço > 60% da receita → calote automático (2a)

export const lAdm = (c: Country) => 0.4 * c.cest + 0.35 * c.kcad + 0.25 * c.demo.literacy;

/** Base do tributo como fração do PIB. */
function base(c: Country, k: Tax): number {
  const e = c.econ;
  const agr = e.yAgr / (e.yAgr + e.yMan + e.yMerc);
  switch (k) {
    case 'land': return agr * (1 - 0.6 * c.privest);
    case 'tithe': return agr;
    case 'customs': return e.open * (1 + 0.5 * e.merc);
    case 'excise': return c.demo.urban * S_C;
  }
}

/** Receita efetiva em % do PIB (A1). */
export function revenueOf(s: Ctx, c: Country, k: Tax): number {
  if (!available(s, c, k).ok) return 0;
  const leak = CHI[k] * (1 - c.fiscal.lAdm) ** GAMMA[k];
  return c.policy.rates[k] * base(c, k) * (1 - leak);
}

/** Receita do Tesouro (sem o dízimo, que vai para a Igreja). */
export const treasury = (c: Country) => c.fiscal.revenue.land + c.fiscal.revenue.customs + c.fiscal.revenue.excise;
export const spending = (c: Country) => Object.values(c.fiscal.spending).reduce((a, b) => a + b, 0);

/** Prêmio de risco soberano (B1, image176) + 2 p.p. para dívida não consolidada (design). */
export function rSov(c: Country): number {
  const phi = c.phiCred, d = c.debtPct / 100;
  return 0.03 + 0.075 * (1 - phi) + 0.04 * Math.max(0, d - 0.8) * (1 - 0.7 * phi) + (c.fiscal.consolidated ? 0 : 0.02);
}

function collect(s: Ctx, c: Country) {
  const f = c.fiscal;
  f.lAdm = lAdm(c);
  for (const k of TAXES) f.revenue[k] = revenueOf(s, c, k);
  f.rSov = rSov(c);
  const sp = f.spending;
  sp.army = c.policy.rates.army;
  sp.cadastre = c.policy.rates.cadastre;
  sp.subsidy = c.policy.subsidy ? 100 * c.demo.urban * S_C * (0.05 + Math.max(0, 1 - c.econ.harvest)) : 0;
  sp.debt = f.coupon * c.debtPct;
}

/** Trimestral: arrecada, paga, financia o déficit e, se o serviço estrangular a receita, dá o calote. */
export function quarterFiscal(s: Ctx, c: Country) {
  collect(s, c);
  const f = c.fiscal;
  const deficit = spending(c) - treasury(c); // % do PIB por ano
  const quarter = deficit / 4;
  if (quarter > 0 && c.debtPct + quarter > 0) f.coupon = (f.coupon * c.debtPct + f.rSov * quarter) / (c.debtPct + quarter);
  c.debtPct = Math.max(0, c.debtPct + quarter);
  if (treasury(c) > 0 && f.spending.debt > DEFAULT_SHARE * treasury(c)) {
    // shortcut: calote automático até a crise fiscal da Coroa (2b) dar opções ao jogador e à IA
    c.debtPct *= 0.5;
    f.lastDefault = s.year;
    c.phiCred = Math.max(0, c.phiCred - 0.45);
    f.coupon = rSov(c);
    collect(s, c);
  }
}

/** Anual: Φ_cred (B1), cadastro (A1), juro médio rumo ao marginal e profundidade bancária. */
export function yearFiscal(c: Country) {
  const f = c.fiscal, e = c.econ, a = c.axes;
  // Meta em média geométrica (design): o produto puro leva a Grã-Bretanha a ~0,18, contra o invariante 3
  c.phiCred += 0.035 * (Math.cbrt(a.leg * a.lib * e.bFin) - c.phiCred);
  c.kcad = Math.min(1, Math.max(0, c.kcad + ETA_CAD * (c.policy.rates.cadastre / 100) * c.cest * (0.5 + 0.5 * c.demo.literacy) - DELTA_CAD * c.kcad));
  f.coupon += 0.05 * (f.rSov - f.coupon);
  const kY = e.kMerc / (e.yAgr + e.yMan + e.yMerc);
  e.bFin += 0.02 * (Math.min(0.9, 0.5 * kY + (c.centralBank ? 0.2 : 0)) - e.bFin);
}

/**
 * Tesouro de partida: alíquotas do arquétipo escaladas até a receita-alvo (maior se a dívida pesar),
 * exército no que sobra, dentro da faixa do arquétipo. Não nasce em bancarrota (Anexo 2).
 */
export function initFiscal(s: Ctx, c: Country, r: Rng) {
  const start = FISCAL_START[c.archetype];
  c.fiscal = {
    revenue: { land: 0, tithe: 0, customs: 0, excise: 0 },
    // Chefias (fronteira) não têm Tesouro: sem corte, sem déficit
    spending: { court: c.archetype === 'fronteira' ? 0 : c.archetype === 'cidade' ? 1 : 1.5, army: 0, cadastre: 0, subsidy: 0, debt: 0 },
    coupon: 0.025 + 0.05 * (1 - c.phiCred), // GB Φ 0,8 → 3,5% (âncora 3,3%); França Φ 0,2 → 6,5% (âncora 6,8%)
    rSov: 0,
    lAdm: lAdm(c),
    consolidated: c.centralBank,
    lastDefault: -1,
  };
  const rates = c.policy.rates;
  Object.assign(rates, DEFAULT_RATES[c.archetype]);
  collect(s, c);
  const target = Math.max(range(r, ...start.revenue), Math.min(14, (c.fiscal.coupon * c.debtPct) / 0.5));
  // Não nasce em bancarrota (Anexo 2): o serviço fica ≤ 50% da receita-alvo, abaixo do calote automático (60%)
  c.debtPct = Math.min(c.debtPct, Math.round((0.5 * target) / c.fiscal.coupon));
  const service = c.fiscal.coupon * c.debtPct;
  const now = treasury(c);
  if (now > 0) {
    const k = target / now;
    for (const t of ['land', 'customs', 'excise'] as const) rates[t] = Math.min(rateCap(c, t, LEVER[t].max), Math.round(rates[t] * k));
  }
  collect(s, c);
  const room = treasury(c) - c.fiscal.spending.court - service;
  rates.army = Math.round(2 * Math.min(start.army[1], Math.max(start.army[0], room))) / 2;
  collect(s, c);
}
