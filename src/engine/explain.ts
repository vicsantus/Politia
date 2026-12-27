// Histórico e "Por quê?" do país do jogador (PLANO5 §2, princípio 7). Só leitura: nada no motor depende daqui.
import { MODERN_TAXES, TAXES } from './content/levers.ts';
import { output } from './economy/organic.ts';
import { planSurplus } from './economy/plan.ts';
import { isSeen, seen, seenPol } from './observed.ts';
import { psiParts } from './systems/psi.ts';
import { revenueOf, treasury, warTax } from './systems/state.ts';
import type { Country, GameState } from './types.ts';
import type { Ctx } from './unlock.ts';

/** Colunas de `history`, depois do tick. */
export const SERIES = ['gdp', 'wage', 'revenue', 'debt', 'psi', 'pop', 'theta', 'urban', 'literacy', 'tfr', 'e0', 'unemp', 'gini', 'credit', 'reserves', 'iq', 'trust', 'crime', 'inflation'] as const; // nova coluna só no fim: o save guarda as linhas
export type Series = (typeof SERIES)[number];
export const VALUE: Record<Series, (c: Country) => number> = {
  gdp: (c) => c.gdpPerCap,
  wage: (c) => c.wageRatio,
  revenue: treasury,
  debt: (c) => c.debtPct,
  psi: (c) => c.pol?.psi.v ?? 0,
  pop: (c) => c.pop,
  theta: (c) => c.econ.theta,
  urban: (c) => c.demo.urban,
  literacy: (c) => c.demo.literacy,
  tfr: (c) => c.demo.tfr,
  e0: (c) => c.demo.e0,
  unemp: (c) => c.sfc.u,
  gini: (c) => c.demo.gini,
  credit: (c) => c.sfc.credit,
  reserves: (c) => c.sfc.res,
  iq: (c) => c.fiscal.iq,
  trust: (c) => c.soc.trustGen,
  crime: (c) => c.soc.crime,
  inflation: (c) => c.mon.pi,
};

/** O número que a tela mostra: estimativa do censo, relatório sob censura ou valor exato. */
export const shown = (s: Pick<GameState, 'seed' | 'year'>, c: Country, k: Series) =>
  k === 'psi' ? seenPol(s.seed, s.year, c, k).value : isSeen(k) ? seen(s.seed, s.year, c, k).value : VALUE[k](c);

/** No fim do mês, antes de o calendário avançar: guarda o que a tela mostrou, com as estimativas da época. `s.tickIndex` é o tick que acabou de rodar. */
export function record(s: GameState) {
  const c = s.world.countries[s.playerId], t = s.tickIndex;
  if (!c?.pol && !c?.col) return; // o jogador ainda não escolheu, ou o país dele foi anexado neste mês
  s.history = s.history.filter(([h]) => h % 12 === 0 || h > t - 120);
  s.history.push([t, ...SERIES.map((k) => shown(s, c, k))]);
  if (t % 3 === 0) s.quarters = [...s.quarters.slice(-4), structuredClone(c)];
}

export const EXPLAINED = ['gdp', 'wage', 'revenue', 'psi'] as const;
export type Explained = (typeof EXPLAINED)[number];
export type DriverKey =
  | 'harvest' | 'subsidy' | 'pop' | 'tech' | 'crafts' | 'trade' | 'industry' | 'ghost' | 'urban'
  | 'land' | 'customs' | 'tradeAccess' | 'excise' | 'legibility' | 'privilege' | 'structure' | 'boycott' | 'institutions'
  | 'commons' | 'autonomy' | 'cohorts' | 'literacy'
  | 'cycle' | 'income' | 'modernTaxes' | 'inflation' | 'gold' | 'finance' | 'integrity' | 'censorship' | 'colonial' | 'oil'
  | 'wages' | 'elites' | 'service' | 'trust' | 'shock' | 'war' | 'other';
export interface CausalDriver { key: DriverKey; delta: number }

/** Troca, no país `x`, um grupo de fatores pelos valores de `b`. */
type Swap = [DriverKey, (x: Country, b: Country) => void];
const econ = (...ks: (keyof Country['econ'])[]) => (x: Country, b: Country) => ks.forEach((k) => Object.assign(x.econ, { [k]: b.econ[k] }));
const rate = (k: 'land' | 'customs' | 'excise' | 'income'): Swap => [k, (x, b) => (x.policy.rates[k] = b.policy.rates[k])];
const groups = (x: Country, b: Country) => (x.pol = b.pol);
const urban: Swap = ['urban', (x, b) => (x.demo.urban = b.demo.urban)];
const commons: Swap = ['commons', econ('enclosure')];
const war: Swap = ['war', (x, b) => (x.mil = b.mil)];
const recompute = (s: Ctx, x: Country) => output(x, s.world.provinces[x.capital].coastal);

const MODEL: Record<Explained, { value: (s: Ctx, x: Country) => number; swaps: Swap[] }> = {
  gdp: {
    value: (s, x) => (recompute(s, x), x.gdpPerCap),
    swaps: [['harvest', econ('harvest')], ['pop', (x, b) => (x.pop = b.pop)], ['tech', econ('aAgr', 'aMan', 'aInd')], ['crafts', econ('hArt')], ['trade', econ('kMerc', 'merc')], ['industry', econ('theta', 'plan', 'way')], ['ghost', econ('ga')], commons, war, ['cycle', (x, b) => (x.sfc.gap = b.sfc.gap)]],
  },
  wage: {
    value: (s, x) => (recompute(s, x), x.wageRatio),
    swaps: [['harvest', econ('harvest')], ['subsidy', (x, b) => (x.policy.subsidy = b.policy.subsidy)], ['pop', (x, b) => (x.pop = b.pop)], ['tech', econ('aAgr')], ['industry', econ('theta', 'infant')], ['ghost', econ('ga')], commons, war],
  },
  revenue: {
    value: (s, x) => {
      const taxes = TAXES.reduce((t, k) => (k === 'tithe' ? t : t + revenueOf(s, x, k)), 0);
      return taxes + (x.econ.plan ? planSurplus(x, taxes) : 0) + warTax(x) + x.fiscal.colonialRev + x.fiscal.oilRev;
    },
    swaps: [
      // Antes das alíquotas: a era e a alfabetização destravam o IR, e o imposto subido no mesmo ano é da alíquota
      ['institutions', (x, b) => ((x.cest = b.cest), (x.axes = b.axes), (x.era = b.era), (x.demo.literacy = b.demo.literacy))],
      rate('land'), rate('customs'), ['tradeAccess', (x, b) => (x.sfc.access = b.sfc.access)], rate('excise'), rate('income'), ['modernTaxes', (x, b) => MODERN_TAXES.forEach((k) => (x.policy.rates[k] = b.policy.rates[k]))],
      ['inflation', (x, b) => (x.mon = b.mon)],
      ['legibility', (x, b) => (x.fiscal.lAdm = b.fiscal.lAdm)],
      ['integrity', (x, b) => ((x.fiscal.iq = b.fiscal.iq), (x.fiscal.taxFarming = b.fiscal.taxFarming))],
      ['privilege', (x, b) => (x.privest = b.privest)],
      ['structure', (x, b) => (x.econ = b.econ)],
      urban,
      ['autonomy', (x, b) => (x.soc = b.soc)],
      ['boycott', groups],
      ['gold', (x, b) => (x.currency = b.currency)],
      ['war', (x, b) => ((x.mil = b.mil), (x.fiscal.spending.campaign = b.fiscal.spending.campaign))],
      ['colonial', (x, b) => (x.fiscal.colonialRev = b.fiscal.colonialRev)],
      ['oil', (x, b) => (x.fiscal.oilRev = b.fiscal.oilRev)],
    ],
  },
  psi: {
    value: (_, x) => {
      const p = psiParts(x);
      return Math.cbrt(p.mass * p.elite * p.state);
    },
    swaps: [
      ['wages', (x, b) => (x.wageRatio = b.wageRatio)],
      urban,
      ['cohorts', (x, b) => (x.soc = b.soc)],
      ['literacy', (x, b) => (x.demo.literacy = b.demo.literacy)],
      // Com o costume junto: é a diferença entre os dois que cala as massas, e a 1789 muda ambos
      ['censorship', (x, b) => ((x.policy.rates.censorship = b.policy.rates.censorship), (x.policy.target.censorship = b.policy.target.censorship))],
      ['elites', (x, b) => ((x.classes = b.classes), (x.cest = b.cest), (x.privest = b.privest))],
      ['service', (x, b) => (x.fiscal = b.fiscal)],
      ['finance', (x, b) => ((x.sfc = b.sfc), (x.currency = b.currency), (x.centralBank = b.centralBank))],
      ['trust', groups],
    ],
  },
};

/** Parte de Ψ que não vem dos componentes: choques de crise, decreto e revolta ainda ativos. */
const shockOf = (c: Country) => c.pol!.psi.v - Math.cbrt(c.pol!.psi.mass * c.pol!.psi.elite * c.pol!.psi.state);

/**
 * Por que o indicador mudou entre o fechamento trimestral mais antigo guardado (12 meses atrás) e o último.
 * Parte do país antigo, troca um grupo de fatores por vez pelos valores atuais e recalcula com as funções do motor.
 * Compara fechamentos, e não o mês corrente, porque entre trimestres as alíquotas e os grupos mudam sem a receita e Ψ
 * serem recalculados. Devolve os 3 maiores e 'other', que fecham `total`. `now` é o país no mês corrente.
 * shortcut: a ordem fixa das trocas afeta a divisão entre fatores que interagem; média de ordens se confundir o jogador.
 */
export function explain(ind: Explained, s: Ctx, quarters: Country[], now: Country): { total: number; drivers: CausalDriver[] } | null {
  if (quarters.length < 2 || (ind === 'psi' && !now.pol)) return null;
  const a = quarters[0], b = quarters[quarters.length - 1], { value, swaps } = MODEL[ind];
  // Ψ também salta no meio do trimestre, sempre por choque direto: o total acompanha o número da tela
  const end = ind === 'psi' ? now : b;
  const total = VALUE[ind](end) - VALUE[ind](a);
  const all: CausalDriver[] = [];
  if (ind === 'psi') all.push({ key: 'shock', delta: shockOf(end) - shockOf(a) });
  const x = structuredClone(a), to = structuredClone(b);
  let prev = value(s, x);
  for (const [key, swap] of swaps) {
    swap(x, to);
    const v = value(s, x);
    all.push({ key, delta: v - prev });
    prev = v;
  }
  const top = all.sort((p, q) => Math.abs(q.delta) - Math.abs(p.delta)).slice(0, 3).filter((d) => d.delta !== 0);
  return { total, drivers: [...top, { key: 'other', delta: total - top.reduce((t, d) => t + d.delta, 0) }] };
}
