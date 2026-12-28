// Moeda moderna (doc 1; doc 9 A2): inflação, expectativas, câmbio real, juro básico, informalidade e os atrasos de Erlang-2. Quem usa metal e não
// emite para a guerra não sente nada disto: as Eras 0 a 2 seguem como eram. Equações e design: docs/pesquisa/equacoes/moeda-6b.md.
import { logEvent } from '../events.ts';
import type { Country, GameState, Global, Money, World } from '../types.ts';
import { gdp } from './organic.ts';
import { dls, marketShare, moneyless, wagePush } from './planned.ts';

const clip = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));

/** Inflação que o banco central persegue, e juro real que nem freia nem empurra (design). */
export const TARGET = 0.02, NEUTRAL = 0.02;
/** Média de ~5 anos: acima de 5% os preços passam a se imitar (doc 1, limiar do regime de inflação alta). */
const TREND = 0.05, HIGH = 0.05;
/** Curva de Phillips: preço que o hiato e o desemprego movem por ano; e quanto dela cresce no regime alto (design; doc 1). */
const SLOPE = 0.5, SLACK = 0.15, STEEP = 1.6, IMITATE = 0.12;
/** Emissão de 1% do PIB por ano vira 1,2 p.p. de inflação; e quanto da desvalorização chega aos preços (doc 4: 0,07 a 0,35). */
const PRINT = 1.2, PASS = 0.22;
/** O juro real alto também convence: pontos de inflação a menos por ano e por ponto acima do neutro (design). */
const RESOLVE = 0.35;
/** Trimestres até a demanda sentir o juro, a obra pública render e a escola virar gente formada (doc 1). */
const LAG = { rate: 5, kg: 12, hc: 28 };

export const emptyMoney = (): Money => ({ pi: 0, trend: 0, cred: 0.3, nairu: 0.06, reer: 1, pfx: 0, fx: 0.2, informal: 0.35, unrest: 0, stance: 0, independent: false, kg: [1, 1], hc: [1, 1], tight: [0, 0], fund: false, program: -1 });

/** Metal, escambo ou a moeda da metrópole: preços sem vida própria. */
export const metallic = (c: Country) => c.currency !== 'FIAT' && c.currency !== 'BW' && c.currency !== 'FLOAT';
/** Paga metade da guerra com emissão. */
const printing = (c: Country) => c.mil.ws !== null && c.mil.finance === 'fiat';
/** A inflação deste país é de verdade: papel-moeda, ou metal com a impressora ligada. */
export const live = (c: Country) => !metallic(c) || printing(c);
/** O banco central escolhe o juro: papel-moeda ou câmbio flutuante. */
export const ownRate = (c: Country) => c.centralBank && (c.currency === 'FIAT' || c.currency === 'FLOAT');
/** Quanto o câmbio fixo de Bretton Woods empresta da credibilidade da âncora (design). */
const PEG = 0.75;
/** Inflação esperada: a meta, na medida da credibilidade, e o ano passado. */
export const expected = ({ mon: m, currency }: Country) => {
  const trust = currency === 'BW' ? Math.max(PEG, m.cred) : m.cred;
  return trust * TARGET + (1 - trust) * m.pi;
};
/** Regra de Taylor (doc 1), em %: o neutro, mais o que a inflação e o produto passam do normal. É o juro do banco autônomo e a referência da IA. */
export const taylor = (c: Country) => Math.min(40, Math.max(0, 100 * (NEUTRAL + expected(c) + 0.6 * (c.mon.pi - TARGET) + 0.5 * c.sfc.gap)));
/** Olivera–Tanzi: o imposto chega 6 meses depois do fato gerador, e a inflação o corrói no caminho. */
export const tanzi = (c: Country) => (live(c) ? (1 + Math.max(0, c.mon.pi - TARGET)) ** -0.5 : 1);
/** O que o juro básico soma ao das empresas, já com o atraso. */
export const squeeze = (c: Country) => c.mon.tight[1];

/** Atraso de Erlang-2 (doc 1): duas etapas em série, com atraso médio `tau` em trimestres. */
function lag(p: [number, number], x: number, tau: number) {
  p[0] += (x - p[0]) / (tau / 2);
  p[1] += (p[0] - p[1]) / (tau / 2);
}

/** Emissão no ano, em % do PIB: metade da guerra, os atrasos de quem não tem crédito e o déficit que um banco central submisso cobre. */
function printed(c: Country, deficit: number, rationed: boolean): number {
  if (metallic(c)) return printing(c) ? c.fiscal.spending.campaign : 0;
  const tame = c.mon.independent ? 0 : 0.35 * clip(1 - 1.4 * c.mon.cred);
  return (printing(c) ? c.fiscal.spending.campaign : 0) + (rationed ? 0.5 * Math.max(0, deficit) : 0) + tame * Math.max(0, deficit - 3);
}

/** O que o Estado investe por ano, contra o normal de 1,5% do PIB em obras e a norma da era em escola e saúde. */
const works = (c: Country) => clip(c.policy.rates.canals / 1.5, 0, 2);
export const socialNorm = (g: Global) => ({ schools: 1 + 3.5 * clip((g.front - 3) / 2.5), health: 5 * clip((g.front - 3.3) / 2.5) });
const people = (g: Global, c: Country) => {
  const n = socialNorm(g);
  return clip((c.policy.rates.schools + c.policy.rates.health) / (n.schools + n.health), 0, 2);
};

/** Meta da informalidade (doc 3 §3): integridade, confiança e renda a encolhem; encargo na folha e salário mínimo alto a engordam. */
export function informalGoal(c: Country): number {
  const r = c.policy.rates;
  return clip(0.56 - 0.34 * c.fiscal.iq - 0.2 * c.soc.trustGen - 0.16 * clip(Math.log(c.gdpPerCap / 1000) / Math.log(40)) + 0.2 * (r.payroll / 100) + 0.004 * Math.max(0, r.minWage - 50) - 0.16 * r.audit, 0.05, 0.65);
}

/** Trimestral, antes da demanda: preços, câmbio, credibilidade, atrasos e a economia informal. `deficit` em % do PIB por ano. */
export function quarterMoney(w: World, c: Country, deficit: number, rationed: boolean) {
  const m = c.mon, f = c.sfc, g = w.global, r = c.policy.rates;
  m.informal += (informalGoal(c) > m.informal ? 0.03 : 0.012) * (informalGoal(c) - m.informal);
  m.stance += 0.06 * (deficit - m.stance);
  if (c.era >= 3) lag(m.kg, works(c), LAG.kg), lag(m.hc, people(g, c), LAG.hc);
  m.nairu += (f.u > m.nairu ? 0.04 : 0.012) * (f.u - m.nairu); // doc 1: o desemprego longo vira permanente, e volta 3 vezes mais devagar
  if (moneyless(c)) {
    // Sem preços não há inflação, e a dívida que sobra é de fora: nada a corrói nem a engorda
    m.pi = 0;
    m.trend -= TREND * m.trend;
    m.pfx += 0.1 * (0.6 * (1 - dls(c)) - m.pfx);
    m.tight = [0, 0];
    return;
  }
  if (!live(c)) {
    // Metal: os preços acompanham a safra e o ciclo e voltam. Só a tela lê
    m.pi += 0.5 * (0.25 * f.gap + (0.1 * (1 - c.econ.harvest) * c.econ.yAgr) / gdp(c) - m.pi);
    m.trend += TREND * (m.pi - m.trend);
    m.reer = 1;
    m.pfx = 0;
    m.tight = [0, 0];
    return;
  }
  const anchor = w.countries[g.anchor], abroad = anchor?.alive && anchor !== c ? anchor.mon.pi : TARGET;
  const high = m.trend > HIGH, inertia = clip((c.currency === 'BW' ? 0.45 : metallic(c) ? 0.5 : 0.8 - 0.45 * m.cred) + (high ? IMITATE : 0), 0, 0.95) ** 0.25;
  if (c.econ.plan) {
    // Preço tabelado: a inflação some da etiqueta e aparece na fila e no câmbio paralelo. No preço duplo ela volta com a parte livre
    const w = c.econ.way!, free = marketShare(c);
    m.pi += 0.3 * (0.01 + 0.08 * free - m.pi);
    m.pfx += 0.1 * (Math.min(2, (0.8 * w.short) / w.short0) * (1 - free) - m.pfx);
  } else m.pi += (1 - inertia) * (expected(c) - m.pi) + (SLOPE * (high ? STEEP : 1) * f.gap - SLACK * (f.u - m.nairu) + (PRINT * printed(c, deficit, rationed)) / 100 - RESOLVE * m.tight[1] + wagePush(c)) / 4;

  // Câmbio real: o flutuante segue a conta externa e o juro; o fixo encarece com a inflação que passa da de fora
  const free = 1 + 0.012 * f.ca + 1.2 * m.tight[1], drift = (m.pi - abroad) / 4;
  const d = c.currency === 'FLOAT' ? 0.15 * (clip(free, 0.6, 1.5) - m.reer) : c.currency === 'FIAT' ? 0.4 * drift + 0.08 * (clip(free, 0.6, 1.5) - m.reer) : 0.6 * drift - 0.03 * (m.reer - 1);
  move(c, clip(d, -0.12, 0.05));
  m.pi = clip(m.pi, -0.1, 30);
  m.trend += TREND * (m.pi - m.trend);
  if (!c.econ.plan) m.pfx += 0.3 * ((r.capControl / 100) * (2 * Math.max(0, m.reer - 1) + 0.5 * Math.max(0, m.pi - HIGH)) - m.pfx);

  if (m.independent && ownRate(c)) r.policyRate = Math.round(2 * taylor(c)) / 2; // o banco autônomo decide sozinho
  lag(m.tight, ownRate(c) ? clip(r.policyRate / 100 - expected(c) - NEUTRAL, -0.08, 0.12) : 0, LAG.rate);
  const trusted = clip(0.32 + 0.35 * +m.independent + 0.28 * c.fiscal.iq + 0.1 * +(c.currency === 'FLOAT') - 5 * Math.max(0, m.trend - 0.03), 0.05, 0.95);
  m.cred += (trusted < m.cred ? 0.07 : 0.02) * (trusted - m.cred); // histerese: perder é 3,5 vezes mais rápido
  // Inflação que ninguém esperava come a dívida em moeda própria, e a credibilidade paga
  c.debtPct *= 1 - ((1 - m.fx) * clip(m.pi - expected(c), -0.04, 0.6)) / 4;
  if (m.trend > 0.1) c.phiCred = Math.max(0, c.phiCred - 0.004);
  m.fx += 0.02 * (clip(0.45 - 0.35 * c.phiCred - 0.2 * c.econ.bFin, 0.04, 0.45) - m.fx);
}

/** Muda o câmbio real. Desvalorizar encarece o importado e a dívida em moeda estrangeira. */
function move(c: Country, d: number) {
  const m = c.mon, was = m.reer;
  m.reer = clip(m.reer + d, 0.5, 2);
  const fall = Math.max(0, (was - m.reer) / was);
  if (!moneyless(c)) m.pi += PASS * fall;
  c.debtPct *= 1 + m.fx * fall;
}
/** Maxidesvalorização de uma vez, em fração (crises). */
export const devalue = (c: Country, by: number) => move(c, -by * c.mon.reer);

/** Agitação social (doc 1, RSUI): desemprego, carestia, queda da renda e desigualdade; a transferência acalma. */
export function quarterUnrest(c: Country) {
  const m = c.mon;
  const goal = clip(2 * Math.max(0, c.sfc.u - 0.08) + (live(c) ? 1.2 * Math.max(0, m.pi - 0.08) : 0) + 4 * Math.max(0, -c.sfc.gap - 0.01) + 1.2 * Math.max(0, c.demo.gini - 0.42) - 0.012 * (c.policy.rates.transfers + c.policy.rates.energy)
    + (c.econ.plan ? 0.6 * ((c.econ.way?.short ?? 0) - (c.econ.way?.short0 ?? 0)) : 0));
  m.unrest += 0.2 * (goal - m.unrest);
}

/** Para onde vai quem larga o ouro: ao metal comum, ou, da Era 3 em diante, ao papel. No metal a inflação não correria justo quando deveria. */
export const offGold = (c: Country): Country['currency'] => (c.era >= 3 && c.centralBank ? 'FIAT' : 'MET');

/** Troca de moeda. O câmbio recomeça no equilíbrio, e a inflação que já corre fica. */
export function setCurrency(c: Country, to: Country['currency']) {
  if (c.currency === to) return;
  const was = metallic(c);
  c.currency = to;
  if (was && !metallic(c)) Object.assign(c.mon, { pi: Math.max(c.mon.pi, 0.01), trend: Math.max(c.mon.trend, 0.01), reer: 1 });
  c.policy.rates.policyRate = Math.round(200 * (NEUTRAL + expected(c))) / 2; // começa neutro: ninguém herda um aperto que não pediu
}

// ── Bretton Woods ─────────────────────────────────────────────────

/** Anos entre a conferência e o acordo, e o líder técnico com que o capital corre solto demais para o câmbio fixo (trilema; design). */
const TALKS = 2, MOBILE = 5.05;
/** Inflação média da âncora que ninguém mais segue. */
const ANCHOR_HIGH = 0.05;
/** Janeiro: o acordo nasce da conferência, ancorado no hegêmona ou na maior economia com banco central, e rui quando a âncora infla ou o capital se solta. */
export function yearBretton(s: GameState) {
  const w = s.world, g = w.global;
  if (g.bretton === -1 && g.conference >= 0 && s.year - g.conference >= TALKS && g.front < MOBILE) {
    const able = w.countries.filter((c) => c.pol && c.centralBank && !c.econ.plan), lead = able.find((c) => c.id === w.hegemony.id) ?? able.sort((a, b) => gdp(b) - gdp(a))[0];
    if (!lead) return;
    Object.assign(g, { bretton: s.year, anchor: lead.id });
    if (metallic(lead) || lead.currency === 'FIAT') setCurrency(lead, 'BW');
    logEvent(s, { t: s.tickIndex, c: lead.id, kind: 'bretton' });
  } else if (g.bretton >= 0) {
    const a = w.countries[g.anchor];
    if (a?.pol && a.currency === 'BW' && a.mon.trend <= ANCHOR_HIGH && g.front < MOBILE) return;
    g.bretton = -2;
    logEvent(s, { t: s.tickIndex, c: a?.alive ? a.id : w.countries.find((c) => c.pol)!.id, kind: 'bretton', ended: true });
    for (const c of w.countries) if (c.currency === 'BW') setCurrency(c, c.centralBank && c.cest > 0.5 && c.econ.bFin > 0.4 ? 'FLOAT' : 'FIAT');
  }
}
