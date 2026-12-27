// Fase 6d: petróleo, modelos, eleições, sociedade moderna, crises dos docs 3 e 5, policrise, legado e save v18.
import { afterEach, describe, expect, it } from 'vitest';
import { CRISES } from '../src/engine/content/crises.ts';
import { canEmbargo, demand, oilShare, placeOil, thirst } from '../src/engine/economy/oil.ts';
import { gdp } from '../src/engine/economy/organic.ts';
import { eventHook } from '../src/engine/events.ts';
import { generateGeography } from '../src/engine/gen/geography.ts';
import { newGame1771 } from '../src/engine/gen/world1771.ts';
import { mulberry32 } from '../src/engine/rng.ts';
import { deserialize, migrate, serialize } from '../src/engine/save.ts';
import { aiChoose } from '../src/engine/systems/ai.ts';
import { crisisOf, openCrisis, optionOk, resolveCrisis } from '../src/engine/systems/crises.ts';
import { mood, pLose, pollDay, RULE } from '../src/engine/systems/elections.ts';
import { cutSupply, yearOil } from '../src/engine/systems/energy.ts';
import { viability } from '../src/engine/systems/ideology.ts';
import { monthLeader } from '../src/engine/systems/leaders.ts';
import { countCrisis, emptyLegacy, medianVoter, model, modelGain, POLY, recentCrises, yearLegacy, yearModern } from '../src/engine/systems/modern.ts';
import { decree } from '../src/engine/systems/policy.ts';
import { syncRegime } from '../src/engine/systems/regime.ts';
import { affPol } from '../src/engine/systems/society.ts';
import { collect, treasury } from '../src/engine/systems/state.ts';
import { chooseCountry } from '../src/engine/systems/territory.ts';
import { step } from '../src/engine/tick.ts';
import { SCHEMA_VERSION, type Country, type CrisisId, type GameEvent, type GameState } from '../src/engine/types.ts';
import { available, votes } from '../src/engine/unlock.ts';
import { stripModern } from './helpers.ts';

afterEach(() => (eventHook.on = undefined));
const clock = (seed = 7) => mulberry32(seed);
const NEW: CrisisId[] = ['energyShock', 'chokepoint', 'constitutionalImpasse', 'contestedElection', 'generalStrike', 'pandemic', 'housingCrisis', 'diversionaryWar', 'ecoCatastrophe', 'demographicWinter', 'pensionLock'];

/** Uma democracia rica da Era 5, num mundo do fim do século XX. */
function rich(seed = 5): { s: GameState; c: Country } {
  const s = newGame1771(seed), c = s.world.countries.filter((o) => o.pol).sort((a, b) => gdp(b) - gdp(a))[0];
  Object.assign(s.world.global, { front: 5.4, ideas: 9000, conference: 1932, bretton: -2 });
  Object.assign(s, { year: 1990, tickIndex: (1990 - 1771) * 12 });
  Object.assign(c, { era: 5, cest: 0.75, kcad: 0.7, centralBank: true, currency: 'FLOAT', gdpPerCap: 25000 });
  Object.assign(c.axes, { her: 0, pol: 0.85, lib: 0.8, leg: 0.7, pers: 0.15, mil: 0.1, part: 0.1 });
  c.econ.theta = 0.5;
  c.demo.literacy = 0.95;
  c.fiscal.iq = 0.7;
  syncRegime(s, c);
  return { s, c };
}

describe('petróleo', () => {
  it('as jazidas saem da semente, com sorteio à parte, e poucas províncias as têm', () => {
    for (const seed of [1, 42, 1000]) {
      const { geometry, provinces } = generateGeography(seed), again = structuredClone(provinces);
      placeOil(provinces, geometry.centroids, seed), placeOil(again, geometry.centroids, seed);
      expect(again).toEqual(provinces);
      const land = provinces.filter((p) => p.land), rich = land.filter((p) => p.oil > 0).length / land.length;
      expect(rich).toBeGreaterThan(0.01);
      expect(rich).toBeLessThan(0.45);
      expect(provinces.filter((p) => !p.land).every((p) => p.oil === 0)).toBe(true);
    }
  });

  it('antes da Era 4 do mundo não vale nada, e a transição energética o desvaloriza', () => {
    const g = newGame1771(5).world.global;
    expect(demand(g)).toBe(0);
    expect(demand({ ...g, front: 5 })).toBe(1);
    expect(demand({ ...g, front: 7 })).toBeLessThan(0.5);
    const s = newGame1771(5);
    yearOil(s, clock());
    expect(s.world.countries.every((c) => c.econ.rent === 0 && c.fiscal.oilRev === 0)).toBe(true);
  });

  /** O país vira dono de todo o petróleo do mundo. */
  const sheikh = (saving: boolean, iq: number) => {
    const { s, c } = rich();
    s.world.provinces.forEach((p) => (p.oil = p.owner === c.id ? 0.5 : 0));
    c.econ.saving = saving;
    c.fiscal.iq = iq;
    const a = c.econ.aMan;
    yearOil(s, clock());
    return { s, c, growth: c.econ.aMan / a - 1 };
  };

  it('a renda entra no Tesouro, amaldiçoa o governo fraco, e o fundo protege', () => {
    const weak = sheikh(false, 0.3), clean = sheikh(false, 0.95), fund = sheikh(true, 0.3);
    expect(weak.c.econ.rent).toBeGreaterThan(0.5);
    collect(weak.s, weak.c);
    expect(treasury(weak.c)).toBeGreaterThan(weak.c.fiscal.oilRev);
    expect(weak.growth).toBeLessThan(0);
    expect(clean.growth).toBeGreaterThan(weak.growth);
    expect(fund.growth).toBeGreaterThan(weak.growth);
    expect(fund.c.econ.fund).toBeGreaterThan(0);
    expect(fund.c.fiscal.oilRev).toBeLessThan(weak.c.fiscal.oilRev);
  });

  it('o jogador cria e gasta o fundo, e pode embargar se tem 15% do mundo', () => {
    const { s, c } = sheikh(false, 0.7);
    c.econ.rent = 10;
    s.world.global.oil = 1; // o ano pode ter trazido um choque
    expect(oilShare(s.world, c)).toBe(1);
    expect(canEmbargo(s.world, c)).toBe(true);
    expect(decree(s, c, 'oilFund')).toBe(true);
    c.econ.saving = true;
    expect(available(s, c, 'spendFund').ok).toBe(true);
    const price = s.world.global.oil;
    s.playerId = c.id;
    expect(decree(s, c, 'oilEmbargo')).toBe(true);
    expect(s.world.global.oil).toBeGreaterThan(price + 0.7);
    expect(available(s, c, 'oilEmbargo').ok).toBe(false); // o preço já subiu
  });

  it('um corte de oferta abre a crise em quem importa, e não em quem vende', () => {
    const { s, c } = rich();
    s.world.provinces.forEach((p) => (p.oil = 0));
    s.playerId = c.id;
    expect(thirst(c)).toBeGreaterThan(0.9);
    const pi = c.mon.pi;
    cutSupply(s, undefined, clock());
    expect(crisisOf(c)?.id).toBe('energyShock');
    expect(c.mon.pi).toBeGreaterThan(pi + 0.03);
    resolveCrisis(s, 0);
    expect(thirst(c)).toBeLessThan(0.75);
    expect(thirst({ ...c, econ: { ...c.econ, rent: 20 } })).toBe(0);
  });
});

describe('modelos', () => {
  it('o rótulo sai das leis e muda com elas', () => {
    const { s, c } = rich(), g = s.world.global, r = c.policy.rates;
    Object.assign(r, { health: 0, transfers: 0, schools: 1, subsidies: 0, customs: 5 });
    expect(model(g, c)).toBe('market');
    r.customs = 30;
    expect(model(g, c)).toBe('isi');
    Object.assign(r, { customs: 10, subsidies: 2 });
    c.econ.open = 0.4;
    expect(model(g, c)).toBe('asian');
    Object.assign(r, { health: 6, transfers: 8 });
    expect(model(g, c)).toBe('welfare');
    expect(model({ ...g, front: 3.5 }, c)).toBeNull();
  });

  it('meta de exportar ensina a fábrica, e tarifa alta sem ela a acomoda', () => {
    const { c } = rich(), gain = (rates: object) => modelGain({ ...c, econ: { ...c.econ, open: 0.4 }, policy: { ...c.policy, rates: { ...c.policy.rates, subsidies: 0, customs: 10, ...rates } } });
    expect(gain({})).toBe(0);
    expect(gain({ subsidies: 2 })).toBeGreaterThan(0.003);
    expect(gain({ customs: 40 })).toBeLessThan(-0.003);
  });
});

describe('eleições', () => {
  it('só quem vota tem calendário, e o mandato segue a regra', () => {
    const { s, c } = rich();
    expect(votes(c)).toBe(true);
    for (const rule of ['smd', 'twoRound', 'pr'] as const) {
      c.pol!.rule = rule;
      c.pol!.nextVote = s.tickIndex;
      expect(pollDay(c, s.tickIndex)).toBe(true);
      expect(c.pol!.nextVote - s.tickIndex).toBe(RULE[rule].term);
      expect(pollDay(c, s.tickIndex + 1)).toBe(false);
    }
    const king = s.world.countries.find((o) => o.pol && !votes(o))!;
    expect(pollDay(king, 0)).toBe(false);
    expect(king.pol!.nextVote).toBe(-1);
  });

  it('desemprego e inflação derrubam o governo; crescimento o salva', () => {
    const { c } = rich(), calm = mood(c);
    const bad = { ...c, sfc: { ...c.sfc, u: 0.2, gap: -0.04 }, mon: { ...c.mon, trend: 0.15 } };
    expect(mood(bad)).toBeGreaterThan(calm + 0.3);
    expect(mood({ ...c, sfc: { ...c.sfc, gap: 0.05 } })).toBeLessThan(calm);
    expect(pLose(bad, 0.08)).toBeGreaterThan(pLose(c, 0.08));
  });

  it('fora do dia da eleição, a democracia não troca de governo por sorteio', () => {
    const { s, c } = rich(), out: GameEvent[] = [], r = clock();
    eventHook.on = (e) => e.kind === 'rotation' && e.c === c.id && out.push(e);
    const days: number[] = [];
    for (let m = 0; m < 1200; m++) {
      Object.assign(c.pol!.leader, { age: 45, health: 1 });
      const next = c.pol!.nextVote, n = out.length;
      monthLeader(s, c, r);
      if (out.length > n) days.push(s.tickIndex - next);
      s.tickIndex++;
    }
    expect(out.length).toBeGreaterThan(3); // um golpe pode acabar com as eleições no caminho
    expect(days.every((d) => d === 0)).toBe(true);
  });

  it('o jogador troca a regra e volta, e antecipa a eleição no parlamentarismo', () => {
    const { s, c } = rich();
    for (const [id, rule] of [['voteProportional', 'pr'], ['voteTwoRound', 'twoRound'], ['voteDistrict', 'smd']] as const) {
      expect(available(s, c, id).ok, id).toBe(true);
      c.pol!.rule = rule;
      expect(available(s, c, id).ok, id).toBe(false);
    }
    const split = affPol(c);
    c.pol!.rule = 'pr';
    expect(affPol(c)).toBeLessThan(split);
    c.regime = 'Democracia Parlamentar';
    expect(decree(s, c, 'snapElection')).toBe(true);
    expect(c.pol!.nextVote).toBe(s.tickIndex + 2);
    c.regime = 'República Presidencial';
    expect(available(s, c, 'snapElection').ok).toBe(false);
  });

  it('eleição contestada: aceitar entrega o cargo; ficar custa liberdade', () => {
    for (const k of [0, 1, 2]) {
      const { s, c } = rich(), was = c.pol!.leader.name, lib = c.axes.lib;
      s.playerId = c.id;
      openCrisis(s, c, 'contestedElection', { split: 0.5 }, clock());
      expect(resolveCrisis(s, k)).toBe(true);
      expect(c.pol!.leader.name === was).toBe(k !== 0);
      if (k === 1) expect(c.pol!.nextVote).toBe(s.tickIndex + 4);
      expect(c.axes.lib < lib).toBe(k === 2);
    }
  });
});

describe('crises novas', () => {
  it('toda opção está livre, resolve sem NaN, e a IA escolhe uma que existe', () => {
    const trigger = { price: 2, dep: 80, other: 0, icn: 40, psi: 0.5, split: 0.5, unemp: 12, pi: 9, sev: 0.8, ready: 0.5, housing: 0.8, cost: 2, tfr: 1.3, old: 28, debt: 100, age: 51, loy: 0.4 };
    for (const id of NEW) for (let k = 0; k < CRISES[id].options.length; k++) {
      const { s, c } = rich(), other = s.world.countries.find((o) => o.pol && o !== c)!.id;
      s.playerId = c.id;
      openCrisis(s, c, id, { ...trigger, other }, clock());
      expect(optionOk(s, c, id, k), `${id} ${k}`).toBe(true);
      expect(resolveCrisis(s, k), `${id} ${k}`).toBe(true);
      expect([c.pop, c.debtPct, c.mon.pi, c.soc.housing, c.econ.kMerc, c.pol!.psi.v].every(Number.isFinite), `${id} ${k}`).toBe(true);
      expect(aiChoose(s, c, id, clock(k), { ...trigger, other })).toBeLessThan(CRISES[id].options.length);
    }
  });

  it('na pandemia, hospital e isolamento salvam gente, e as contas do povo fecham', () => {
    const deaths = (k: number, ready: number) => {
      const { s, c } = rich(), was = c.pop, land = () => s.world.provinces.reduce((t, p) => t + (p.owner === c.id ? p.pop : 0), 0), before = land();
      s.playerId = c.id;
      openCrisis(s, c, 'pandemic', { sev: 1, ready }, clock());
      resolveCrisis(s, k);
      expect(c.soc.ages.reduce((a, b) => a + b, 0)).toBeCloseTo(c.pop, 9);
      expect(land() / before).toBeCloseTo(c.pop / was, 9);
      return was - c.pop;
    };
    expect(deaths(0, 0)).toBeGreaterThan(deaths(0, 1));
    expect(deaths(0, 0.5)).toBeGreaterThan(deaths(1, 0.5));
    expect(deaths(1, 0.5)).toBeGreaterThan(deaths(2, 0.5));
  });

  it('obras de prevenção compram 20 anos sem catástrofe; o socorro, só os 5 de costume', () => {
    const until = (k: number) => { const { s, c } = rich(); s.playerId = c.id; openCrisis(s, c, 'ecoCatastrophe', { cost: 2 }, clock()); resolveCrisis(s, k); return c.pol!.cooldown.ecoCatastrophe! - s.tickIndex; };
    expect([until(1), until(2)]).toEqual([60, 240]);
  });

  it('três crises em 24 meses fazem uma policrise, que passa', () => {
    const { s, c } = rich(), psi = c.pol!.psi.shock;
    for (let k = 0; k < POLY.count; k++) countCrisis(s, c, 'bankingCrisis'), (s.tickIndex += 6);
    expect(recentCrises(c, s.tickIndex)).toBe(3);
    expect(c.pol!.psi.shock).toBeGreaterThan(psi);
    countCrisis(s, c, 'pactOffer'); // convite não conta
    expect(recentCrises(c, s.tickIndex)).toBe(3);
    expect(recentCrises(c, s.tickIndex + 24)).toBe(0);
  });
});

describe('sociedade e ideias', () => {
  it('nada disto existe antes da Era 3 do mundo', () => {
    const s = newGame1771(5), was = JSON.stringify(s.world);
    yearModern(s, clock());
    expect(JSON.stringify(s.world)).toBe(was);
  });

  it('a cidade que cresce sem construir aperta a moradia; o eleitor envelhece com o povo', () => {
    const { s, c } = rich();
    const run = (canals: number) => { const x = structuredClone(s), o = x.world.countries[c.id]; o.policy.rates.canals = canals; for (let y = 0; y < 15; y++) (o.demo.urban = Math.min(0.9, o.demo.urban + 0.01)), yearModern(x, clock(y)); return o.soc.housing; };
    expect(run(0)).toBeGreaterThan(run(3) + 0.05);
    const old = { ...c, soc: { ...c.soc, ages: [1, 1, 2, 3, 4] } }, young = { ...c, soc: { ...c.soc, ages: [4, 3, 2, 1, 0.3] } };
    expect(medianVoter(old)).toBeGreaterThan(medianVoter(young) + 8);
  });

  it('em paz, a nação antiga já não domina a política moderna; a guerra a reacende', () => {
    const { s, c } = rich();
    c.soc.nativism = 0.1;
    const calm = viability(s.world, c).nationalism;
    expect(calm).toBeLessThan(0.7);
    c.mil.ws = 0;
    expect(viability(s.world, c).nationalism).toBeGreaterThan(calm + 0.2);
  });
});

describe('legado', () => {
  it('cada marco sai uma vez, com o ano, e não mexe no mundo', () => {
    const { s, c } = rich(), seen: GameEvent[] = [];
    s.playerId = c.id;
    eventHook.on = (e) => e.kind === 'legacy' && seen.push(e);
    for (const o of s.world.countries) if (o !== c) o.era = 0;
    c.forcedLabor = 0;
    s.legacy.slaves = true;
    for (const o of s.world.countries) if (o.metropole === c.id) o.forcedLabor = 0;
    s.legacy.demSince = s.year - 80;
    const world = JSON.stringify(s.world);
    yearLegacy(s), yearLegacy(s);
    expect(s.legacy.got.map((x) => x.id).sort()).toEqual(['abolition', 'democracy', 'industry']);
    expect(seen).toHaveLength(3);
    expect(JSON.stringify(s.world)).toBe(world);
  });
});

describe('troca de país', () => {
  it('os marcos ficam, e a contagem recomeça no país novo', () => {
    const { s, c } = rich(), next = s.world.countries.find((o) => o.pol && o !== c)!;
    Object.assign(s, { playerId: c.id, handover: { lostName: c.name, annexerId: next.id }, legacy: { got: [{ id: 'industry', year: 1820 }], slaves: true, demSince: 1920, storm: 1980, comSince: 1990 } });
    expect(chooseCountry(s, next.id)).toBe(true);
    expect(s.legacy).toEqual({ got: [{ id: 'industry', year: 1820 }], slaves: false, demSince: -1, storm: -1, comSince: -1 });
  });
});

describe('save v18', () => {
  it('um save v17 ganha as mesmas jazidas de um mundo novo e segue', () => {
    const s = newGame1771(15);
    s.playerId = s.world.countries.find((c) => c.pol)!.id;
    for (let k = 0; k < 12; k++) step(s, []);
    const old = { ...stripModern(JSON.parse(serialize(s))), schemaVersion: 17 }, m = migrate(structuredClone(old));
    expect([m.schemaVersion, m.legacy]).toEqual([SCHEMA_VERSION, emptyLegacy()]);
    expect(m.world.provinces.map((p) => p.oil)).toEqual(s.world.provinces.map((p) => p.oil));
    expect(migrate(structuredClone(old))).toEqual(m);
    expect(deserialize(serialize(m))).toEqual(m);
    for (let k = 0; k < 24; k++) step(m, []);
    expect(m.world.countries.every((c) => !c.alive || Number.isFinite(c.gdpPerCap))).toBe(true);
  });

  it('replay idêntico num mundo moderno', () => {
    const { s } = rich(), a = structuredClone(s), b = structuredClone(s);
    for (let k = 0; k < 60; k++) step(a, []), step(b, []);
    expect(serialize(a)).toBe(serialize(b));
  });
});
