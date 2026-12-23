// Fase 6b: moeda e Estado modernos (economy/money.ts, impostos e gastos novos, regras 23 e 24 da IA, save v16).
import { describe, expect, it } from 'vitest';
import { CRISES } from '../src/engine/content/crises.ts';
import { MODERN_SPENDS, MODERN_TAXES, noModern } from '../src/engine/content/levers.ts';
import { emptyMoney, expected, informalGoal, live, metallic, offGold, quarterMoney, quarterUnrest, setCurrency, tanzi, TARGET, yearBretton } from '../src/engine/economy/money.ts';
import { gdp } from '../src/engine/economy/organic.ts';
import { interest } from '../src/engine/economy/sfc.ts';
import { SERIES } from '../src/engine/explain.ts';
import { newGame1771 } from '../src/engine/gen/world1771.ts';
import { mulberry32 } from '../src/engine/rng.ts';
import { deserialize, migrate, serialize } from '../src/engine/save.ts';
import { aiYear } from '../src/engine/systems/ai.ts';
import { bankLimits, optionOk } from '../src/engine/systems/crises.ts';
import { decree, enactDue, leverRange, setLever } from '../src/engine/systems/policy.ts';
import { collect, revenueOf, spending, treasury } from '../src/engine/systems/state.ts';
import { step } from '../src/engine/tick.ts';
import { SCHEMA_VERSION, type Country, type Currency, type GameState } from '../src/engine/types.ts';
import { available, CEDULAR, rateCap } from '../src/engine/unlock.ts';
import { stripMoney } from './helpers.ts';

/** Um país rico da Era 4 com banco central, num mundo que já fez a conferência. */
function rich(seed = 5, currency: Currency = 'FIAT'): { s: GameState; c: Country } {
  const s = newGame1771(seed), c = s.world.countries.find((o) => o.pol && o.archetype === 'maritimo')!;
  Object.assign(s.world.global, { front: 4.6, ideas: 5000, conference: 1932 });
  Object.assign(c, { era: 4, cest: 0.7, kcad: 0.7, centralBank: true, phiCred: 0.6, gdpPerCap: 12000 });
  c.econ.theta = 0.5;
  c.econ.bFin = 0.5;
  c.demo.literacy = 0.9;
  Object.assign(c.mon, { informal: 0.2 });
  Object.assign(c.fiscal, { iq: 0.7, taxFarming: false, consolidated: true });
  setCurrency(c, currency);
  return { s, c };
}
const quarters = (s: GameState, c: Country, n: number, deficit = 0) => { for (let k = 0; k < n; k++) quarterMoney(s.world, c, deficit, false); };

describe('preços', () => {
  it('no metal a inflação não corre sozinha; no papel ela converge para a meta', () => {
    const metal = rich(5, 'MET'), paper = rich(5, 'FIAT');
    metal.c.mon.pi = paper.c.mon.pi = 0.08;
    quarters(metal.s, metal.c, 40);
    paper.c.mon.independent = true; // o banco sobe e desce o juro sozinho
    quarters(paper.s, paper.c, 80);
    expect(Math.abs(metal.c.mon.pi)).toBeLessThan(0.02);
    expect(metal.c.mon.reer).toBe(1);
    expect(paper.c.mon.pi).toBeGreaterThan(-0.01);
    expect(paper.c.mon.pi).toBeLessThan(0.05);
  });

  it('juro acima do neutro derruba a inflação com atraso, e abaixo dele a alimenta', () => {
    const at = (rate: number, n: number) => { const { s, c } = rich(); c.mon.pi = c.mon.trend = 0.06; c.policy.rates.policyRate = rate; quarters(s, c, n); return c.mon.pi; };
    expect(at(14, 1)).toBeCloseTo(at(2, 1), 3); // no primeiro trimestre quase nada chega
    expect(at(14, 16)).toBeLessThan(at(2, 16) - 0.01);
  });

  it('déficit coberto por banco submisso vira inflação; autonomia corta esse caminho', () => {
    const run = (independent: boolean) => { const { s, c } = rich(); Object.assign(c.mon, { independent, cred: 0.2 }); quarters(s, c, 24, 10); return c.mon; };
    expect(run(false).pi).toBeGreaterThan(run(true).pi + 0.02);
    expect(run(true).cred).toBeGreaterThan(run(false).cred);
  });

  it('a credibilidade se perde mais rápido do que se ganha', () => {
    const { s, c } = rich();
    c.mon.cred = 0.6;
    c.mon.trend = c.mon.pi = 0.3;
    quarters(s, c, 1);
    const lost = 0.6 - c.mon.cred;
    Object.assign(c.mon, { cred: 0.1, pi: TARGET, trend: TARGET });
    quarters(s, c, 1);
    expect(lost).toBeGreaterThan(2 * (c.mon.cred - 0.1));
  });

  it('inflação que ninguém esperava corrói a dívida em moeda própria e a receita no caminho', () => {
    const { s, c } = rich();
    c.debtPct = 100;
    Object.assign(c.mon, { pi: 0.5, trend: 0.05, cred: 0.8, fx: 0 });
    expect(tanzi(c)).toBeLessThan(0.85);
    quarters(s, c, 4);
    expect(c.debtPct).toBeLessThan(85);
    expect(tanzi({ ...c, currency: 'MET', mil: { ...c.mil, ws: null } })).toBe(1);
  });

  it('Bretton Woods empresta a credibilidade da âncora', () => {
    const { c } = rich(5, 'BW');
    Object.assign(c.mon, { pi: 0.1, cred: 0.1 });
    expect(expected(c)).toBeLessThan(expected({ ...c, currency: 'FIAT' }) - 0.03);
  });

  it('a agitação social sobe com desemprego e carestia, e a transferência acalma', () => {
    const calm = (transfers: number) => { const { c } = rich(); Object.assign(c.mon, { pi: 0.4 }); c.sfc.u = 0.25; c.policy.rates.transfers = transfers; for (let k = 0; k < 20; k++) quarterUnrest(c); return c.mon.unrest; };
    expect(calm(0)).toBeGreaterThan(0.4);
    expect(calm(10)).toBeLessThan(calm(0) - 0.08);
  });
});

describe('acordos e trocas de moeda', () => {
  it('o banco autônomo escolhe o juro no lugar do governo', () => {
    const { s, c } = rich();
    Object.assign(c.mon, { independent: true, pi: 0.1, trend: 0.1 });
    c.policy.rates.policyRate = 0;
    expect(available(s, c, 'policyRate').ok).toBe(false);
    quarters(s, c, 1);
    expect(c.policy.rates.policyRate).toBeGreaterThan(8);
  });

  it('Bretton Woods nasce dois anos depois da conferência e rui quando a âncora infla', () => {
    const { s, c } = rich();
    s.world.hegemony.id = c.id;
    s.year = 1933;
    yearBretton(s);
    expect(s.world.global.bretton).toBe(-1);
    s.year = 1934;
    yearBretton(s);
    expect([s.world.global.bretton, s.world.global.anchor, c.currency]).toEqual([1934, c.id, 'BW']);
    c.mon.trend = 0.08;
    yearBretton(s);
    expect(s.world.global.bretton).toBe(-2);
    expect(['FIAT', 'FLOAT']).toContain(c.currency);
    yearBretton(s);
    expect(s.world.global.bretton).toBe(-2); // não renasce
  });

  it('largar o ouro leva ao metal nas Eras 0 a 2 e ao papel depois', () => {
    const { c } = rich(5, 'GOLD');
    expect(offGold(c)).toBe('FIAT');
    expect(offGold({ ...c, era: 2 })).toBe('MET');
  });

  it('trocar de moeda não herda um aperto que ninguém pediu', () => {
    const { s, c } = rich(5, 'MET'), before = interest(c);
    setCurrency(c, 'FLOAT');
    quarters(s, c, 1);
    expect(c.mon.tight[1]).toBeCloseTo(0, 2);
    expect(Math.abs(interest(c) - before)).toBeLessThan(0.01);
  });

  it('só quem tem papel ou câmbio flutuante escolhe o juro', () => {
    for (const [currency, ok] of [['MET', false], ['GOLD', false], ['BW', false], ['FIAT', true], ['FLOAT', true]] as const) {
      const { s, c } = rich(5, currency);
      expect(available(s, c, 'policyRate').ok, currency).toBe(ok);
      expect(metallic(c)).toBe(currency === 'MET' || currency === 'GOLD');
    }
  });

  it('o jogador pode ir e voltar da autonomia do banco central', () => {
    const { s, c } = rich();
    expect(decree(s, c, 'bankIndependence')).toBe(true);
    s.tickIndex += 60;
    enactDue(s, c);
    expect(c.mon.independent).toBe(true);
    expect(decree(s, c, 'endIndependence')).toBe(true);
    enactDue(s, c);
    expect(c.mon.independent).toBe(false);
  });
});

describe('o Estado moderno', () => {
  it('em 1771 toda alavanca moderna está travada e vale zero', () => {
    const s = newGame1771(5);
    for (const c of s.world.countries) for (const k of [...MODERN_TAXES, ...MODERN_SPENDS]) {
      expect(c.policy.rates[k]).toBe(0);
      if (c.pol) expect(available(s, c, k).ok, k).toBe(false);
    }
  });

  it('o imposto de renda para no teto cedular até virar progressivo, e tem curva de Laffer', () => {
    const { s, c } = rich();
    expect(rateCap({ ...c, era: 2 }, 'income', 50)).toBe(CEDULAR);
    expect(rateCap(c, 'income', 50)).toBe(50);
    const take = (k: 'income' | 'vat' | 'corp', v: number) => { c.policy.rates[k] = v; return revenueOf(s, c, k); };
    expect(take('income', 10)).toBeCloseTo(10 * (take('income', 1)), 9); // até 15% é como antes
    expect(take('income', 50) / 50).toBeLessThan(take('income', 15) / 15);
    expect(take('vat', 20)).toBeGreaterThan(take('vat', 10));
  });

  it('gasto social entra no orçamento, e cada linha rende o que promete', () => {
    const { s, c } = rich();
    collect(s, c);
    const G = spending(c);
    for (const k of ['health', 'transfers', 'admin'] as const) c.policy.rates[k] = 5;
    collect(s, c);
    expect(spending(c) - G).toBeCloseTo(15, 9);
    expect(informalGoal({ ...c, policy: { ...c.policy, rates: { ...c.policy.rates, payroll: 30 } } })).toBeGreaterThan(informalGoal(c));
  });

  it('a IA monta um Estado social pago, sem estourar a dívida', () => {
    const { s, c } = rich();
    Object.assign(s.world.global, { front: 5.5 });
    c.debtPct = 40;
    for (let y = 0; y < 25; y++) (s.year = 1980 + y), aiYear(s, c, mulberry32(y)), collect(s, c);
    const social = c.policy.rates.health + c.policy.rates.transfers + c.policy.rates.schools;
    expect(social).toBeGreaterThan(10);
    expect(treasury(c)).toBeGreaterThan(22);
    expect(treasury(c) - spending(c)).toBeGreaterThan(-5);
  });

  it('sem saída nos impostos, a IA corta o maior gasto', () => {
    const { s, c } = rich();
    Object.assign(c.policy.rates, { transfers: 18, health: 10, admin: 12 });
    c.debtPct = 200;
    collect(s, c);
    const G = spending(c);
    aiYear(s, c, mulberry32(1));
    collect(s, c);
    expect(spending(c)).toBeLessThan(G);
  });

  it('alavancas pedidas respeitam a faixa de cada uma', () => {
    const { s, c } = rich();
    for (const k of Object.keys(noModern()) as (keyof ReturnType<typeof noModern>)[]) {
      setLever(s, c, k, 1e6);
      expect(c.policy.rates[k], k).toBeLessThanOrEqual(leverRange(c, k)[1] + 1e-9);
    }
  });
});

describe('crises da moeda', () => {
  it('cada uma tem uma saída livre para qualquer país moderno', () => {
    for (const id of ['hyperinflation', 'stagflation', 'balanceSheet', 'middleIncome', 'informalSpiral'] as const) for (const currency of ['MET', 'BW', 'FIAT'] as const) {
      const { s, c } = rich(5, currency);
      expect(CRISES[id].options.some((_, k) => optionOk(s, c, id, k)), `${id} ${currency}`).toBe(true);
    }
  });

  it('estabilizar derruba a hiperinflação; seguir emitindo não', () => {
    const run = (k: number) => { const { s, c } = rich(); Object.assign(c.mon, { pi: 0.8, trend: 0.4, cred: 0.05 }); CRISES.hyperinflation.options[k].act!(s, c, {}); quarters(s, c, 8, 8); return c.mon.pi; };
    expect(run(0)).toBeLessThan(0.2);
    expect(run(2)).toBeGreaterThan(run(0) + 0.1);
  });

  it('depois da conferência os bancos aguentam um excesso maior de crédito', () => {
    const g = newGame1771(5).world.global;
    expect(bankLimits(g)).toEqual([10, 2]);
    expect(bankLimits({ ...g, conference: 1932 })).toEqual([15, 6]);
  });
});

describe('save v16', () => {
  it('um save v15 ganha a moeda parada, a série da inflação, e segue sem NaN', () => {
    const s = newGame1771(15);
    s.playerId = s.world.countries.find((c) => c.pol)!.id;
    for (let k = 0; k < 24; k++) step(s, []);
    const old = { ...stripMoney(JSON.parse(serialize(s))), schemaVersion: 15 }, m = migrate(structuredClone(old));
    expect(m.schemaVersion).toBe(SCHEMA_VERSION);
    expect(m.history.every((row) => row.length === 1 + SERIES.length)).toBe(true);
    expect(m.world.countries.map(gdp)).toEqual(s.world.countries.map(gdp));
    expect(m.world.countries.every((c) => c.mon.pi === 0 && c.mon.cred === emptyMoney().cred)).toBe(true);
    m.world.countries[0].mon.kg[0] = 9; // dois países não dividem o mesmo vetor
    expect(m.world.countries[1].mon.kg[0]).toBe(1);
    m.world.countries[0].mon.kg[0] = 1;
    expect(migrate(structuredClone(old))).toEqual(m);
    expect(deserialize(serialize(m))).toEqual(m);
    for (let k = 0; k < 24; k++) step(m, []);
    expect(m.world.countries.every((c) => !c.alive || (Number.isFinite(c.gdpPerCap) && Number.isFinite(c.mon.pi) && Number.isFinite(c.debtPct)))).toBe(true);
  });

  it('emitir para a guerra liga a inflação no metal, e a paz a desliga', () => {
    const { c } = rich(5, 'MET');
    expect(live(c)).toBe(false);
    Object.assign(c.mil, { ws: 0, finance: 'fiat' });
    expect(live(c)).toBe(true);
  });
});
