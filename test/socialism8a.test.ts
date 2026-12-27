// Fase 8a: transição socialista (doc 8), COMECON e save v19.
import { describe, expect, it } from 'vitest';
import { DECREE, FISCAL_LEVERS, RULES, WAY_DECREES } from '../src/engine/content/levers.ts';
import { gdp, openness, output } from '../src/engine/economy/organic.ts';
import { dls, eroi, floors, freeTime, leaveWay, matureWay, planShort, primitive, rupture, saturation, setPhase, takeExit, wayFactory } from '../src/engine/economy/planned.ts';
import { eventHook } from '../src/engine/events.ts';
import { newGame1950 } from '../src/engine/gen/world1950.ts';
import { newGame1771 } from '../src/engine/gen/world1771.ts';
import { deserialize, serialize } from '../src/engine/save.ts';
import { joinComecon, members, yearComecon } from '../src/engine/systems/comecon.ts';
import { resolveCrisis } from '../src/engine/systems/crises.ts';
import { agencyOf, decree, enactDue } from '../src/engine/systems/policy.ts';
import { spending, treasury } from '../src/engine/systems/state.ts';
import { gravity } from '../src/engine/systems/trade.ts';
import { nextStep, readiness } from '../src/engine/systems/ways.ts';
import { step } from '../src/engine/tick.ts';
import { SCHEMA_VERSION, type Country, type DecreeId, type GameEvent, type GameState } from '../src/engine/types.ts';
import { available } from '../src/engine/unlock.ts';
import { keepPeace, stripWays } from './helpers.ts';

/** Mundo de 1950 em paz, com o jogador na superpotência planificada ou num país de mercado industrial. */
const world = (kind: 'superPlano' | 'ocidental', seed = 5) => {
  const s = keepPeace(newGame1950(seed)), c = s.world.countries.find((o) => o.archetype === kind)!;
  s.playerId = c.id;
  return { s, c };
};
/** Promulga e aplica já, com o preço da negociação se houver veto. */
const pass = (s: GameState, c: Country, id: DecreeId) => {
  for (const g of Object.values(c.pol!.groups)) g.loy = 0.9;
  expect(decree(s, c, id), id).toBe(true);
  const due = c.policy.pending.find((p) => p.id === id);
  if (due) (due.due = s.tickIndex), enactDue(s, c);
};
/** Cumpre as condições de todas as fases. */
const ideal = (c: Country) => {
  Object.assign(c.econ.way!, { heights: 1, techs: 1, scissors: 1, net: 1, nomen: 0.1, ratchet: 0.03, councils: true });
  c.econ.way!.short = planShort(c.econ.way!);
  Object.assign(c.demo, { literacy: 0.98, e0: 78 });
  c.soc.housing = 0.2;
  const e = c.econ, k = 45000 / c.gdpPerCap; // rico de verdade: o número se refaz no próximo trimestre
  if (k > 1.01) (e.aAgr *= k), (e.aMan *= k), (e.kMerc *= k), (e.aInd *= k), e.plan && (e.plan.a *= k), output(c, false);
  c.era = 6;
  c.econ.inst = 0.8;
  c.econ.adaptYear = [1950, 1950, 1950, 1950]; // a carta da virada já passou
  c.policy.rates.energy = 2;
};
const run = (s: GameState, months: number, each?: () => void) => { for (let m = 0; m < months; m++) (each?.(), step(s, [])); };

describe('ruptura e fase 1', () => {
  it('pede a Era 3 e Estado para isso, e leva técnicos, reservas e privilégio', () => {
    const { s, c } = world('ocidental');
    expect(available(s, c, 'nationalize').ok).toBe(true);
    expect(available(s, { ...c, era: 2 }, 'nationalize').ok).toBe(false);
    expect(available(s, { ...c, cest: 0.3 }, 'nationalize').ok).toBe(false);
    const res = c.sfc.res;
    pass(s, c, 'nationalize');
    const w = c.econ.way!;
    expect([w.phase, w.exit, c.econ.plan]).toEqual([1, null, null]);
    expect(w.techs).toBeGreaterThanOrEqual(0.48);
    expect(w.techs).toBeLessThanOrEqual(0.68);
    expect(c.sfc.res).toBeCloseTo(0.65 * res, 6);
    expect(nextStep(c)).toBe('centralPlanning');
  });

  it('o Estado leva alguns anos para tomar as alturas de comando, e a cota do campo apressa a fábrica e abre a tesoura', () => {
    const years = (quota: number) => {
      const { s, c } = world('ocidental');
      rupture(s, c);
      let n = 0;
      while (c.econ.way!.heights < 0.75 && n < 200) (c.policy.rates.farmQuota = quota), (c.pol!.crisis = null), step(s, []), n++;
      return { n: n / 12, scissors: c.econ.way!.scissors, farm: c.econ.yAgr };
    };
    const soft = years(0), hard = years(100);
    expect(soft.n).toBeGreaterThan(3);
    expect(soft.n).toBeLessThan(10);
    expect(hard.n).toBeLessThan(soft.n);
    expect(hard.scissors).toBeGreaterThan(soft.scissors + 1);
  });

  it('a tesoura aberta demais vira crise, e as saídas a fecham', () => {
    const { s, c } = world('ocidental');
    rupture(s, c);
    c.econ.way!.scissors = 3.2;
    c.policy.rates.farmQuota = 100;
    run(s, 13, () => { if (c.pol!.crisis && c.pol!.crisis.id !== 'scissors') c.pol!.crisis = null; });
    expect(c.pol!.crisis?.id).toBe('scissors');
    resolveCrisis(s, 0);
    expect([c.policy.rates.farmQuota, c.econ.way!.scissors < 3]).toEqual([30, true]);
  });
});

describe('fora da família afim', () => {
  it('qualquer governo pode, com atrito', () => {
    const { s, c } = world('ocidental');
    c.pol!.leader.ideology = 'conservatism';
    expect([available(s, c, 'nationalize').ok, agencyOf(c, 'nationalize')]).toEqual([true, 'friction']);
    for (const m of ['socialism', 'leninism', 'anarchism'] as const) (c.pol!.leader.ideology = m), expect(agencyOf(c, 'nationalize')).toBe('aligned');
  });
});

describe('fase 2', () => {
  it('quem já planifica nasce parado: o produto é o mesmo com e sem a transição', () => {
    const { s, c } = world('superPlano'), y = gdp(c), w = c.econ.way!;
    expect([w.phase, w.short === w.short0, wayFactory(c)]).toEqual([2, true, 1]);
    c.econ.way = null;
    output(c, s.world.provinces[c.capital].coastal);
    expect(gdp(c)).toBeCloseTo(y, 6);
  });

  it('a rede corta a escassez pela metade a cada rodada, e a nomenklatura a atrasa', () => {
    const w = matureWay(1950), at = (net: number) => planShort({ ...w, ratchet: 0, net });
    expect(at(0.25) / at(0)).toBeCloseTo(0.5, 9);
    expect(at(0.5) / at(0)).toBeCloseTo(0.25, 9);
    const grown = (nomen: number) => {
      const { s, c } = world('superPlano');
      run(s, 60, () => ((c.pol!.crisis = null), (c.econ.way!.nomen = nomen), (c.policy.rates.planNet = 2)));
      return c.econ.way!.net;
    };
    expect(grown(0.1)).toBeGreaterThan(1.8 * grown(0.9));
  });
});

describe('salto', () => {
  it('sem condições a indústria perde o que a tela avisou, e a mesma falta não abre outra crise', () => {
    const { s, c } = world('superPlano'), ready = readiness(s, c, 'labourVouchers')!, a = c.econ.plan!.a, seen: string[] = [];
    expect(ready.missing.length).toBeGreaterThan(1);
    expect(ready.cut).toBeGreaterThanOrEqual(0.1);
    pass(s, c, 'labourVouchers');
    expect(c.econ.plan!.a / a).toBeCloseTo(1 - ready.cut, 9);
    expect(c.pol!.crisis?.id).toBe('warCommunism');
    resolveCrisis(s, 0); // insiste
    expect(c.econ.way!.phase).toBe(3);
    run(s, 30, () => { if (c.pol!.crisis) seen.push(c.pol!.crisis.id), (c.pol!.crisis = null); });
    expect(seen).not.toContain('planRetreat');
  });

  it('pular duas fases soma as condições das duas, e nunca passa de 60%', () => {
    const { s, c } = world('superPlano');
    expect(readiness(s, c, 'abolishMoney')!.list.length).toBeGreaterThan(readiness(s, c, 'labourVouchers')!.list.length);
    expect(readiness(s, c, 'abolishMoney')!.cut).toBeLessThanOrEqual(0.6);
  });

  it('as três respostas do Comunismo de Guerra: insistir, voltar e recuar para o preço duplo', () => {
    for (const [option, phase, exit] of [[0, 3, null], [1, 2, null], [2, 2, 'dual']] as const) {
      const { s, c } = world('superPlano');
      pass(s, c, 'labourVouchers');
      resolveCrisis(s, option);
      expect([c.econ.way!.phase, c.econ.way!.exit]).toEqual([phase, exit]);
    }
  });
});

describe('fases 3 e 4', () => {
  it('prontas, avançam sem perda; o Estado segue com receita e sem imposto', () => {
    const { s, c } = world('superPlano');
    ideal(c);
    const a = c.econ.plan!.a;
    expect(readiness(s, c, 'labourVouchers')).toMatchObject({ missing: [], cut: 0 });
    c.debtPct = 40;
    c.policy.rates.farmQuota = 100;
    const phi = c.phiCred;
    pass(s, c, 'labourVouchers');
    expect([c.econ.way!.phase, c.econ.plan!.a, c.pol!.crisis]).toEqual([3, a, null]);
    expect(c.debtPct).toBeLessThan(40 * c.mon.fx + 1);
    expect(c.phiCred).toBeCloseTo(Math.max(0, phi - 0.25), 9);
    for (const k of ['vat', 'income', 'transfers', 'jobless'] as const) expect([c.policy.rates[k], available(s, c, k).ok]).toEqual([0, false]);
    expect(treasury(c)).toBeGreaterThan(40);
    expect(Math.abs(spending(c) - treasury(c))).toBeLessThan(25);
    expect([c.policy.rates.farmQuota, primitive(c)]).toEqual([0, 1]);
    ideal(c);
    expect(readiness(s, c, 'abolishMoney')).toMatchObject({ missing: [], cut: 0 });
    pass(s, c, 'abolishMoney');
    expect([c.econ.way!.phase, nextStep(c)]).toEqual([4, null]);
    expect(freeTime(s.world, c)).toBeGreaterThan(5);
  });

  it('dá para voltar ao plano com moeda por decreto, sem esperar uma crise', () => {
    const { s, c } = world('superPlano');
    expect(available(s, c, 'recentralize').ok).toBe(false);
    setPhase(s, c, 4);
    pass(s, c, 'recentralize');
    expect([c.econ.way!.phase, treasury(c) > 3]).toEqual([2, true]);
  });

  it('quem volta ao dinheiro volta com os impostos de antes: nunca fica sem receita', () => {
    for (const back of [(s: GameState, c: Country) => setPhase(s, c, 2), leaveWay, (s: GameState, c: Country) => takeExit(s, c, 'dual')]) {
      const { s, c } = world('superPlano');
      c.policy.rates.vat = 12;
      setPhase(s, c, 3);
      expect(c.policy.rates.vat).toBe(0);
      back(s, c);
      expect([c.policy.rates.vat, treasury(c) > 3, c.econ.way?.shelf]).toEqual([12, true, undefined]);
    }
  });

  it('sem energia ou sem conselhos a fase não se sustenta, e a carta deixa voltar', () => {
    const { s, c } = world('superPlano');
    ideal(c);
    setPhase(s, c, 4);
    c.econ.way!.councils = false;
    run(s, 13, () => { if (c.pol!.crisis && c.pol!.crisis.id !== 'planRetreat') c.pol!.crisis = null; });
    expect(c.pol!.crisis?.id).toBe('planRetreat');
    resolveCrisis(s, 0);
    expect(c.econ.way!.phase).toBe(3);
  });

  it('medidas: os pisos valem pelo pior, e o choque do petróleo derruba o EROI de quem importa', () => {
    const { s, c } = world('superPlano');
    ideal(c);
    expect([dls(c), saturation(c) >= 1]).toEqual([1, true]);
    c.soc.housing = 0.9;
    expect(dls(c)).toBeCloseTo(floors(c).home, 9);
    c.era = 4;
    c.econ.rent = c.econ.thrift = 0;
    const calm = eroi(s.world, c);
    s.world.global.oil = 2.3;
    expect(eroi(s.world, c)).toBeLessThan(calm);
  });

  it('marco: dez anos sem dinheiro, com conselhos e pisos cobertos', () => {
    const { s, c } = world('superPlano');
    ideal(c);
    setPhase(s, c, 4);
    s.legacy.comSince = s.year - 10;
    run(s, 12, () => (ideal(c), (c.pol!.crisis = null)));
    expect(s.legacy.got.map((x) => x.id)).toContain('communism');
  });
});

describe('saídas', () => {
  it('autogestão: sem plano, com inflação livre; os vícios vêm depois dos anos bons', () => {
    const { s, c } = world('superPlano');
    pass(s, c, 'selfManagement');
    expect([c.econ.plan, c.econ.way!.exit, c.econ.way!.overhang]).toEqual([null, 'self', 0]);
    run(s, 12 * 16, () => { c.pol!.crisis = null; });
    expect(c.econ.way!.overhang).toBeGreaterThan(0.9);
    pass(s, c, 'recentralize');
    expect([c.econ.way!.phase, c.econ.way!.exit, !!c.econ.plan, c.econ.way!.overhang < 0.05]).toEqual([2, null, true, true]);
  });

  it('preço duplo: as filas somem, o comércio volta, e com 75% livre o plano acaba', () => {
    const { s, c } = world('superPlano'), short = c.econ.way!.short, open = openness(c), log: GameEvent[] = [];
    pass(s, c, 'dualTrack');
    run(s, 60, () => { c.pol!.crisis = null; });
    expect(c.econ.way!.short).toBeLessThan(short);
    expect(openness(c) / c.econ.open).toBeGreaterThan(open / c.econ.open);
    c.econ.way!.market = 0.8;
    eventHook.on = (e) => log.push(e);
    run(s, 12, () => { c.pol!.crisis = null; });
    delete eventHook.on;
    expect([c.econ.way, c.econ.plan]).toEqual([null, null]);
    expect(log.some((e) => e.kind === 'way' && e.c === c.id && e.ended && e.ok)).toBe(true);
  });

  it('largar o plano com dinheiro represado solta a inflação', () => {
    const after = (overhang: number) => { const { s, c } = world('superPlano'); c.econ.way!.overhang = overhang; leaveWay(s, c); return c.mon.pi; };
    expect(after(0.6)).toBeGreaterThan(0.5);
    expect(after(0)).toBeLessThan(0.1);
  });

  it('os vícios da autogestão não viram dinheiro represado na saída', () => {
    const { s, c } = world('superPlano');
    takeExit(s, c, 'self');
    c.econ.way!.overhang = 1;
    const pi = c.mon.pi;
    leaveWay(s, c);
    expect(c.mon.pi).toBe(pi);
  });

  it('entrar e sair no mesmo dia não cria produto', () => {
    const { s, c } = world('superPlano'), y = gdp(c);
    takeExit(s, c, 'dual'), setPhase(s, c, 2), leaveWay(s, c);
    output(c, s.world.provinces[c.capital].coastal);
    expect(gdp(c) / y).toBeCloseTo(1, 2);
  });
});

describe('COMECON', () => {
  it('nasce com os satélites em 1950, aproxima os membros e não se mistura com o FMI', () => {
    const { s, c } = world('superPlano'), all = members(s.world), o = all.find((x) => x !== c)!;
    expect([s.world.comecon.lead, all.length > 3, all.every((x) => !x.mon.fund)]).toEqual([c.id, true, true]);
    const inside = gravity(s);
    o.econ.way!.comecon = false;
    const outside = gravity(s), at = (g: typeof inside) => g.dep[g.idx[o.id]][g.idx[c.id]];
    expect(at(inside)).toBeGreaterThan(at(outside));
    expect(available(s, o, 'joinComecon').ok).toBe(true);
    joinComecon(s, o);
    expect(o.econ.way!.comecon).toBe(true);
  });

  it('empresta a quem precisa, e o dinheiro sai de quem dá', () => {
    const { s, c } = world('superPlano'), o = members(s.world).find((x) => x !== c)!;
    o.sfc.res = 0;
    s.playerId = o.id;
    pass(s, o, 'askComecon');
    expect(s.world.war.reparations.some((x) => x.aid && x.from === c.id && x.to === o.id)).toBe(true);
    expect(available(s, o, 'askComecon').ok).toBe(false);
  });

  it('quando o líder larga o plano, quem mais dependia do bloco perde mais', () => {
    const { s, c } = world('superPlano'), was = new Map(members(s.world).map((o) => [o, o.econ.plan!.a]));
    leaveWay(s, c);
    yearComecon(s, gravity(s));
    expect([s.world.comecon.lead, members(s.world).length]).toEqual([-1, 0]);
    const lost = [...was].filter(([o]) => o !== c).map(([o, a]) => 1 - o.econ.plan!.a / a);
    for (const x of lost) expect(x > 0.02 && x <= 0.35, String(x)).toBe(true);
  });
});

describe('estado, tela e save v19', () => {
  it('nenhum decreto da transição cai no orçamento, e a cota do campo não é gasto', () => {
    for (const k of ['farmQuota', 'planNet'] as const) expect([FISCAL_LEVERS.includes(k), (RULES as string[]).includes(k)]).toEqual([false, false]);
    for (const id of WAY_DECREES) expect(DECREE[id].label.length).toBeGreaterThan(5);
    const { c, s } = world('superPlano'), before = spending(c);
    c.policy.rates.farmQuota = 100;
    expect(spending(c)).toBe(before);
    expect(s.world.countries.every((o) => !o.econ.plan || !!o.econ.way)).toBe(true);
  });

  it('um save v18 com plano abre na fase 2, sem salto no produto nem na receita', () => {
    for (const [make, months] of [[newGame1950, 60], [newGame1771, 24]] as const) {
      const s = make(7);
      run(s, months);
      const old = stripWays(JSON.parse(serialize(s)));
      old.schemaVersion = 18;
      const m = deserialize(JSON.stringify(old));
      expect(m.schemaVersion).toBe(SCHEMA_VERSION);
      m.world.countries.forEach((c, i) => {
        const was = s.world.countries[i];
        expect(!!c.econ.way).toBe(!!was.econ.plan);
        if (!c.alive) return;
        was.econ.way = null; // como no motor da v18: plano sem transição
        for (const o of [c, was]) output(o, m.world.provinces[c.capital].coastal);
        expect(gdp(c) / gdp(was)).toBeCloseTo(1, 9);
        expect(treasury(c)).toBeCloseTo(treasury(was), 9);
      });
      run(m, 6);
    }
  });

  it('ida e volta do save e repetição dão o mesmo mundo', () => {
    const { s, c } = world('superPlano');
    pass(s, c, 'dualTrack');
    const twin = deserialize(serialize(s));
    run(s, 24), run(twin, 24);
    expect(serialize(twin)).toBe(serialize(s));
  });
});
