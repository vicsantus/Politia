// Tesouro e capacidade fiscal (doc 9 A1 + B1). Equações e design: docs/pesquisa/equacoes/fiscal-a1.md e economia-era0.md.
import { gdp, openness, potentialGdp } from '../economy/organic.ts';
import { live, tanzi } from '../economy/money.ts';
import { K_MIN, planSpending, planSurplus } from '../economy/plan.ts';
import { marketShare, moneyless } from '../economy/planned.ts';
import { DEFAULT_RATES, FISCAL_START, LEVER, MODERN_SPENDS, TAXES } from '../content/levers.ts';
import { range, type Rng } from '../rng.ts';
import { available, CEDULAR, coloniesOf, LAND_CAP, NO_CADASTRE, rateCap, sabot, sovereign, type Ctx } from '../unlock.ts';
import type { Archetype1771, Country, LeverId, MilState, ModernSpend, Policy, Tax, World } from '../types.ts';
import { skillMods } from './skills.ts';

const CHI: Record<Tax, number> = { land: 0.55, tithe: 0.3, customs: 0.25, excise: 0.35, income: 0.65, payroll: 0.4, corp: 0.5, lvt: 0.2, wealth: 0.85, vat: 0.45 };
const GAMMA: Record<Tax, number> = { land: 1.5, tithe: 1.0, customs: 0.8, excise: 1.2, income: 1.8, payroll: 1.4, corp: 1.3, lvt: 1.2, wealth: 0.6, vat: 1.6 };
/** Alíquota de receita máxima (doc 1, Laffer): a de um país avançado e a de um emergente. Os números do doc para lucro (22%) são efetivos; aqui a alíquota é legal. */
const PEAK: Partial<Record<Tax, [advanced: number, emerging: number]>> = { income: [63, 38], payroll: [48, 30], corp: [44, 32], lvt: [10, 8], wealth: [4, 2.5], vat: [34, 26] };
const laffer = (c: Country, k: Tax, rate: number) => {
  const p = PEAK[k];
  return p ? Math.max(0, 1 - rate / (2 * (p[1] + (p[0] - p[1]) * clip((c.cest - 0.35) / 0.35)))) : 1;
};
export const S_C = 0.8; // consumo/PIB em 1771 (A3; valor cortado na imagem, design)
const ETA_CAD = 25; // design: η = 2,5 do doc dá ~250 anos, contra os 20–40 do texto
const DELTA_CAD = 0.005;
/**
 * Contrabando (design): a base da alfândega encolhe quando a alíquota sobe acima da inicial e cresce quando ela cai.
 * Receita máxima em K/2 = 40%, o teto da alavanca. Sem isso, 40% rendia +47% sem custo nenhum para o jogador.
 */
const K_SMUGGLE = 80;
/** Teto do caixa do Tesouro, % do PIB (design): o que passa volta ao setor privado. Sem ele, o caixa ia a mais de 500%. */
export const CASH_MAX = 20;
const DEFAULT_SHARE = 0.6; // colônias e fronteiras: serviço > 60% da receita → calote automático
/** Anos de crédito racionado depois do calote (B1: 8–15 anos; igual à trava do calote e da consolidação). */
export const RATION_YEARS = 10;

const clip = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));

// Integridade e censura (Fase 4a): docs/pesquisa/equacoes/instituicoes-4a.md
/** Censura, 0–1. */
export const cens = (c: Country) => c.policy.rates.censorship / 100;
/** Censura acima (ou abaixo) do costume do país, −1 a 1: é ela que move os grupos e as massas. */
export const dCens = (c: Country) => (c.policy.rates.censorship - c.policy.target.censorship) / 100;
/** Guerra civil em curso. O gerador ainda não tem `soc`. */
export const inCivilWar = (c: Country) => (c.soc?.civilWarUntil ?? -1) >= 0;
/** Abre a guerra civil, ou muda o prazo da que já corre. */
export function startCivilWar(c: Country, t: number, months: number) {
  if (!inCivilWar(c)) c.soc.civilWarSince = t;
  c.soc.civilWarUntil = t + months;
}
/** Guerra contra outro Estado. */
export const inWar = (c: Country) => c.mil.ws !== null;
export const inAnyWar = (c: Country) => inCivilWar(c) || inWar(c);
/** Combate no próprio território. */
export const invaded = (w: World, id: number) => w.war.active.some((x) => x.theater.includes(id));
/** Placar da pior guerra de cada país, visto por ele. Quem muda `World.war` chama: assim ninguém precisa do mundo para saber se está em guerra. */
export function syncWarState(w: World) {
  for (const c of w.countries) c.mil.ws = null;
  for (const { score, attackers, defenders } of w.war.active) {
    for (const id of attackers) w.countries[id].mil.ws = Math.min(w.countries[id].mil.ws ?? 100, score);
    for (const id of defenders) w.countries[id].mil.ws = Math.min(w.countries[id].mil.ws ?? 100, 0 - score);
  }
}
/** Programa nuclear e manutenção do arsenal, em % do PIB por ano (doc 9 A5: 0,8 a 1,5 por 5 anos). */
export const nukeCost = (c: Country) => (c.mil.nukeProg >= 0 ? 1 : c.mil.nukes > 0 ? 0.3 : 0);
/** Teto da mobilização, em fração do povo, por doutrina (doc 9 A5). */
export function mobCap(c: Country): number {
  if (c.mil.doctrine === 'PROF') return 0.006 + 0.016 * clip(c.cest + 0.04 * c.policy.rates.army);
  if (c.mil.doctrine === 'LEVEE') return 0.02 + 0.04 * clip(0.5 * c.cest + 0.5 * +c.mil.conscription + 0.4 * (c.pol?.ideo.share.nationalism ?? 0));
  if (c.mil.doctrine === 'NUC') return 0.01 + 0.03 * clip(c.cest) + 0.04 * +c.mil.conscription;
  return 0.06 + 0.08 * clip((c.gdpPerCap - 2000) / 3500);
}
/** Até onde a guerra leva a mobilização: sem conscrição, 45% do teto; o cansaço tira parte. */
export const mobGoal = (c: Country) => mobCap(c) * (c.mil.conscription ? 1 : 0.45) * (1 - 0.4 * Math.max(0, c.mil.ww - 0.5));
/** O que uma colônia em revolta consegue gastar (design). Pelo teto da levée, 2 anos de guerra deixavam 80% do PIB em dívida sobre uma receita de 4%. */
const MILITIA = 8;
/** Teto do gasto militar em guerra, em % do PIB (doc 9 A5). */
export function effortCap(c: Country): number {
  if (!c.pol) return MILITIA;
  if (c.mil.doctrine === 'PROF') return 8 + 10 * clip(c.cest + 0.4 * c.phiCred);
  if (c.mil.doctrine === 'LEVEE') return 15 + 15 * clip(c.cest + 0.3 * c.econ.theta);
  if (c.mil.doctrine === 'NUC') return 15 + 25 * +c.mil.conscription;
  return 35 + 41 * clip((c.gdpPerCap - 2500) / 6000);
}
/** Gasto da guerra além do exército de paz, em % do PIB por ano: acompanha a mobilização. */
export function warEffort(c: Country): number {
  const room = Math.max(0, effortCap(c) - c.policy.rates.army);
  return inWar(c) ? Math.min(room, Math.max(2, room * Math.min(1, c.mil.mob / mobCap(c)))) : 0;
}
/** Parte do esforço paga por imposto de guerra. */
export const warTax = (c: Country) => (c.mil.finance === 'tax' && !moneyless(c) ? 0.4 * c.fiscal.spending.campaign : 0);
/** Indenizações recebidas menos pagas, em milhões de US$ por ano. */
export const netReparations = (w: World, id: number) => w.war.reparations.reduce((t, x) => t + (x.to === id ? x.annualUsd : x.from === id ? -x.annualUsd : 0), 0);

/** Tributo que a metrópole cobra do povo de uma dependência, em milhões de US$ por ano. Não passa pelo Tesouro colonial, que arrecada 4% do PIB e quebraria. Quem está em revolta não paga. */
export function tributeUsd(c: Country): number {
  if (!c.col || inWar(c)) return 0;
  const { taxRate, dominion, agitate } = c.col;
  return (taxRate / 100) * (dominion ? 0.5 : 1) * gdp(c) * (1 + 0.25 * c.forcedLabor) * (1 - 0.45 * agitate);
}
/** Tributo recebido menos pago, em milhões de US$ por ano. No mundo inteiro soma zero. */
export const netTribute = (w: World, id: number) => coloniesOf(w, id).reduce((t, o) => t + tributeUsd(o), 0) - tributeUsd(w.countries[id]);
/** Defesa e administração de uma dependência, em milhões de US$ por ano (B4; design): sobe com a agitação e com o povo a governar, e quem se governa custa pouco. */
export function empireUsd(o: Country): number {
  const { indep, agitate, dominion } = o.col!;
  const defense = (0.0035 + 0.008 * indep + 0.006 * agitate) * gdp(o), admin = (o.colonyType === 'extrativa' || !o.colonyType ? 4.3 : 1.8) * o.pop;
  return (defense + admin) * (dominion ? 0.3 : o.colonyType === 'entreposto' ? 0.45 : 1);
}
/** Saldo do império no Tesouro da metrópole, em % do PIB. A alfândega do comércio colonial já está na receita comum. */
export const netEmpire = (c: Country) => c.fiscal.colonialRev - c.fiscal.spending.empire;

export const emptyMil = (): MilState => ({ doctrine: 'PROF', conscription: false, finance: 'bonds', mob: 0, ww: 0, warDmg: 0, defeatUntil: -1, nukes: 0, nukeProg: -1, ws: null });

/** Meta da integridade: restrições − oportunidades (doc 2 §4, image6). */
export function iqTarget(c: Country): number {
  const f = c.fiscal, a = c.axes;
  const curbs = 0.45 * a.lib + 0.3 * a.leg + 0.25 * c.cest + 0.12 * +f.civilService - 0.12 * cens(c);
  // Subsídio e dólar de dois preços compram favor (doc 1)
  const free = c.econ ? marketShare(c) : 0; // comprar pelo preço do plano e vender pelo do mercado
  const favors = 0.03 * c.policy.rates.subsidies + 0.15 * Math.min(1, c.mon?.pfx ?? 0) + 0.6 * free * (1 - free);
  const chances = 0.35 * c.privest + 0.25 * c.gguild + 0.2 * c.econ.comp + 0.2 * a.pers + 0.12 * +f.taxFarming + favors;
  return clip(0.55 + 0.5 * (curbs - chances) + (f.bigBangUntil >= 0 ? 0.15 : 0) + skillMods(c).iq, 0.05, 0.95);
}
/** Armadilha de Rothstein (doc 3 §3): pouca confiança e muita corrupção se sustentam, e só o Big Bang as destrava. */
export const inTrap = (c: Country) => c.soc.trustGen < 0.22 && c.fiscal.iq < 0.48 && c.fiscal.bigBangUntil < 0;
/** Quanto do gasto em cadastro, canais e escolas vira obra (1 na integridade de partida). */
export const efficiency = (c: Country) => clip(1 + 0.5 * (c.fiscal.iq - c.fiscal.iq0), 0.65, 1.35);

/** L_adm (image60). Burocracia sabotando (shirking) tira 0,05 (design). */
export const lAdm = (c: Country) => Math.max(0, 0.4 * c.cest + 0.35 * c.kcad + 0.25 * c.demo.literacy - (sabot(c, 'BUR') ? 0.05 : 0));

/**
 * Vazamento do tributo (A1). Elite agrária sabotando boicota o imposto sobre a terra: +0,15; regiões, +0,20 × minoria (design).
 * A integridade move o vazamento em torno da de partida, e o arrendatário fica com 12 p.p. da terra e da excise.
 */
export const leak = (c: Country, k: Tax) =>
  Math.max(
    0,
    CHI[k] * (1 - c.fiscal.lAdm) ** GAMMA[k] * clip(1 - 0.5 * (c.fiscal.iq - c.fiscal.iq0), 0.5, 1.5) +
      (c.fiscal.taxFarming && (k === 'land' || k === 'excise') ? 0.12 : 0) +
      (k === 'land' ? (sabot(c, 'EA') ? 0.15 : 0) + (sabot(c, 'GER') ? 0.2 * c.soc.minority : 0) : 0) +
      skillMods(c).leak,
  );

/** Economia que emite nota. */
const formal = (c: Country) => 1 - c.mon.informal;
/** Base do tributo como fração do PIB. */
function base(c: Country, k: Tax): number {
  const e = c.econ;
  const Y = potentialGdp(c), agr = e.yAgr / Y;
  switch (k) {
    case 'land': return agr * (1 - 0.6 * c.privest) * (c.soc?.autonomy ? 1 - 0.25 * c.soc.minority : 1); // região autônoma retém parte
    case 'tithe': return agr;
    case 'customs': {
      const r = c.policy.rates.customs, r0 = c.policy.target?.customs ?? r; // sem meta = gerador ainda calibrando: neutro
      const trade = openness(c) * (c.sfc?.access ?? 1) * (c.currency === 'GOLD' ? 1.18 : 1); // A2: o Padrão-Ouro aumenta o comércio em 15% a 20%
      return (trade * (1 + 0.5 * e.merc) * (1 - r / K_SMUGGLE)) / (1 - r0 / K_SMUGGLE);
    }
    case 'excise': return c.demo.urban * S_C;
    case 'income': return (e.yInd + e.yMerc + 0.5 * e.yMan) / Y; // lucros, aluguéis e salários fora do campo
    // Impostos modernos: só alcançam a economia formal (doc 1). As frações do PIB são design
    case 'payroll': return 0.5 * (1 - agr) * formal(c);
    case 'corp': return (0.2 * (e.yInd + e.yMerc + 0.5 * e.yMan) * formal(c)) / Y;
    case 'vat': return 0.5 * formal(c);
    case 'lvt': return 0.8 * c.demo.urban + 0.3 * agr; // a terra vale perto de um PIB, e a da cidade quase tudo
    case 'wealth': return 2 * c.demo.gini;
  }
}

/** Receita efetiva em % do PIB (A1). */
export function revenueOf(s: Ctx, c: Country, k: Tax): number {
  const rate = c.policy.rates[k];
  if (!rate || !available(s, c, k).ok) return 0;
  const gross = rate * base(c, k) * Math.max(0, 1 - leak(c, k)) * tanzi(c);
  // O IR cedular segue como era; o que passa dele é progressivo, só alcança a economia formal e tem curva de Laffer
  if (k === 'income') return (gross * (Math.min(CEDULAR, rate) + Math.max(0, rate - CEDULAR) * formal(c) * laffer(c, k, rate - CEDULAR))) / rate;
  return gross * laffer(c, k, rate);
}

/** Tributos que entram no Tesouro (sem o dízimo, que vai para a Igreja). */
function taxes(c: Country): number {
  const r = c.fiscal.revenue;
  let t = 0;
  for (const k of TAXES) if (k !== 'tithe') t += r[k];
  return t;
}
/** Excedente das estatais, só na planificação. */
export const stateSurplus = (c: Country) => (c.econ.plan ? planSurplus(c, taxes(c)) : 0);
/** Receita do Tesouro. Sem dinheiro, é o trabalho que o Estado usa: a conta fecha sempre, e o aperto aparece no investimento e na escassez. */
export const treasury = (c: Country): number => (moneyless(c) ? spending(c) : taxes(c) + stateSurplus(c) + warTax(c) + c.fiscal.colonialRev + c.fiscal.oilRev);
/** Sem dinheiro: a parte do trabalho que não vai para o consumo, em % do produto (as deduções de Marx, doc 8). */
export const deductions = (c: Country) => planSurplus(c, 0) + c.fiscal.colonialRev + c.fiscal.oilRev;
/** Sem dinheiro: o que os serviços pedem além das deduções, como fração do produto. Sai do consumo, e vira fila. */
export const strain = (c: Country) => (moneyless(c) ? Math.max(0, spending(c) - c.fiscal.spending.plan - deductions(c)) / 100 : 0);
export function spending(c: Country): number {
  const sp = c.fiscal.spending;
  let t = 0;
  for (const k in sp) t += sp[k as keyof typeof sp]; // Object.values().reduce() aqui era 14% do tempo do tick
  return t;
}
/**
 * Receita e gasto sem a guerra e as indenizações. É o que a IA equilibra (ai.ts): quem subisse imposto para cobrir a guerra teria recessão e quebra
 * de bancos. Caixa, dívida e racionamento cobram tudo.
 */
export function peaceBudget(c: Country): { T: number; G: number } {
  const G = spending(c) - c.fiscal.spending.campaign - c.fiscal.spending.reparations;
  return { T: moneyless(c) ? G : treasury(c) - warTax(c), G };
}
/**
 * O orçamento de paz sem o império. É o que move a demanda (sfc.ts): a guerra desloca consumo em vez de criar produto, o tributo não sai do bolso de
 * quem mora na metrópole, e a guarnição gasta do outro lado do mar. `T` é também o que o próprio povo paga (revolta fiscal e D1).
 */
export function domesticBudget(c: Country): { T: number; G: number } {
  const { T, G } = peaceBudget(c), home = G - c.fiscal.spending.empire;
  return { T: moneyless(c) ? home : T - c.fiscal.colonialRev, G: home };
}

/** O que o credor cobra a mais de uma moeda que perde valor, e a menos sob Bretton Woods, com o capital preso (repressão financeira, A2; design). */
const inflationRisk = (c: Country) => (live(c) ? Math.min(0.08, 0.3 * Math.max(0, c.mon.trend - 0.05)) - (c.currency === 'BW' ? 0.01 : 0) : 0);
/** Prêmio de risco soberano (B1, image176) + 2 p.p. para dívida não consolidada + 1 p.p. com o grande capital sabotando (design) − 1,5 p.p. no Padrão-Ouro (A2: −100 a −250 pontos-base) − 2 p.p. por ponto de integridade ganho (doc 1). `privilege`: o que o mundo paga para guardar os títulos do hegêmona (doc 6). */
export function rSov(c: Country, privilege = 0): number {
  const phi = c.phiCred, d = c.debtPct / 100;
  const rate = 0.03 + 0.075 * (1 - phi) + 0.04 * Math.max(0, d - 0.8) * (1 - 0.7 * phi) + (c.fiscal.consolidated ? 0 : 0.02) + (sabot(c, 'GC') ? 0.01 : 0) - (c.currency === 'GOLD' ? 0.015 : 0) - 0.02 * (c.fiscal.iq - c.fiscal.iq0) - privilege + inflationRisk(c);
  return Math.max(Math.min(rate, 0.01), rate + skillMods(c).rSov); // habilidade não leva o juro abaixo de 1%
}

/** Calote parcial: dívida × 0,5 e Φ_cred −0,45 (B1). Opção da crise fiscal da Coroa; automático só fora dos soberanos. */
export function defaultDebt(s: Ctx, c: Country) {
  c.debtPct *= 0.5;
  c.fiscal.lastDefault = s.year;
  c.phiCred = Math.max(0, c.phiCred - 0.45);
  if (sovereign(c)) c.soc.trustGen = clip(c.soc.trustGen - 0.05, 0.05, 0.95);
  // O estoque que sobra mantém o cupom contratado; só a dívida nova paga o r_sov do calote (quarterFiscal).
  // Repreçar o estoque anulava o alívio: o serviço voltava ao nível de antes e o calote se repetia (2a: 1.070 calotes)
  collect(s, c);
}

/**
 * Crédito racionado (B1: calote corta o acesso a crédito em 50% por 8–15 anos): só metade do déficit vira dívida.
 * A outra metade são atrasos (soldos, fornecedores), derivados: 0,5 × déficit. Sem campo novo no estado. Sem dinheiro não há o que atrasar; o prazo segue
 * contando, e volta a valer se o dinheiro voltar antes.
 * shortcut: dependências e fronteiras seguem com o calote automático da 2a, sem racionamento.
 */
export const rationed = (s: Ctx, c: Country) => sovereign(c) && !moneyless(c) && s.year < rationEnd(c);
/** Ano em que o crédito volta inteiro, depois de um calote ou de uma renegociação; −1 = nunca faltou. */
export const rationEnd = ({ fiscal: f }: Country) => Math.max(f.lastDefault >= 0 ? f.lastDefault + RATION_YEARS : -1, f.rationUntil ?? -1);

/** Serviço da dívida sobre a receita, 0–1. */
export const serviceShare = (c: Country) => { const T = treasury(c), D = c.fiscal.spending.debt; return T > 0 ? clip(D / T) : +(D > 0); };
/** Juros sobre a receita a partir dos quais os credores aceitam conversar (doc 1: alerta em 15 a 20%; design). */
export const TALKS_AT = 0.25;
/** Desconto que os credores aceitam: maior quanto pior a conta, e com o FMI na mesa (doc 5, arquétipo 2: "moderado"; números de design). */
export const haircut = (c: Country) => 0.2 + 0.2 * clip((serviceShare(c) - TALKS_AT) / 0.35) + (c.mon.program >= 0 ? 0.05 : 0);
/** Troca da dívida combinada com os credores: alivia menos que o calote, custa menos credibilidade, e o crédito volta em 3 anos, e não em 10. */
export function restructureDebt(s: Ctx, c: Country) {
  c.debtPct *= 1 - haircut(c);
  c.fiscal.coupon = Math.max(0.015, 0.85 * c.fiscal.coupon); // prazo mais longo, juro menor
  c.phiCred = clip(c.phiCred - 0.12);
  c.soc.trustGen = clip(c.soc.trustGen - 0.02, 0.05, 0.95);
  c.fiscal.rationUntil = s.year + 3;
  collect(s, c);
}

/** Juro a menos do hegêmona, até a crise terminal (doc 6: prêmio de conveniência; design). O gerador ainda não tem hegemonia. */
const bondPrivilege = ({ hegemony: h }: World, c: Country) => (h?.id === c.id && h.phase < 4 ? 0.008 * (h.triad[c.id]?.[2] ?? 0) : 0);

/** Gente com 65 anos ou mais, fração do povo. */
export const elderly = (c: Country) => (c.soc ? c.soc.ages[4] / c.pop : 0);
/** Promessa de aposentadoria: acima de 20% de idosos, cada um custa mais (doc 3: +0,34% do PIB por ponto; aqui, na proporção do que o país já paga). */
export const pensionDrift = (c: Country) => 1 + 1.2 * Math.max(0, elderly(c) - 0.2);

/** Gasto moderno em % do PIB. O seguro repõe parte do salário de quem está sem emprego formal na cidade (design: o salário urbano vale 60% do PIB por pessoa). */
const spendOf = (c: Country, k: ModernSpend) => (k === 'jobless' ? 0.6 * c.policy.rates.jobless * (c.sfc?.u ?? 0) * c.demo.urban : k === 'transfers' ? c.policy.rates.transfers * pensionDrift(c) : c.policy.rates[k]);

/** Sem dinheiro, parte da dívida de fora que se paga por ano em exportações (design: uns 20 anos). */
const REPAY = 0.05;

export function collect(s: Ctx, c: Country) {
  const f = c.fiscal;
  f.lAdm = lAdm(c);
  for (const k of TAXES) f.revenue[k] = revenueOf(s, c, k);
  f.rSov = rSov(c, bondPrivilege(s.world, c));
  const sp = f.spending;
  sp.army = c.policy.rates.army;
  sp.cadastre = c.policy.rates.cadastre;
  sp.canals = c.policy.rates.canals;
  sp.schools = c.policy.rates.schools;
  sp.subsidy = c.policy.subsidy ? 100 * c.demo.urban * S_C * (0.05 + Math.max(0, 1 - c.econ.harvest)) : 0;
  sp.debt = (f.coupon + (moneyless(c) ? REPAY : 0)) * c.debtPct;
  sp.war = inCivilWar(c) ? 1.5 : 0;
  sp.propaganda = c.policy.rates.propaganda;
  sp.planNet = c.policy.rates.planNet;
  sp.nukes = nukeCost(c);
  for (const k of MODERN_SPENDS) sp[k] = spendOf(c, k);
  sp.campaign = warEffort(c) * (c.mil.finance === 'fiat' && !moneyless(c) ? 0.5 : 1); // a emissão paga a outra metade
  sp.reparations = (-100 * netReparations(s.world, c.id)) / (gdp(c) || 1) + 0; // + 0: o JSON do save não guarda −0
  empireAccounts(s.world, c);
  sp.plan = 0;
  if (c.econ.plan) sp.plan = moneyless(c) ? Math.max(0, deductions(c) - spending(c)) : planSpending(c, stateSurplus(c));
}
/** Tributo recebido e custo do império, em % do PIB da metrópole. No gerador as dependências nascem depois do Tesouro. */
export function empireAccounts(w: World, c: Country) {
  const colonies = coloniesOf(w, c.id).filter((o) => o.col), share = 100 / (gdp(c) || 1);
  c.fiscal.colonialRev = share * colonies.reduce((t, o) => t + tributeUsd(o), 0);
  c.fiscal.spending.empire = share * colonies.reduce((t, o) => t + empireUsd(o), 0);
}

/**
 * Orçamento previsto com outras alíquotas e subsídio, sem mudar o país. Para a tela do Tesouro.
 * shortcut: decretos na fila (privilégio, Atos de Navegação) só entram na conta quando vigoram.
 */
export function forecast(s: Ctx, c: Country, rates: Partial<Policy['rates']>, subsidy: boolean): Country {
  const x = structuredClone(c);
  for (const [k, v] of Object.entries(rates) as [LeverId, number][]) if (available(s, c, k).ok) x.policy.rates[k] = Math.min(rateCap(c, k, LEVER[k].max), v);
  x.policy.subsidy = subsidy;
  collect(s, x);
  return x;
}

/** Soma `d` p.p. do PIB à dívida. O caixa do Tesouro paga primeiro. Sem dinheiro não se deve: o trabalho sai das obras do plano. */
export function adjustDebt(c: Country, d: number) {
  if (d > 0 && moneyless(c)) {
    const p = c.econ.plan!;
    p.k = Math.max(K_MIN * p.k0, p.k - (d / 100) * potentialGdp(c));
    return;
  }
  const paid = Math.min(c.sfc.cash, Math.max(0, d));
  c.sfc.cash -= paid;
  c.debtPct = Math.max(0, c.debtPct + d - paid);
}

/** O que o Estado poupa por ano (% do PIB): só o que cabe entre a dívida e o teto do caixa; o resto do superávit volta ao setor privado. */
export const saving = (c: Country) => Math.min(treasury(c) - spending(c), 4 * Math.max(0, c.debtPct + CASH_MAX - c.sfc.cash));

/** Trimestral: arrecada, paga e financia o déficit. Nos soberanos o calote é opção da crise fiscal da Coroa (2b). */
export function quarterFiscal(s: Ctx, c: Country) {
  collect(s, c);
  const f = c.fiscal;
  if (moneyless(c)) {
    c.sfc.cash = 0;
    c.debtPct = c.debtPct < 0.05 ? 0 : c.debtPct * (1 - REPAY / 4);
    return;
  }
  const deficit = spending(c) - treasury(c); // % do PIB por ano
  const quarter = deficit / 4;
  // shortcut: sob racionamento, cadastro e subsídio do pão seguem com 100% do efeito; só a FA sente os atrasos (groups.ts)
  const add = quarter > 0 && rationed(s, c) ? quarter * 0.5 : quarter;
  if (add > 0) {
    const loan = Math.max(0, add - c.sfc.cash);
    if (loan > 0) f.coupon = (f.coupon * c.debtPct + f.rSov * loan) / (c.debtPct + loan);
  } else if (sovereign(c)) {
    c.sfc.cash += Math.max(0, -add - c.debtPct); // o que sobra depois de quitar a dívida
  }
  adjustDebt(c, add);
  // shortcut: o que passa do teto volta aos contribuintes sem entrar na demanda (sfc.ts); rever na Fase 6, com o resto do doc 1
  c.sfc.cash = Math.min(CASH_MAX, c.sfc.cash);
  // Colônias e fronteiras não têm a crise fiscal da Coroa: o calote delas é automático, menos no meio de uma revolta
  if (!sovereign(c) && !inWar(c) && treasury(c) > 0 && f.spending.debt > DEFAULT_SHARE * treasury(c)) defaultDebt(s, c);
}

const taxRates = (c: Country) => Object.fromEntries(TAXES.map((k) => [k, c.policy.rates[k]])) as Record<Tax, number>;

/**
 * Bancos à moda dos industriais, copiados por quem ainda não tem banco central nem vapor (5a). Só começa quando a segunda onda barateia as
 * máquinas (`mach` > 0). Dado também aos países da Era 2, o crédito deles inflava e as crises bancárias triplicavam.
 */
const modernBanks = (c: Country, mach: number) =>
  sovereign(c) && !c.centralBank && c.era < 2 && mach > 0 ? 0.6 * Math.min(1, Math.sqrt(mach)) * clip(0.25 + 0.75 * c.cest + 0.35 * c.demo.literacy) : 0;

/**
 * Caixas de poupança (design): um Estado que paga em dia e um povo que lê formam bancos, mesmo sem fábrica nem comércio grande. Sem isso, a meta de um
 * reino continental parava perto de 0,10, e os decretos que pedem 0,30 e 0,40 ficavam fora de alcance por mais rico que o Tesouro fosse.
 */
const SAVINGS = 0.25, RECORD_YEARS = 30;
const savingsBanks = (c: Country, year: number) => {
  const { lastDefault } = c.fiscal, record = lastDefault < 0 ? 1 : clip((year - lastDefault) / RECORD_YEARS);
  return sovereign(c) && !c.centralBank && c.era < 2 ? SAVINGS * record * clip(1 - c.debtPct / 60) * clip(2 * c.demo.literacy) : 0;
};

/** O modelo de Estado moderno que se copia (Meyer; design): na era do censo e da máquina de escrever ninguém começa do zero. Fecha metade da distância até aqui. */
const TEMPLATE = 0.55;

/** Anual: Φ_cred (B1), cadastro (A1), juro médio rumo ao marginal, profundidade bancária, históricos da revolta fiscal, capacidade estatal e integridade. */
export function yearFiscal(c: Country, mach = 0, modern = 0, year = 0) {
  const f = c.fiscal, e = c.econ, a = c.axes;
  // Meta em média geométrica (design): o produto puro leva a Grã-Bretanha a ~0,18, contra o invariante 3
  c.phiCred += 0.035 * (Math.cbrt(a.leg * a.lib * e.bFin) - c.phiCred);
  c.kcad = Math.min(1, Math.max(0, c.kcad + ETA_CAD * (c.policy.rates.cadastre / 100) * efficiency(c) * c.cest * (0.5 + 0.5 * c.demo.literacy) - DELTA_CAD * c.kcad));
  f.coupon += 0.05 * (f.rSov - f.coupon);
  const kY = e.kMerc / gdp(c);
  const young = Math.max(modernBanks(c, mach), savingsBanks(c, year)); // banco copiado de fora ou poupança de casa: vale o maior
  // θ na meta: na industrialização kMerc/Y cai, e só com ele os bancos encolheriam nos países industriais
  const goalFin = Math.min(0.9, 0.3 * clip((c.era + e.inst - 3) / 3) + 0.5 * kY + 0.5 * e.theta + (c.centralBank ? 0.2 : 0) + young + skillMods(c).fin);
  e.bFin += (goalFin > e.bFin && young ? 0.06 : 0.02) * (goalFin - e.bFin);
  if (sabot(c, 'GC')) e.bFin = Math.max(0, e.bFin - 0.02); // greve de capital (doc 2)
  f.revHist = [...f.revHist.slice(1), domesticBudget(c).T];
  f.ratesHist = [...f.ratesHist.slice(1), taxRates(c)];
  if (!sovereign(c)) return;
  const own = 0.14 + 0.24 * c.kcad + 0.2 * c.demo.literacy + 0.16 * f.iq + 0.1 * +f.civilService + 0.08 * Math.min(1, treasury(c) / 14) + 0.012 * Math.min(8, c.policy.rates.admin) - 0.1 * +f.taxFarming + skillMods(c).cest;
  const goal = clip(own + 0.35 * modern * Math.max(0, TEMPLATE - own), 0.1, 0.95);
  // Piso de 0,20 (design): abaixo dele os tributos travam e a receita vai a 0 sem volta
  c.cest = clip(c.cest + 0.03 * (goal - c.cest) - (inCivilWar(c) ? 0.015 : 0) - (sabot(c, 'BUR') ? 0.008 : 0), 0.2, 0.95);
  // Histerese (doc 1, image7): corromper é mais de 3 vezes mais rápido que limpar
  const q = iqTarget(c), pace = q < f.iq ? 0.16 : f.bigBangUntil >= 0 ? 0.1 : 0.045 * (inTrap(c) ? 0.3 : 1);
  f.iq += pace * (q - f.iq);
}

export const noSpend = () => Object.fromEntries(MODERN_SPENDS.map((k) => [k, 0])) as Record<ModernSpend, number>;

/** Censura de costume de um regime. Só soberanos a têm. */
export const customCensorship = (c: Country) => (sovereign(c) ? 10 * Math.round(10 * clip(1 - c.axes.lib - 0.15 * c.axes.leg, 0.1, 0.9)) : 0);
/** Parte da receita que os juros podem levar em quem nasce ou se liberta: abaixo do gatilho de 45% da crise fiscal da Coroa (B1), com folga para o contrabando. */
export const solventDebt = (c: Country) => Math.min(c.debtPct, (0.4 * treasury(c)) / c.fiscal.coupon);

/**
 * Instituições de partida (4a), sem sorteio: o mapa e os países não mudam. A integridade nasce na própria meta. No save
 * migrado não há arrendamento, para a receita não mudar na carga.
 */
export function initInstitutions(c: Country, migrated = false) {
  const a = c.axes, f = c.fiscal, old = c.archetype === 'continental' || c.archetype === 'agrario';
  c.policy.rates.censorship = customCensorship(c);
  f.spending.war = 0;
  f.taxFarming = !migrated && old && c.kcad < 0.45 && c.cest < 0.45;
  f.civilService = c.archetype === 'cidade' && c.cest >= 0.65;
  f.bigBangUntil = -1;
  c.econ.serfdom = old && c.privest >= 0.55 && a.lib < 0.3;
  f.iq = f.iq0 = iqTarget(c);
}

/** Tesouro vazio, sem receita nem gasto além da corte. */
export const emptyFiscal = (c: Country, court: number): Country['fiscal'] => ({
  revenue: Object.fromEntries(TAXES.map((k) => [k, 0])) as Record<Tax, number>,
  spending: { court, army: 0, cadastre: 0, canals: 0, schools: 0, subsidy: 0, debt: 0, war: 0, plan: 0, propaganda: 0, campaign: 0, reparations: 0, empire: 0, nukes: 0, planNet: 0, ...noSpend() },
  colonialRev: 0,
  oilRev: 0,
  coupon: 0.025 + 0.05 * (1 - c.phiCred), // GB Φ 0,8 → 3,5% (âncora 3,3%); França Φ 0,2 → 6,5% (âncora 6,8%)
  rSov: 0,
  lAdm: lAdm(c),
  consolidated: c.centralBank,
  lastDefault: -1,
  legalRatio: 15.5, // BIM: cunhagem livre a 15,5:1 (A2)
  revHist: [],
  ratesHist: [],
  iq: 0, iq0: 0, taxFarming: false, civilService: false, bigBangUntil: -1, // initInstitutions
});

/**
 * Tesouro de partida: alíquotas do arquétipo escaladas até a receita-alvo (maior se a dívida pesar),
 * exército no que sobra, dentro da faixa do arquétipo. Não nasce em bancarrota (Anexo 2).
 */
export function initFiscal(s: Ctx, c: Country, r: Rng) {
  const start = FISCAL_START[c.archetype];
  // Chefias (fronteira) não têm Tesouro: sem corte, sem déficit
  c.fiscal = emptyFiscal(c, c.archetype === 'fronteira' ? 0 : c.archetype === 'cidade' ? 1 : 1.5);
  const rates = c.policy.rates;
  Object.assign(rates, DEFAULT_RATES[c.archetype as Archetype1771]);
  initInstitutions(c); // antes da 1ª arrecadação: o vazamento lê a integridade e o arrendamento
  // Tributo travado nasce em 0: sem alíquota fantasma na meta dos grupos nem salto de receita quando destravar.
  // shortcut: saves migrados da v3 mantêm as alíquotas antigas; groups.ts lê só a alíquota efetiva
  for (const t of TAXES) if (!available(s, c, t).ok) rates[t] = 0;
  collect(s, c);
  const target = Math.max(range(r, ...start.revenue), Math.min(14, (c.fiscal.coupon * c.debtPct) / 0.5));
  // Não nasce em bancarrota (Anexo 2): o serviço fica ≤ 50% da receita-alvo, abaixo do calote automático (60%)
  c.debtPct = Math.min(c.debtPct, Math.round((0.5 * target) / c.fiscal.coupon));
  const now = treasury(c);
  if (now > 0) {
    const k = target / now;
    // Nasce com o teto de quem não tem cadastro, mesmo com arrendamento: com a terra livre a elite agrária dos Continentais
    // começava perto da sabotagem (lealdade 0,36 em vez de 0,64)
    for (const t of ['land', 'customs', 'excise'] as const) rates[t] = Math.min(t === 'land' && c.kcad <= NO_CADASTRE ? LAND_CAP : LEVER[t].max, Math.round(rates[t] * k));
  }
  collect(s, c);
  // Tetos (terra sem cadastro, excise travada) podem deixar a receita abaixo do alvo: o serviço fica ≤ 40% da receita real,
  // abaixo do gatilho de 45% da crise fiscal da Coroa (B1), com folga para o contrabando
  c.debtPct = Math.min(c.debtPct, Math.round((0.4 * treasury(c)) / c.fiscal.coupon));
  const service = c.fiscal.coupon * c.debtPct;
  const room = treasury(c) - c.fiscal.spending.court - service;
  rates.army = Math.round(2 * Math.min(start.army[1], Math.max(start.army[0], room))) / 2;
  collect(s, c);
  fillHistory(c);
  c.policy.target = { ...rates };
}

/** Históricos da revolta fiscal com 3 cópias do estado atual: sem revolta falsa nos 2 primeiros anos (nem após a migração). */
export function fillHistory(c: Country) {
  c.fiscal.revHist = [0, 1, 2].map(() => domesticBudget(c).T);
  c.fiscal.ratesHist = [0, 1, 2].map(() => taxRates(c));
}
