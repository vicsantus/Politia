import { describe, expect, it } from 'vitest';
import { bestToday, coalAccess, initIndustry, obstacles, quarterIndustry, takeoff, yearIndustry } from '../src/engine/economy/industry.ts';
import { agronomy, gdp, NO_INDUSTRY, output, quarterEconomy, wageBase } from '../src/engine/economy/organic.ts';
import { eventHook } from '../src/engine/events.ts';
import { explain, type Explained } from '../src/engine/explain.ts';
import { seen, seenPol, type SeenKey } from '../src/engine/observed.ts';
import { newGame1771 } from '../src/engine/gen/world1771.ts';
import { migrate, serialize } from '../src/engine/save.ts';
import { aiYear } from '../src/engine/systems/ai.ts';
import { checkCrises, optionOk } from '../src/engine/systems/crises.ts';
import { decree, setLever } from '../src/engine/systems/policy.ts';
import { initCulture } from '../src/engine/systems/society.ts';
import { initInstitutions, quarterFiscal, spending, treasury, yearFiscal } from '../src/engine/systems/state.ts';
import { mulberry32 } from '../src/engine/rng.ts';
import { step } from '../src/engine/tick.ts';
import { SCHEMA_VERSION, type Country, type GameEvent, type GameState } from '../src/engine/types.ts';
import { available } from '../src/engine/unlock.ts';
import { stripIndustry, stripRegimes, stripSociety } from './helpers.ts';

const sov = (s: GameState, ok: (c: Country) => boolean = () => true) => s.world.countries.find((c) => c.pol && ok(c))!;
const finite = (v: unknown): boolean => (typeof v === 'number' ? Number.isFinite(v) : !v || typeof v !== 'object' || Object.values(v).every(finite));
/** Grã-Bretanha de 1771: salário alto, carvão perto, guildas fracas, propriedade segura. */
const britain = (c: Country) => {
  Object.assign(c, { wageRatio: 3.2, coal: 0.8, gguild: 0.25, uknow: 0.55, cest: 0.6 });
  Object.assign(c.axes, { leg: 0.5, lib: 0.45 });
  c.fiscal.rSov = 0.035;
};

describe('retorno das máquinas (B2)', () => {
  it('compensa na Grã-Bretanha e não na França; guildas e juros altos bloqueiam', () => {
    const s = newGame1771(3), c = sov(s);
    britain(c);
    const gb = takeoff(s, c);
    expect(gb.omega).toBeGreaterThan(3.5);
    expect(gb.omega).toBeLessThan(5);
    expect(gb.irr).toBeGreaterThan(gb.hurdle);
    expect(gb.dTheta).toBeGreaterThan(0);
    expect(takeoff(s, { ...c, gguild: 0.9 }).irr).toBeLessThan(gb.irr);
    expect(takeoff(s, { ...c, fiscal: { ...c.fiscal, rSov: 0.4 } }).dTheta).toBe(0);
    Object.assign(c, { wageRatio: 1.2, coal: 0.35, gguild: 0.7 });
    Object.assign(c.axes, { leg: 0.05, lib: 0.15 });
    c.fiscal.rSov = 0.065;
    const fr = takeoff(s, c);
    expect(fr.omega).toBeLessThan(1.3);
    expect(fr.irr).toBeLessThan(fr.hurdle);
    expect(fr.dTheta).toBe(0);
  });

  it('o que segura: ordena pelo ganho e zera quem já está no nível do pioneiro', () => {
    const s = newGame1771(3), c = sov(s);
    britain(c);
    Object.assign(c, { gguild: 0.9, wageRatio: 3.2 });
    const before = serialize(s), o = obstacles(s, c);
    expect(o[0].key).toBe('guilds');
    expect(o.find((x) => x.key === 'wage')!.gain).toBe(0);
    expect(o.find((x) => x.key === 'know')!.gain).toBe(0);
    const t = takeoff(s, c), fixed = takeoff(s, { ...c, gguild: 0.3 });
    expect(o[0].gain).toBeCloseTo(fixed.irr - t.irr, 12);
    expect(serialize(s)).toBe(before);
  });

  it('Δθ fica no clip do doc e θ nunca passa de 0,55', () => {
    const s = newGame1771(3), c = sov(s);
    britain(c);
    c.wageRatio = 20;
    s.world.global.mach = 2;
    expect(takeoff(s, c).dTheta).toBeLessThanOrEqual(0.025);
    for (let q = 0; q < 200; q++) {
      const before = c.econ.theta;
      c.wageRatio = 20;
      quarterIndustry(s);
      expect(c.econ.theta - before).toBeLessThanOrEqual(0.025 / 4 + 1e-12);
      expect(c.econ.theta).toBeLessThanOrEqual(0.55);
    }
    expect(c.econ.theta).toBe(0.55);
  });

  it('carvão acessível tem teto 1 e sobe com os canais', () => {
    const c = sov(newGame1771(3));
    Object.assign(c, { coal: 0.3 });
    const before = coalAccess(c);
    c.econ.canals = 0.5;
    expect(coalAccess(c)).toBeCloseTo(before + 0.2, 12);
    Object.assign(c, { coal: 0.9 });
    expect(coalAccess(c)).toBe(1);
  });
});

describe('produto com indústria', () => {
  it('acres fantasmas nascem neutros e output() é idempotente', () => {
    const s = newGame1771(4);
    for (const c of s.world.countries) {
      expect(c.econ.ga).toBe(c.econ.ga0);
      const before = [c.gdpPerCap, c.wageRatio, c.debtPct];
      output(c, s.world.provinces[c.capital].coastal);
      expect([c.gdpPerCap, c.wageRatio, c.debtPct].map((v) => +v.toPrecision(12))).toEqual(before.map((v) => +v.toPrecision(12)));
    }
    expect(s.world.countries.some((c) => c.econ.ga0 > 0)).toBe(true); // há metrópole com colônias
  });

  it('θ tira gente do campo e dos ofícios sem contar ninguém duas vezes', () => {
    const c = sov(newGame1771(4)), e = c.econ, la0 = c.pop * e.agrLabor;
    const man0 = e.yMan;
    e.theta = 0.3;
    output(c, true);
    expect(e.yMan).toBeCloseTo(0.7 * man0, 6);
    expect(e.yInd).toBeCloseTo(0.3 * c.pop * e.aInd, 6);
    expect(la0 * 0.7 + (c.pop - la0) * 0.7 + 0.3 * c.pop).toBeCloseTo(c.pop, 9);
    expect(gdp(c)).toBeCloseTo(e.yAgr + e.yMan + e.yMerc + e.yInd, 9);
    expect(c.gdpPerCap).toBeCloseTo(gdp(c) / c.pop, 9);
  });

  it('a nascente corta 5% do salário só até θ = 0,22', () => {
    const c = sov(newGame1771(4));
    const wage = (theta: number, infant: boolean) => {
      Object.assign(c.econ, { theta, infant });
      output(c, true);
      return c.wageRatio;
    };
    expect(wage(0.1, true)).toBeCloseTo(0.95 * wage(0.1, false), 9);
    expect(wage(0.22, true)).toBe(wage(0.22, false));
    const s = newGame1771(4), d = sov(s);
    Object.assign(d.econ, { theta: 0.1, infant: true });
    const near = takeoff(s, d).hurdle;
    d.econ.theta = 0.22;
    expect(takeoff(s, d).hurdle - near).toBeCloseTo(0.02, 12);
  });
});

describe('divergência e difusão', () => {
  it('o protecionismo reduz a desindustrialização', () => {
    const run = (merc: number) => {
      const s = newGame1771(6), c = sov(s), lead = sov(s, (o) => o !== c);
      Object.assign(c.econ, { open: 0.5, merc });
      lead.econ.theta = 0.4;
      const a0 = c.econ.aMan;
      for (let q = 0; q < 40; q++) quarterIndustry(s);
      return c.econ.aMan / a0;
    };
    expect(run(0)).toBeLessThan(1);
    expect(run(0.9)).toBeGreaterThan(run(0));
  });

  it('as máquinas só barateiam com 2 países na Era 2, e a era nunca volta', () => {
    const s = newGame1771(6), [a, b] = s.world.countries.filter((c) => c.pol), seen: GameEvent[] = [];
    const ready = (c: Country) => (Object.assign(c.econ, { theta: 0.3 }), Object.assign(c, { coal: 0.8, uknow: 0.7 }));
    eventHook.on = (e) => seen.push(e);
    ready(a);
    for (let q = 0; q < 8; q++) quarterIndustry(s);
    expect([a.era, s.world.global.perezEra < 2, s.world.global.mach]).toEqual([2, true, 0]);
    ready(b);
    for (let q = 0; q < 8; q++) quarterIndustry(s);
    expect(s.world.global.perezEra).toBe(2);
    expect(s.world.global.mach).toBeGreaterThan(0);
    eventHook.on = undefined;
    expect(seen.filter((e) => e.kind === 'era' && e.era === 2).map((e) => [e.c, !!e.first])).toEqual([[a.id, true], [b.id, false]]);
    a.econ.theta = 0.01;
    quarterIndustry(s);
    expect(a.era).toBe(2);
  });

  it('a fronteira de renda nunca cai', () => {
    const s = newGame1771(6), c = sov(s, (c) => c.pop > 5);
    c.gdpPerCap = 9000;
    yearIndustry(s.world);
    c.gdpPerCap = 1000;
    yearIndustry(s.world);
    expect(s.world.global.yFrontier).toBe(9000);
  });

  it('100 anos: nenhum NaN, θ nos limites, colônia aberta não quebra e alguém se industrializa', () => {
    const s = newGame1771(1004);
    for (let m = 0; m < 1200; m++) step(s, []);
    expect(finite(s)).toBe(true);
    for (const c of s.world.countries.filter((c) => c.alive)) {
      expect(c.econ.theta).toBeGreaterThanOrEqual(0);
      expect(c.econ.theta).toBeLessThanOrEqual(0.55);
      expect(c.gdpPerCap, c.name).toBeGreaterThan(400);
      expect(c.econ.aMan, c.name).toBeGreaterThan(0);
    }
    expect(s.world.countries.some((c) => c.era === 2)).toBe(true);
  });
});

describe('alavancas da indústria', () => {
  it('patentes e nascente travam com o motivo e, promulgadas, não repetem', () => {
    const s = newGame1771(8), c = sov(s), lead = sov(s, (o) => o !== c);
    c.axes.lib = 0.1;
    c.demo.literacy = 0.1;
    expect(available(s, c, 'patents').falta).toEqual(['liberdades ≥ 0,20', 'alfabetização > 15%']);
    Object.assign(c.axes, { lib: 0.4 });
    c.demo.literacy = 0.4;
    c.econ.bFin = 0.5;
    expect(available(s, c, 'infantIndustry').falta).toEqual(['um país à frente com indústria ≥ 10%']);
    lead.econ.theta = 0.2;
    const merc = c.econ.merc, know = c.uknow;
    expect(decree(s, c, 'patents') && decree(s, c, 'infantIndustry')).toBe(true);
    for (let m = 0; m < 13; m++) step(s, []);
    expect([c.econ.patents, c.econ.infant]).toEqual([true, true]);
    expect(c.econ.merc).toBeCloseTo(Math.min(1, merc + 0.2), 9);
    expect(available(s, c, 'patents').ok || available(s, c, 'infantIndustry').ok).toBe(false);
    expect(c.uknow).toBeGreaterThan(know);
  });

  it('patentes aceleram o conhecimento, com metade do ritmo na Era 0', () => {
    const gain = (patents: boolean, era: 0 | 1) => {
      const s = newGame1771(8), c = sov(s);
      c.econ.patents = patents;
      c.era = era;
      const u = c.uknow;
      for (let q = 0; q < 4; q++) quarterIndustry(s);
      return c.uknow - u;
    };
    const free = gain(false, 1);
    expect(gain(true, 1) - free).toBeCloseTo(2 * (gain(true, 0) - free), 3);
  });

  it('canais custam no Tesouro e enchem a malha', () => {
    const s = newGame1771(8), c = sov(s);
    const before = spending(c);
    expect(setLever(s, c, 'canals', 2)).toBe(true);
    quarterFiscal(s, c);
    expect(c.fiscal.spending.canals).toBe(2);
    expect(spending(c)).toBeGreaterThan(before + 1.9);
    for (let q = 0; q < 40; q++) quarterIndustry(s);
    expect(c.econ.canals).toBeGreaterThan(0.2);
    expect(c.econ.canals).toBeLessThan(0.35);
  });

  it('a IA corta canais no aperto fiscal e investe com folga', () => {
    const s = newGame1771(8), c = sov(s, (c) => c.archetype === 'maritimo');
    britain(c);
    c.policy.rates.canals = 1;
    c.fiscal.spending.debt = 0.5 * treasury(c); // serviço a 50% da receita
    aiYear(s, c, mulberry32(1));
    expect(c.policy.rates.canals).toBe(0.5);
    c.coal = 0.6;
    Object.assign(c.fiscal.spending, { debt: 0, army: 0, court: 0 }); // superávit sem dívida
    aiYear(s, c, mulberry32(1));
    expect(c.policy.rates.canals).toBe(1);
  });
});

describe('agitação ludista', () => {
  /** Janeiro, no tick real: θ salta no ano e o salário segue (ou não) parado. */
  const january = (prep: (c: Country) => void) => {
    const s = newGame1771(9), c = sov(s, (c) => c.gguild < 0.6);
    s.playerId = c.id;
    for (let m = 0; m < 48; m++) {
      c.pol!.crisis = null;
      step(s, []);
    }
    c.pol!.crisis = null;
    c.pol!.cooldown = { crownFiscal: 1e9, gresham: 1e9, riot: 1e9, subsistence: 1e9, fiscalRevolt: 1e9, corruptionScandal: 1e9, ethnicCivilWar: 1e9, cascade: 1e9, wave1848: 1e9, impeachment: 1e9, autogolpe: 1e9, planStagnation: 1e9, pactOffer: 1e9 };
    prep(c);
    step(s, []); // janeiro de 1775
    return { s, c };
  };

  it('abre pelo caminho do tick quando θ sobe e o salário está parado', () => {
    const { s, c } = january((c) => (c.econ.theta += 0.02));
    expect(c.pol!.crisis?.id).toBe('luddite');
    expect(c.pol!.crisis!.trigger.rise).toBeGreaterThan(0.8);
    c.gguild = 1;
    expect([0, 1, 2].map((k) => optionOk(s, c, 'luddite', k))).toEqual([true, false, true]);
    c.gguild = 0.5;
    expect(optionOk(s, c, 'luddite', 1)).toBe(true);
  });

  it('não abre com o salário subindo nem com θ parado', () => {
    expect(january((c) => ((c.econ.theta += 0.02), (c.econ.kappa *= 1.1))).c.pol!.crisis).toBeNull();
    expect(january(() => {}).c.pol!.crisis).toBeNull();
  });

  it('respeita a trava de 24 meses', () => {
    const { s, c } = january((c) => ((c.econ.theta += 0.02), (c.pol!.cooldown.luddite = 1e9)));
    expect(c.pol!.crisis).toBeNull();
    c.pol!.cooldown.luddite = 0;
    s.month = 1;
    checkCrises(s, c, mulberry32(1));
    expect(c.pol!.crisis!).toMatchObject({ id: 'luddite' });
  });
});

describe('"Por quê?" e saves da 3a', () => {
  it('com θ subindo, "outros" fica pequeno e a indústria aparece como causa', () => {
    const s = newGame1771(1004), keys = new Set<string>();
    s.playerId = sov(s, (c) => c.archetype === 'maritimo').id;
    const c = s.world.countries[s.playerId];
    britain(c);
    Object.assign(c.econ, { kappa: c.econ.kappa * (3.2 / wageBase(c)) });
    let leftover = 0, size = 0;
    for (let q = 0; q < 200; q++) {
      for (let m = 0; m < 3; m++) (c.pol!.crisis = null), step(s, []);
      for (const ind of ['gdp', 'wage', 'revenue', 'psi'] as Explained[]) {
        const e = explain(ind, s, s.quarters, c);
        if (!e) continue;
        expect(e.drivers.reduce((t, d) => t + d.delta, 0)).toBeCloseTo(e.total, 8);
        const scale = ind === 'gdp' ? 100 : 1;
        leftover += Math.abs(e.drivers.at(-1)!.delta) / scale;
        size += Math.abs(e.total) / scale;
        e.drivers.forEach((d) => keys.add(d.key));
      }
    }
    expect(c.econ.theta).toBeGreaterThan(0.1);
    expect(leftover / size).toBeLessThan(0.15);
    expect(keys.has('industry')).toBe(true);
  });

  it('migração v5→v10 mantém o produto, ganha a coluna de θ e avança sem NaN', () => {
    const s = newGame1771(12);
    s.playerId = sov(s).id;
    // O save migrado não tem arrendamento fiscal, para a receita não mudar
    for (const c of s.world.countries) if (c.fiscal.taxFarming) initInstitutions(c, true), initCulture(c);
    Object.assign(s, { history: [[0, 1, 2, 3, 4, 0.5, 6]] });
    const before = s.world.countries.map((c) => [c.gdpPerCap, c.wageRatio]);
    const m = migrate({ ...stripSociety(stripIndustry(JSON.parse(serialize(s)))), schemaVersion: 5 });
    // Colunas antigas corrigidas pelo desvio da estimativa de hoje; as novas repetem a estimativa de hoje
    const c = s.world.countries[s.playerId], guess = (k: SeenKey) => seen(s.seed, s.year, c, k).value;
    const row = [0, guess('gdp') / c.gdpPerCap, (2 * guess('wage')) / c.wageRatio, 3, 4, 0.5 + seenPol(s.seed, s.year, c, 'psi').value - c.pol!.psi.v, (6 * guess('pop')) / c.pop, 0, guess('urban'), guess('literacy'), guess('tfr'), guess('e0'), guess('unemp'), guess('gini'), c.sfc.credit, c.sfc.res, guess('iq'), guess('trust'), guess('crime'), 0];
    expect(m.schemaVersion).toBe(SCHEMA_VERSION);
    expect(m.history).toHaveLength(1);
    m.history[0].forEach((v, i) => expect(v).toBeCloseTo(row[i], 9));
    expect(m.world.countries.map((c) => [c.gdpPerCap, c.wageRatio])).toEqual(before);
    // 1º mês: igual ao mundo que o gerador faz hoje, menos os traços do líder (4b), sorteados à parte
    expect(stripRegimes(structuredClone(m)).world).toEqual(stripRegimes(structuredClone(s)).world);
    for (let i = 0; i < 15; i++) step(m, []);
    expect(finite(m)).toBe(true);
  });

  it('cada país ganha a sua cópia dos campos novos', () => {
    const s = newGame1771(12), [a, b] = s.world.countries;
    expect(a.econ.hist).not.toBe(b.econ.hist);
    expect(NO_INDUSTRY.hist).toEqual([]);
    initIndustry(s.world);
    quarterEconomy(a, true);
    expect(b.econ.hist).toHaveLength(4);
  });
});

describe('saída da armadilha: escola, bancos e o que a tela promete', () => {
  /** Reino continental de 1771 com povo que lê, sem dívida nem calote. */
  const realm = () => {
    const s = newGame1771(224953100), c = s.world.countries.find((o) => o.archetype === 'continental')!;
    Object.assign(c, { debtPct: 0, uknow: 0.8 });
    c.demo.literacy = 0.8;
    c.fiscal.lastDefault = -1;
    return { s, c };
  };

  it('a escola sobe o salário no campo só com gasto acima de 0,5% do PIB, e só antes do vapor', () => {
    const { c } = realm(), at = (schools: number, era: Country['era'] = 0) => ((c.policy.rates.schools = schools), (c.era = era), agronomy(c));
    expect([at(0), at(0.5), at(1.5, 2)]).toEqual([0, 0, 0]);
    expect(at(1)).toBeCloseTo(at(1.5) / 2, 9);
    expect(at(2)).toBe(at(1.5));
    const wage = (schools: number) => {
      const x = structuredClone(c);
      Object.assign(x, { era: 0 }), (x.policy.rates.schools = schools);
      for (let q = 0; q < 120; q++) quarterEconomy(x, true);
      return x.wageRatio;
    };
    expect(wage(1.5) / wage(0)).toBeGreaterThan(1.4); // 30 anos
  });

  it('o que a IA gasta em escola antes do vapor fica abaixo do limiar: o mundo não muda', () => {
    const s = newGame1771(31);
    for (let m = 0; m < 12 * 40; m++) step(s, []);
    expect(s.world.countries.filter((c) => c.alive && agronomy(c) > 0)).toEqual([]);
  });

  it('pagar em dia abre os bancos até os decretos que pedem 0,30; calote recente ou dívida alta, não', () => {
    const after = (f: (c: Country) => void) => {
      const { s, c } = realm();
      f(c);
      for (let y = 1771; y < 1801; y++) yearFiscal(c, 0, 0, y);
      return { bank: c.econ.bFin, falta: available({ ...s, year: 1801 }, c, 'consolidateDebt').falta };
    };
    const good = after(() => {}), broke = after((c) => (c.fiscal.lastDefault = 1799)), debtor = after((c) => (c.debtPct = 60));
    expect(good.bank).toBeGreaterThan(0.3);
    expect(good.falta).toEqual([]);
    for (const bad of [broke, debtor]) expect(bad.bank).toBeLessThan(0.25);
    expect(debtor.falta[0]).toMatch(/^profundidade bancária > 0,30 \(hoje 0,\d\d\)$/);
  });

  it('bestToday soma tudo o que o jogador pode decretar, e não promete salário nem máquinas estrangeiras', () => {
    const { s, c } = realm(), now = takeoff(s, c), best = bestToday(s, c);
    expect(best).toBeGreaterThan(now.irr - now.hurdle);
    expect(best).toBeLessThan(0); // com o salário de 1771, nem tudo junto basta
    c.wageRatio = 3;
    expect(bestToday(s, c)).toBeGreaterThan(0);
  });
});
