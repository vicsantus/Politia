// SFC das Eras 0 a 2 (doc 1 + doc 9 A2): crédito, demanda, desemprego, conta externa e reservas. Soberanos e colônias.
// Parcial de propósito: inflação, câmbio real, Phillips e o resto do doc 1 são da Fase 6 (docs/specs/adiado.md).
// Equações e design: docs/pesquisa/equacoes/sfc-3c.md. Tudo em % do PIB; fluxos por ano.
import { normCdf, normInv } from '../systems/classes.ts';
import { domesticBudget, inCivilWar, netReparations, netTribute, quarterFiscal, rationed, S_C, spending, treasury } from '../systems/state.ts';
import { gravity, trading, type Gravity } from '../systems/trade.ts';
import { modernity } from './eras.ts';
import { live, quarterMoney, quarterUnrest, squeeze } from './money.ts';
import { sovereign, type Ctx } from '../unlock.ts';
import type { Country, GameState } from '../types.ts';
import { THETA2 } from './limits.ts';
import { gdp, openness, output, potentialGdp } from './organic.ts';
import { illyrian, selfImports } from './planned.ts';

/** Propensão a consumir de C1 a C4 (doc 1; o 0,40 é design). */
const MPC = [0.65, 0.55, 0.4, 0.2];
/** Quanto a tendência do crédito e a demanda normal andam por trimestre rumo ao valor de hoje. */
const TREND = 0.06, LEARN = 1.5;
/** Juro da dívida externa (âncora dos Consols). */
const R_WORLD = 0.035;
/** Ouro e prata novos: 1% ao ano. */
const MINING = 1.0025;
/** Metal que a colônia nunca entrega, como parte da meta (design): abaixo disso os preços dela já pararam de reagir. */
const BACKED = 0.02;

const clip = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
const gold = (c: Country) => c.currency === 'GOLD';

/** Peso da demanda sobre o produto: quase nada num Reino Agrário, tudo na Era 2. */
const weight = (c: Country) => clip(c.econ.theta / THETA2 + 0.3 * c.econ.bFin);
const creditGoal = (c: Country) => 5 + 50 * c.econ.bFin + 45 * c.econ.theta + (c.centralBank ? 15 : 0);
/** Reservas que o país procura manter. */
export const reserveGoal = (c: Country) => 5 + 10 * c.econ.open + (c.centralBank ? 4 : 0) + (gold(c) ? 3 : 0);
/** Aperto por falta de metal, 0–1. */
const tightness = (c: Country) => (trading(c) ? clip(1 - c.sfc.res / (0.6 * reserveGoal(c))) : 0);
/** Juro doméstico. No Padrão-Ouro o aperto que defende a paridade pesa o dobro (regra do jogo). */
export const interest = (c: Country) => c.fiscal.rSov + (gold(c) ? 0.1 : 0.05) * tightness(c) + 0.04 * c.sfc.stress + squeeze(c);
/** Capital para a indústria, em anos de PIB: crédito, riqueza mercantil e o banco de fomento. */
export const capital = (c: Country) => c.sfc.credit / 100 + c.econ.kMerc / gdp(c) + (c.econ.infant ? 0.3 : 0);
/** Pressão cambial EMP, 0–1; quem flutua não defende paridade, e a falta de metal pesa menos da metade (image363; o déficit externo no lugar da sobrevalorização é design). */
export const pressure = (c: Country) =>
  sovereign(c)
    ? clip(0.45 * clip(-c.sfc.ca / 3.25) + (c.currency === 'FLOAT' ? 0.15 : 0.35) * tightness(c) + 0.2 * Math.max(0, (spending(c) - treasury(c)) / 100 - 0.05) * (gold(c) ? 2 : 1.5))
    : 0;

/** Propensão média a consumir: a de cada classe pesada pela renda dela (Lorenz da log-normal, A3). */
function propensity(c: Country): number {
  const sigma = Math.SQRT2 * normInv((c.demo.gini + 1) / 2), lnMed = Math.log(S_C * c.gdpPerCap) - (sigma * sigma) / 2;
  const L = [...c.classes.z.map((z) => normCdf((Math.log(z) - lnMed) / sigma - sigma)), 1];
  return L.reduce((t, v, k) => t + MPC[k] * (v - (L[k - 1] ?? 0)), 0);
}

/** Propensão a consumir de quem vive de transferência (design; doc 1: 2 a 3 vezes a média). */
const MPC_AID = 0.8;
/**
 * Multiplicador fiscal por regime (doc 1), contra o normal de 1. Vale para o que o déficit passa do costume, da Era 3 em diante: mais na recessão, menos
 * no aquecimento, com dívida acima de 60% e na economia aberta. Lê o hiato do trimestre passado, então a conta continua exata.
 */
function punch(c: Country): number {
  if (c.era < 3) return 1;
  const f = c.sfc;
  return clip(1 + (f.gap < -0.02 ? 0.5 : f.gap > 0.02 ? -0.4 : 0) - 0.8 * Math.max(0, c.debtPct / 100 - 0.6) - 0.3 * Math.max(0, 2 * openness(c) * f.access - 0.6), 0, 1.6);
}
/** Demanda com o produto no potencial e quanto dela acompanha o produto. O sistema é linear, então o hiato sai direto. */
function demand(s: Ctx, c: Country, dCredit: number): { D: number; slope: number } {
  const e = c.econ, f = c.sfc, sp = c.fiscal.spending, { T, G: all } = domesticBudget(c), debt = sp.debt;
  // Aposentadoria e seguro não compram nada: vão para quem gasta quase tudo
  const aid = sp.transfers + sp.jobless, G = all - debt - aid, deficit = G + aid + debt - T;
  const paid = deficit > 0 && rationed(s, c) ? Math.max(0, G - 0.5 * deficit) : G; // os atrasos não viram demanda
  const c1 = propensity(c);
  return {
    D: c1 * (100 - T + debt + f.remit) + MPC_AID * aid + 10 * e.bFin + 8 * e.theta + 0.5 * dCredit - 60 * interest(c) - 6 * f.stress + paid + f.nx + (punch(c) - 1) * (deficit - c.mon.stance),
    slope: Math.min(0.8, c1 * (1 - T / 100) + paid / 100),
  };
}

/** Proteção ao emprego, seguro generoso e mínimo acima de 55% da mediana seguram gente fora do trabalho (doc 1; design nos números). */
const rigidity = ({ policy: { rates: r } }: Country) => 0.02 * (r.epl / 100) + 0.025 * (r.jobless / 100) + 0.001 * Math.max(0, r.minWage - 55);
/** Meta do desemprego urbano: folga de Todaro, Okun (0,2 a 0,4) e bancos quebrados. */
function jobless(c: Country): number {
  const w = weight(c), f = c.sfc;
  return clip(
    (0.05 + 0.12 * w) * Math.max(0, 1 - c.soc.jobs / c.demo.urban) + ((0.2 + 0.2 * w) * Math.max(0, -f.gap)) / Math.max(0.15, c.demo.urban) + 0.22 * w * f.stress + rigidity(c) + illyrian(c),
    0, 0.45,
  );
}

/** Estado de partida parado: crédito, reservas e desemprego na meta. Não muda produto nem salário. Também na migração de saves. */
export function initSfc(s: Ctx, c: Country) {
  const f = (c.sfc = { gap: 0, norm: 0, credit: 0, trend: 0, stress: 0, cash: 0, res: 0, prev: [0, 0], ext: 0, nx: 0, ca: 0, u: 0, lolr: false, remit: 0, access: 1 });
  if (!trading(c)) return;
  f.credit = f.trend = creditGoal(c);
  f.res = reserveGoal(c);
  f.prev = [f.res, f.res];
  f.u = jobless(c);
  f.norm = demand(s, c, 0).D;
}

/**
 * Deixa o comércio correr `quarters` trimestres sem mover mais nada, até as reservas e as dívidas externas pararem, e põe na demanda normal o que sobrou de
 * fluxo. `hold` repõe a cada volta o que o gerador quer fixo. Para um mundo que nasce com o metal mal repartido (1950): sem isso, exportadores pobres nasceriam
 * à beira da parada súbita, e o dinheiro do hegêmona viraria um surto nos parceiros dele logo no primeiro ano.
 */
export function settleTrade(s: GameState, quarters: number, hold: () => void) {
  const all = s.world.countries.filter(trading);
  for (let i = 0; i < quarters; i++) hold(), trade(s, all);
  hold();
  for (const c of all) (c.sfc.prev = [c.sfc.res, c.sfc.res]), (c.sfc.norm = demand(s, c, 0).D);
}

/** Variação do crédito por ano. Na planificação o banco só acompanha a meta. */
function creditFlow(s: Ctx, c: Country): number {
  const f = c.sfc, b = c.econ.bFin, drift = 0.1 * (creditGoal(c) - f.credit);
  return c.econ.plan ? drift : drift + 170 * f.gap * b - (24 * f.stress * f.credit) / 50 - (rationed(s, c) ? 2.5 * b : 0);
}
/** Executa uma mudança de regime econômico sem mexer no hiato que a demanda pede: a demanda normal muda junto. */
export function keepGap(s: Ctx, c: Country, change: () => void) {
  const was = demand(s, c, creditFlow(s, c)), gap = (was.D - c.sfc.norm) / (1 - was.slope);
  change();
  const now = demand(s, c, creditFlow(s, c));
  c.sfc.norm = now.D - gap * (1 - now.slope);
}

/** Põe o hiato em zero: para saves cuja conta do Estado mudou de regra. */
export const restGap = (s: Ctx, c: Country) => void (c.sfc.norm = demand(s, c, creditFlow(s, c)).D);

/** Trimestral: Tesouro de todos, depois crédito, demanda e desemprego de cada soberano e colônia e, no fim, o comércio do mundo. Devolve os fluxos bilaterais. */
export function quarterSfc(s: GameState): Gravity {
  for (const c of s.world.countries) if (c.alive) quarterFiscal(s, c);
  const traders = s.world.countries.filter(trading), pace = TREND * (1 + LEARN * modernity(s.world.global));
  for (const c of traders) {
    const f = c.sfc, { T, G } = domesticBudget(c);
    quarterMoney(s.world, c, G - T, rationed(s, c));
    const dCredit = creditFlow(s, c);
    const { D, slope } = demand(s, c, dCredit);
    const gap = clip((D - f.norm) / 100 / (1 - slope), -0.12, 0.08); // faixa do doc 1
    // A demanda é medida contra a própria média recente: contra 1771, os industriais ficavam presos no teto
    // No Estado moderno o gasto cresce por décadas: as empresas aprendem a esperá-lo, e só a surpresa move o ciclo
    f.norm += pace * (D - f.norm);
    // A guerra civil tira 4% do produto. + 0: o JSON do save não guarda −0
    output(c, s.world.provinces[c.capital].coastal, clip(weight(c) * gap - (inCivilWar(c) ? 0.04 : 0), -0.12, 0.08) + 0);
    f.credit = Math.max(0, f.credit + dCredit / 4);
    // shortcut: média móvel no lugar do filtro HP do doc 1; trocar se o histórico de crédito por país passar a existir
    f.trend += TREND * (f.credit - f.trend);
    f.stress *= c.econ.plan ? 0 : 0.88;
    f.u += (0.35 - 0.15 * (c.policy.rates.epl / 100)) * (jobless(c) - f.u); // quem protege o emprego demite e contrata menos
    if (c.era >= 3) quarterUnrest(c);
  }
  return trade(s, traders);
}

/** Comércio e metal: todo saldo tem contrapartida, então as contas correntes e as dívidas externas do mundo somam zero. */
function trade(s: GameState, all: Country[]): Gravity {
  // A vantagem industrial é contra a média dos soberanos, como antes das colônias. Contra a média dos parceiros, as crises bancárias saíam da faixa
  const g = gravity(s), sov = all.filter(sovereign), mean = sum(sov.map((c) => c.econ.theta)) / sov.length, Y = all.map(gdp);
  all.forEach((c, i) => (c.sfc.access = g.access[i]));
  const volume = (c: Country) => openness(c) * c.sfc.access;
  const raw = all.map((c) => {
    const e = c.econ, f = c.sfc, tariff = (c.policy.rates.customs - c.policy.target.customs) / 40;
    const pull = 0.25 * (e.theta - mean) + (0.2 * (e.harvest - 1) * e.yAgr) / potentialGdp(c) + 0.15 * tariff - 0.6 * f.gap + 0.35 * (f.access - 1) - (live(c) ? 0.3 * (c.mon.reer - 1) : 0) - selfImports(c) / (100 * Math.max(0.05, volume(c)));
    // Hume: metal demais encarece o país, e de menos barateia. Abaixo da meta é em log, até o comércio virar: linear, as
    // cidades-estado sem indústria ficavam em zero para sempre
    // Enquanto Bretton Woods dura, o mundo quer a moeda da âncora, e não o ouro dela: o que sobra lá sai aos poucos (EUA, 1950 a 1971)
    const held = c.id === s.world.global.anchor && s.world.global.bretton >= 0;
    const goal = reserveGoal(c), prices = f.res > goal ? (held ? 0.03 : 0.3) * (f.res - goal) : 4 * Math.log(Math.max(0.02, f.res / goal));
    return 100 * volume(c) * (gold(c) ? 1.18 : 1) * pull - prices + 0.06 * f.ext;
  });
  // A sobra do mundo sai de todos na proporção do volume de comércio
  const excess = sum(raw.map((x, i) => x * Y[i])) / sum(all.map((c, i) => volume(c) * Y[i]));
  // Indenizações e tributo colonial, em dólares: a mesma quantia pesa diferente em cada PIB
  const rep = all.map((c, i) => (100 * (netReparations(s.world, c.id) + netTribute(s.world, c.id))) / Y[i]);
  const ca = all.map((c, i) => raw[i] - excess * volume(c) - R_WORLD * c.sfc.ext + c.sfc.remit + rep[i]);
  // Parte do déficit coberta por empréstimo; o resto sai em metal, até onde houver
  // A moeda da dependência é a da metrópole: o que o metal dela não paga, o mundo empresta contando com a metrópole (design; âncora: Colonial Stock Act, 1900)
  const loan = all.map((c, i) => {
    const own = rationed(s, c) ? 0 : clip((0.2 + 0.6 * c.phiCred) * (1 - c.sfc.stress) * (1 - tightness(c)));
    return c.col && ca[i] < 0 ? Math.max(own, 1 - (4 * Math.max(0, c.sfc.res - BACKED * reserveGoal(c))) / -ca[i]) : own;
  });
  const deficit = all.map((c, i) => Math.min(Math.max(0, -ca[i]), loan[i] < 1 ? (4 * c.sfc.res) / (1 - loan[i]) : Infinity) * Y[i]);
  const paid = sum(deficit), due = sum(ca.map((x, i) => Math.max(0, x) * Y[i]));
  const share = due > 0 ? paid / due : 0, lent = paid > 0 ? sum(deficit.map((d, i) => d * loan[i])) / paid : 0;
  all.forEach((c, i) => {
    const f = c.sfc, k = ca[i] < 0 ? loan[i] : lent;
    f.ca = ca[i] < 0 ? 0 - deficit[i] / Y[i] : ca[i] * share;
    f.nx = f.ca + R_WORLD * f.ext - f.remit - rep[i]; // a transferência não é venda: nem estimula quem paga, nem esfria quem recebe
    f.ext -= (k * f.ca) / 4;
    f.prev = [f.prev[1], f.res];
    f.res = Math.max(0, f.res + ((1 - k) * f.ca) / 4) * MINING;
  });
  return g;
}
