import { afterEach, describe, expect, it } from 'vitest';
import { enqueue, takeDue, type Command } from '../src/engine/commands.ts';
import { eventHook } from '../src/engine/events.ts';
import { newGame1771 } from '../src/engine/gen/world1771.ts';
import { newGame1950 } from '../src/engine/gen/world1950.ts';
import { mulberry32 } from '../src/engine/rng.ts';
import { deserialize, migrate, serialize } from '../src/engine/save.ts';
import { stripIndustry, stripSociety } from './helpers.ts';
import { aiChoose, aiYear } from '../src/engine/systems/ai.ts';
import { checkCrises, optionOk, resolveCrisis, yearCompany } from '../src/engine/systems/crises.ts';
import { TAXES } from '../src/engine/content/levers.ts';
import { signals } from '../src/engine/economy/adapter.ts';
import { FA_CRIT, GROUPS, monthGroups, shock, target, terms, weigh } from '../src/engine/systems/groups.ts';
import { hazards, hNat, pCriseSuc, succession } from '../src/engine/systems/leaders.ts';
import { decree, enactDue } from '../src/engine/systems/policy.ts';
import { updatePsi } from '../src/engine/systems/psi.ts';
import { checkRegime, revolutionTrigger } from '../src/engine/systems/regime.ts';
import { quarterFiscal, rationed, spending, treasury } from '../src/engine/systems/state.ts';
import { step } from '../src/engine/tick.ts';
import { SCHEMA_VERSION, type Country, type GameEvent, type GameState } from '../src/engine/types.ts';
import { available } from '../src/engine/unlock.ts';

afterEach(() => (eventHook.on = undefined));

const sov = (s: GameState, regime = 'Monarquia Absoluta') => s.world.countries.find((c) => c.pol && c.regime === regime)!;
const setLoy = (c: Country, v: number) => GROUPS.forEach((g) => (c.pol!.groups[g].loy = v));
/** Serviço da dívida como fração da receita do Tesouro (é o que o MacroSignals.fiscalStress lê). */
const setSvc = (c: Country, svc: number) => (c.fiscal.spending.debt = svc * treasury(c));
const annual = (m: number) => 1 - (1 - m) ** 12;

describe('líder e sucessão (A6 + B3)', () => {
  it('Gompertz 1771: mediana de óbito ~61 anos e risco crescente com a idade', () => {
    let cum = 0, age = 20;
    while (cum < Math.LN2) cum += hNat((age += 1 / 12), 1);
    expect(age).toBeGreaterThan(58);
    expect(age).toBeLessThan(63);
    expect(hNat(60, 1)).toBeGreaterThan(hNat(40, 1));
    expect(hNat(40, 0.6)).toBeGreaterThan(hNat(40, 1)); // saúde ruim mata mais
  });

  it('P(CriseSuc) bate com a image204', () => {
    expect(pCriseSuc(0, false, 0.5)).toBeCloseTo(0.49);
    expect(pCriseSuc(1, false, 0.5)).toBeCloseTo(0.22);
    expect(pCriseSuc(2, false, 0.5)).toBeCloseTo(0.04);
    expect(pCriseSuc(2, true, 0.5)).toBeCloseTo(0.26);
    expect(pCriseSuc(2, false, 0.9)).toBeCloseTo(0.04 + 0.15 * 0.4);
    expect(pCriseSuc(0, true, 1)).toBeLessThanOrEqual(1);
  });

  it('sucessão: herdeiro claro passa sem crise; sem herdeiro abre o vácuo de 12 meses', () => {
    const s = newGame1771(3), c = sov(s), r = mulberry32(1);
    c.axes.her = 0.9;
    c.pol!.leader = { ...c.pol!.leader, age: 60, heir: 2 };
    expect(succession(c, 0.99, r, 100)).toBe(false);
    expect(c.pol!.leader.age).toBeLessThanOrEqual(40); // o filho
    c.pol!.leader.heir = 0;
    expect(succession(c, 0, r, 100)).toBe(true);
    expect(c.pol!.vacuumUntil).toBe(112);
    c.pol!.leader.heir = 1;
    expect(succession(c, 0.3, r, 200)).toBe(false); // 0,3 > P = 0,22
  });

  it('herdeiro contestado multiplica o golpe por 5 (taxa anual)', () => {
    const s = newGame1771(3), c = sov(s);
    c.axes.her = 0.9;
    c.pol!.vacuumUntil = -1;
    c.pol!.leader.heir = 2;
    const base = annual(hazards(c, 0).coup);
    c.pol!.leader.heir = 1;
    expect(annual(hazards(c, 0).coup) / base).toBeCloseTo(5, 6);
  });
});

describe('Ψ, grupos e crises', () => {
  it('Ψ: tipo França 1788 em 0,75–0,85; tipo Grã-Bretanha < 0,40; mediana de 1771 em 0,35–0,50', () => {
    const s = newGame1771(7);
    const fr = sov(s);
    Object.assign(fr, { wageRatio: 1, cest: 0.45, privest: 0.7 });
    Object.assign(fr.demo, { urban: 0.11, literacy: 0.35 });
    fr.classes.pi[3] = 0.1;
    setSvc(fr, 0.5);
    setLoy(fr, 0.45);
    fr.pol!.psi.shock = 0;
    updatePsi(fr);
    expect(fr.pol!.psi.v).toBeGreaterThan(0.75);
    expect(fr.pol!.psi.v).toBeLessThan(0.85);
    const gb = s.world.countries.find((c) => c.pol && c.archetype === 'maritimo')!;
    Object.assign(gb, { wageRatio: 3, cest: 0.5, privest: 0.34 });
    Object.assign(gb.demo, { urban: 0.2, literacy: 0.5 });
    gb.classes.pi[3] = 0.15;
    setSvc(gb, 0.2);
    setLoy(gb, 0.55);
    gb.pol!.psi.shock = 0;
    updatePsi(gb);
    expect(gb.pol!.psi.v).toBeLessThan(0.4);
    expect(fr.pol!.psi.v).toBeGreaterThan(gb.pol!.psi.v);
    const all = [1000, 1001, 1002, 1003, 1004, 1005, 1006, 1007, 1008, 1009].flatMap((k) => newGame1771(k).world.countries.filter((c) => c.pol).map((c) => c.pol!.psi.v));
    const median = all.sort((a, b) => a - b)[all.length >> 1];
    expect(median).toBeGreaterThan(0.35);
    expect(median).toBeLessThan(0.5);
  });

  it('decreto choca os grupos no enactDue; a opção de crise que promulga não repete o choque', () => {
    const s = newGame1771(5), c = sov(s);
    setLoy(c, 0.6);
    c.privest = 0.7;
    decree(s, c, 'taxPrivileged'); // prazo 0: promulga já
    expect(c.pol!.groups.EA.loy).toBeCloseTo(0.25);
    expect(c.pol!.groups.IR.loy).toBeCloseTo(0.25);
    c.gguild = 0.8;
    decree(s, c, 'abolishGuilds');
    expect(c.pol!.groups.SIN.loy).toBeCloseTo(0.35);
    // pela crise fiscal da Coroa, no país do jogador
    const t = newGame1771(5), p = sov(t);
    t.playerId = p.id;
    setLoy(p, 0.6);
    p.privest = 0.7;
    p.pol!.crisis = { id: 'crownFiscal', opened: 0, trigger: { svc: 50, phi: 0.3 } };
    expect(resolveCrisis(t, 1)).toBe(true);
    expect(p.pol!.groups.EA.loy).toBeCloseTo(0.25);
    expect(p.privest).toBeCloseTo(0.3);
  });

  it('cortar 50% do exército leva a FA abaixo de 0,45 em até 24 meses', () => {
    const s = newGame1771(5), c = sov(s);
    expect(c.pol!.groups.FA.loy).toBeGreaterThanOrEqual(FA_CRIT);
    c.policy.rates.army = c.policy.target.army / 2;
    let months = 0;
    while (c.pol!.groups.FA.loy >= FA_CRIT && months < 36) monthGroups(s, c), months++;
    expect(months).toBeLessThanOrEqual(24);
  });

  it('sem revolta fiscal falsa no início; o recuo restaura as alíquotas de 2 anos antes', () => {
    const s = newGame1771(5);
    const seen: GameEvent[] = [];
    eventHook.on = (e) => seen.push(e);
    for (let m = 0; m < 13; m++) step(s, []);
    expect(seen.some((e) => e.crisis === 'fiscalRevolt')).toBe(false);
    const c = sov(s);
    s.playerId = c.id;
    Object.assign(c.fiscal.ratesHist[0], { land: 1, tithe: 2, customs: 3, excise: 4, income: 0 });
    c.pol!.crisis = { id: 'fiscalRevolt', opened: s.tickIndex, trigger: { rise: 3, lAdm: 0.3, leg: 0.1 } };
    resolveCrisis(s, 0);
    expect(c.policy.rates).toMatchObject({ land: 1, tithe: 2, customs: 3 });
    expect(c.policy.rates.excise).toBeLessThanOrEqual(4);
  });

  it('crise fiscal da Coroa: travas do calote (exceto > 80%) e da tributação sem privilégio', () => {
    const s = newGame1771(5), c = sov(s);
    c.fiscal.lastDefault = s.year - 2;
    setSvc(c, 0.5);
    expect(optionOk(s, c, 'crownFiscal', 0)).toBe(false);
    setSvc(c, 0.85);
    expect(optionOk(s, c, 'crownFiscal', 0)).toBe(true);
    c.privest = 0;
    expect(optionOk(s, c, 'crownFiscal', 1)).toBe(false);
    // IA: sem calote nem tributação e com serviço > 55%, não cai em antecipações
    c.fiscal.lastDefault = s.year - 2;
    setSvc(c, 0.6);
    expect(aiChoose(s, c, 'crownFiscal', mulberry32(1))).toBe(2);
  });

  it('opção que liga o subsídio do pão não o desliga quando já estava ligado', () => {
    const s = newGame1771(5), c = sov(s);
    s.playerId = c.id;
    c.policy.subsidy = true;
    c.pol!.crisis = { id: 'subsistence', opened: 0, trigger: { harvest: 0.7, wr: 0.8 } };
    resolveCrisis(s, 0);
    expect(c.policy.subsidy).toBe(true);
  });

  it('quebra de companhia nunca abre em país sem colônias', () => {
    const s = newGame1771(5);
    for (const c of s.world.countries.filter((c) => c.pol && !s.world.countries.some((o) => o.metropole === c.id))) {
      c.econ.comp = 0.9;
      yearCompany(s, c);
      expect(c.econ.companyLoss).toBe(0);
    }
  });

  it('Gresham abre num país BIM com divergência de 0,6 e não num MET', () => {
    const s = newGame1771(5), c = sov(s), r = mulberry32(1);
    s.playerId = c.id;
    s.month = 6;
    setSvc(c, 0);
    c.pol!.psi.v = 0;
    s.world.global.globalMetallicRatio = 16.1;
    c.fiscal.legalRatio = 15.5;
    c.currency = 'MET';
    checkCrises(s, c, r);
    expect(c.pol!.crisis).toBeNull();
    c.currency = 'BIM';
    checkCrises(s, c, r);
    expect(c.pol!.crisis).toBeNull(); // carência de 12 meses do início
    c.pol!.cooldown = {};
    checkCrises(s, c, r);
    expect(c.pol!.crisis?.id).toBe('gresham');
  });

  it('1789: dispara só com os 4 termos; depois Her = 0 e os decretos do Antigo Regime travam', () => {
    const s = newGame1771(5), c = sov(s);
    const arm = () => {
      setSvc(c, 0.6);
      c.privest = 0.7;
      c.pol!.psi.v = 0.8;
      c.pol!.groups.FA.loy = 0.3;
    };
    arm();
    expect(revolutionTrigger(c)).not.toBeNull();
    for (const off of [() => setSvc(c, 0.4), () => (c.privest = 0.5), () => (c.pol!.psi.v = 0.7), () => (c.pol!.groups.FA.loy = 0.5)]) {
      arm();
      off();
      expect(revolutionTrigger(c)).toBeNull();
    }
    arm();
    c.gguild = 0.6;
    expect(checkRegime(s, c, mulberry32(1))).toBe(true);
    expect(c.axes.her).toBe(0);
    expect(c.regime).toBe('República Revolucionária');
    expect(available(s, c, 'taxPrivileged').ok).toBe(false);
    expect(available(s, c, 'abolishGuilds').ok).toBe(false);
  });
});

describe('IA', () => {
  it('com serviço > 35%, sobe a receita (ou corta o exército) em janeiro', () => {
    const s = newGame1771(5), c = sov(s);
    setSvc(c, 0.5);
    const before = { ...c.policy.rates };
    aiYear(s, c, mulberry32(1));
    const taxUp = (['land', 'customs', 'excise'] as const).some((k) => c.policy.rates[k] > before[k]);
    expect(taxUp || c.policy.rates.army < before.army).toBe(true);
  });
});

describe('crédito racionado e alíquotas efetivas (correção da armadilha fiscal)', () => {
  it('calote corta o crédito: só metade do déficit vira dívida; o superávit abate 100%; colônia fora', () => {
    const s = newGame1771(5), c = sov(s);
    c.debtPct = 50;
    c.fiscal.spending.court = 20; // déficit certo (collect não recalcula a corte)
    const free = structuredClone(c), rat = structuredClone(c);
    rat.fiscal.lastDefault = s.year - 3;
    expect(rationed(s, free)).toBe(false);
    expect(rationed(s, rat)).toBe(true);
    quarterFiscal(s, free);
    quarterFiscal(s, rat);
    const d = spending(free) - treasury(free);
    expect(d).toBeGreaterThan(0);
    expect(free.debtPct).toBeCloseTo(50 + d / 4);
    expect(rat.debtPct).toBeCloseTo(50 + d / 8);
    const sur = structuredClone(c);
    sur.fiscal.lastDefault = s.year - 3;
    sur.fiscal.spending.court = 0;
    sur.policy.rates.army = 0;
    quarterFiscal(s, sur);
    const d2 = spending(sur) - treasury(sur);
    expect(d2).toBeLessThan(0);
    expect(sur.debtPct).toBeCloseTo(50 + d2 / 4);
    const col = s.world.countries.find((o) => o.archetype === 'colonia')!;
    col.fiscal.lastDefault = s.year - 3;
    expect(rationed(s, col)).toBe(false);
  });

  it('nenhum tributo travado nasce com alíquota, nem na meta', () => {
    let locked = 0;
    for (const seed of [1, 2, 3, 4, 5]) {
      const s = newGame1771(seed);
      for (const c of s.world.countries)
        for (const t of TAXES)
          if (!available(s, c, t).ok) {
            locked++;
            expect(c.policy.rates[t]).toBe(0);
            expect(c.policy.target[t]).toBe(0);
          }
    }
    expect(locked).toBeGreaterThan(0);
  });

  it('soldos atrasados: déficit sob crédito racionado derruba a meta da FA; fora do racionamento ou em superávit, não', () => {
    const s = newGame1771(5), c = sov(s);
    const base = target(s, c, 'FA');
    c.fiscal.spending.court += 20;
    expect(target(s, c, 'FA')).toBeCloseTo(base);
    c.fiscal.lastDefault = s.year - 3;
    expect(target(s, c, 'FA')).toBeLessThan(base - 0.25);
    c.fiscal.spending.court = 0;
    expect(signals(c).deficit).toBe(0);
    expect(target(s, c, 'FA')).toBeCloseTo(base);
  });

  it('metade do soldo sem pagar já torna desleal até o exército que apoia o governo', () => {
    const s = newGame1771(5), c = sov(s), pol = c.pol!;
    if (!pol.coalition.includes('FA')) pol.coalition.push('FA');
    expect(target(s, c, 'FA')).toBeGreaterThan(FA_CRIT);
    c.fiscal.lastDefault = s.year - 3;
    c.fiscal.spending.court += treasury(c) - spending(c) + c.policy.rates.army; // déficit do tamanho do exército: metade dele fica sem pagar
    expect(terms(s, c, 'FA').find(([k]) => k === 'arrears')![1]).toBeCloseTo(-0.35, 2);
    expect(target(s, c, 'FA')).toBeLessThan(FA_CRIT);
  });

  it('excise travada não pesa no SIN; dízimo travado não pesa na IR (meta e peso)', () => {
    const s = newGame1771(5), c = sov(s);
    c.fiscal.lAdm = 0.2; // excise travada
    c.policy.rates.excise = 0;
    const sin0 = target(s, c, 'SIN');
    c.policy.rates.excise = 12;
    expect(target(s, c, 'SIN')).toBe(sin0);
    c.fiscal.lAdm = 0.5;
    c.demo.urban = 0.15;
    c.cest = 0.5;
    expect(target(s, c, 'SIN')).toBeLessThan(sin0);
    c.axes.cler = 0.2; // dízimo travado (Cler < 0,25)
    c.policy.rates.tithe = 0;
    const ir0 = target(s, c, 'IR');
    weigh(s, c);
    const w0 = c.pol!.groups.IR.w;
    c.policy.rates.tithe = 10;
    expect(target(s, c, 'IR')).toBe(ir0);
    weigh(s, c);
    expect(c.pol!.groups.IR.w).toBe(w0);
  });

  it('IA não sobe o exército sob crédito racionado, mesmo com a FA abaixo de 0,45', () => {
    const run = (rat: boolean) => {
      const s = newGame1771(5), c = sov(s);
      if (rat) c.fiscal.lastDefault = s.year - 3;
      c.pol!.groups.FA.loy = 0.2;
      const army = c.policy.rates.army;
      aiYear(s, c, mulberry32(1));
      return c.policy.rates.army - army;
    };
    expect(run(false)).toBeGreaterThan(0); // controle: a pressão da FA sobe o soldo
    expect(run(true)).toBeLessThanOrEqual(0);
  });
});

describe('determinismo e saves (2b)', () => {
  const withCrisis = () => {
    const s = newGame1771(9), c = sov(s);
    s.playerId = c.id;
    c.pol!.crisis = { id: 'crownFiscal', opened: 0, trigger: { svc: 50, phi: 0.3 } };
    return s;
  };

  it('replay com crisisChoice é idêntico', () => {
    const run = () => {
      const s = withCrisis(), q: Command[] = [];
      enqueue(q, { kind: 'crisisChoice', option: 2, tickIndex: 0 });
      for (let m = 0; m < 24; m++) step(s, takeDue(q, s.tickIndex));
      return serialize(s);
    };
    expect(run()).toBe(run());
  });

  it('resolveCrisis entre ticks = crisisChoice no início do tick seguinte', () => {
    const a = withCrisis(), b = deserialize(serialize(a));
    expect(resolveCrisis(a, 2)).toBe(true);
    step(a, []);
    step(b, [{ kind: 'crisisChoice', option: 2, tickIndex: 0 }]);
    expect(serialize(a)).toBe(serialize(b));
  });

  it('migração v3→v11 preserva a partida, preenche os históricos e cria a política', () => {
    const now = newGame1771(21);
    const v3: any = JSON.parse(serialize(now));
    Object.assign(v3, { schemaVersion: 3, year: 1790, month: 6, tickIndex: 233, playerId: 4 });
    delete v3.events;
    stripSociety(stripIndustry(v3));
    delete v3.history;
    for (const c of v3.world.countries) {
      delete c.pol;
      delete c.policy.target;
      delete c.econ.companyLoss;
      delete c.fiscal.legalRatio;
      delete c.fiscal.revHist;
      delete c.fiscal.ratesHist;
    }
    const s = migrate(v3);
    expect([s.schemaVersion, s.year, s.month, s.tickIndex, s.playerId]).toEqual([SCHEMA_VERSION, 1790, 6, 233, 4]);
    expect([s.events, s.history, s.quarters]).toEqual([[], [], []]);
    for (const c of s.world.countries) {
      expect(c.fiscal.revHist).toHaveLength(3);
      expect(c.fiscal.ratesHist).toHaveLength(3);
      if (c.pol) expect(c.pol.leader.since).toBe(233);
      if (c.pol) expect(GROUPS.map((g) => c.pol!.groups[g].w).concat(c.pol.psi.v).every(Number.isFinite), c.name).toBe(true);
    }
    expect(s.world.countries.filter((c) => c.pol).length).toBe(now.world.countries.filter((c) => c.pol).length);
    const seen: GameEvent[] = [];
    eventHook.on = (e) => seen.push(e);
    step(s, []);
    expect(seen.some((e) => e.crisis === 'fiscalRevolt')).toBe(false);
  });
});

describe('conformidade, esquecimento e memória', () => {
  /** País de 1771 cuja elite agrária detesta o governo: imposto alto sobre a terra e privilégio nenhum. */
  const sore = (land = 20) => {
    const s = newGame1771(3), c = sov(s);
    c.pol!.coalition = c.pol!.coalition.filter((g) => g !== 'EA');
    c.pol!.leader.ideology = 'conservatism';
    c.policy.rates.land = land;
    c.privest = 0;
    c.demo.literacy = 0;
    const ea = c.pol!.groups.EA, months = (n: number) => { for (let m = 0; m < n; m++) monthGroups(s, c); };
    return { s, c, ea, months };
  };

  it('a distância até 0,50 cai pela metade em 14 anos, e nunca passa de 0,50', () => {
    const { s, c, ea, months } = sore();
    const start = target(s, c, 'EA');
    expect(start).toBeLessThan(0.15);
    months(14 * 12);
    expect(0.5 - target(s, c, 'EA')).toBeCloseTo((0.5 - start) / 2, 3);
    expect(terms(s, c, 'EA').find(([k]) => k === 'conformity')![1]).toBeCloseTo((0.5 - start) / 2, 3);
    months(200 * 12);
    expect(ea.loy).toBeGreaterThan(0.49);
    expect(ea.loy).toBeLessThanOrEqual(0.5);
  });

  it('por pior que seja o imposto, a elite sai da sabotagem em até 20 anos, e a conta do Por quê? fecha', () => {
    const { s, c, ea, months } = sore(40);
    expect(terms(s, c, 'EA').reduce((t, [, v]) => t + v, 0)).toBeCloseTo(0.05, 9);
    months(20 * 12);
    expect(ea.loy).toBeGreaterThan(0.3);
    expect(terms(s, c, 'EA').reduce((t, [, v]) => t + v, 0)).toBeCloseTo(target(s, c, 'EA'), 9);
  });

  it('quem está contente continua contente', () => {
    const { s, c, months } = sore();
    c.pol!.groups.FA.loy = target(s, c, 'FA');
    expect(c.pol!.groups.FA.loy).toBeGreaterThan(0.5);
    const was = c.pol!.groups.FA.loy;
    months(50 * 12);
    expect([c.pol!.groups.FA.loy, c.pol!.groups.FA.calm]).toEqual([was, 0]);
  });

  it('golpe novo irrita de novo; aliviar e apertar também', () => {
    const { s, c, months } = sore(10);
    months(60 * 12);
    const used = target(s, c, 'EA');
    expect(used).toBeGreaterThan(0.45);
    c.policy.rates.land = 18;
    expect(target(s, c, 'EA')).toBeCloseTo(used - 8 / 50, 6);
    c.policy.rates.land = 0;
    months(1);
    c.policy.rates.land = 10;
    expect(target(s, c, 'EA')).toBeCloseTo(0.3, 6);
  });

  it('a mágoa antiga volta um pouco: até 1/6, com leitura e imprensa livre, por imposto ou por decreto', () => {
    const left = (literacy: number, censorship: number, blow: (c: Country) => void) => {
      const { c, ea, months } = sore(10);
      months(60 * 12);
      Object.assign(c.demo, { literacy }), (c.policy.rates.censorship = censorship);
      const was = ea.calm;
      blow(c), months(1);
      return ea.calm / was;
    };
    const tax = (c: Country) => { c.policy.rates.land = 13; }, law = (c: Country) => shock(c, { EA: -0.1 });
    for (const blow of [tax, law]) {
      expect(left(1, 0, blow)).toBeCloseTo(5 / 6, 1);
      expect(left(1, 100, blow)).toBeGreaterThanOrEqual(1);
      expect(left(0, 0, blow)).toBeGreaterThanOrEqual(1);
    }
    // Ajuste miúdo não acorda ninguém
    expect(left(1, 0, (c) => { c.policy.rates.land = 10.5; })).toBeGreaterThanOrEqual(1);
    expect(left(1, 0, (c) => shock(c, { EA: -0.03 }))).toBeGreaterThanOrEqual(1);
  });

  it('com a dor do dia ninguém se conforma: salário de fome dói igual no primeiro ano e no trigésimo', () => {
    const { s, c, months } = sore(0);
    c.wageRatio = 0.8;
    const pain = () => terms(s, c, 'SIN').find(([k]) => k === 'wage')![1], calm = c.pol!.groups.SIN;
    expect(pain()).toBe(-0.15);
    const settled = Math.max(0, 0.5 - (target(s, c, 'SIN') + 0.15));
    months(30 * 12);
    expect(pain()).toBe(-0.15);
    expect(calm.calm).toBeLessThanOrEqual(settled + 1e-9);
  });

  it('governo popular de 1950 a 2024: a elite agrária passa menos de um quarto do tempo com raiva', () => {
    const s = newGame1950(5), c = s.world.countries.find((o) => o.pol && o.archetype === 'recente')!;
    s.playerId = c.id;
    let low = 0, n = 0;
    while (s.year < 2024 && c.pol) {
      Object.assign(c.policy.rates, { land: 40, lvt: 8, wealth: 3 }), (c.privest = 0.1), (c.pol.crisis = null);
      step(s, []), n++;
      low += +((c.pol?.groups.EA.loy ?? 1) < 0.3);
    }
    expect(low / n).toBeLessThan(0.25);
    expect(c.pol!.groups.EA.loy).toBeGreaterThan(0.42);
  });
});

describe('golpes: exército leal e conspiração desfeita', () => {
  it('acima de 0,45 a lealdade reduz o risco até 0,65; abaixo, a conta de sempre', () => {
    const s = newGame1771(3), c = sov(s);
    c.pol!.lastCoup = -1;
    const at = (fa: number, t = 0) => ((c.pol!.groups.FA.loy = fa), annual(hazards(c, t).coup));
    expect(at(0.9) / at(0.45)).toBeCloseTo(0.65, 2);
    expect(at(1)).toBeCloseTo(at(0.9), 12);
    expect(at(0.225) / at(0.45)).toBeCloseTo(3, 1);
  });

  it('golpe frustrado: 0,40 do risco por 3 anos', () => {
    const s = newGame1771(3), c = sov(s);
    const free = annual(hazards(c, 0).coup);
    c.pol!.cooldown.militaryCoup = 36;
    expect(annual(hazards(c, 35).coup) / free).toBeCloseTo(0.4, 2);
    expect(annual(hazards(c, 36).coup)).toBeCloseTo(free, 12);
  });
});
