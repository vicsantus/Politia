import { describe, expect, it } from 'vitest';
import { ADAPT, ADAPTS, ADAPT_YEARS, adaptsOf, TURN } from '../src/engine/content/eras.ts';
import { D1_BANDS, outOfBand } from '../src/engine/d1.ts';
import { access, capability, inForce, modernity, quarterEra, science, tide } from '../src/engine/economy/eras.ts';
import { coalAccess } from '../src/engine/economy/industry.ts';
import { gdp, output } from '../src/engine/economy/organic.ts';
import { activatePlan } from '../src/engine/economy/plan.ts';
import { newGame1771 } from '../src/engine/gen/world1771.ts';
import { mulberry32 } from '../src/engine/rng.ts';
import { migrate, serialize } from '../src/engine/save.ts';
import { checkCrises, crisisOf, resolveCrisis } from '../src/engine/systems/crises.ts';
import { holdConference, partition, pFreedom, pFreedomWar, yearOrder } from '../src/engine/systems/order.ts';
import { decree, decreeShock, enactDue, revokes } from '../src/engine/systems/policy.ts';
import { skillMods } from '../src/engine/systems/skills.ts';
import { step } from '../src/engine/tick.ts';
import { available, coloniesOf, isColony } from '../src/engine/unlock.ts';
import { SCHEMA_VERSION, type AdaptId, type Country, type GameState } from '../src/engine/types.ts';
import { stripEras } from './helpers.ts';

const world = (seed = 5) => newGame1771(seed);
/** Um soberano com tudo o que a Era 3 pede. */
function modern(s: GameState, era: Country['era'] = 3): Country {
  const c = s.world.countries.find((o) => o.pol && o.archetype === 'maritimo')!;
  Object.assign(c, { era, cest: 0.7 });
  c.econ.theta = 0.5;
  c.demo.literacy = 0.9;
  s.world.global.front = Math.max(s.world.global.front, era);
  s.world.global.ideas = 5000;
  return c;
}
const quarters = (s: GameState, c: Country, n: number) => { for (let k = 0; k < n; k++) quarterEra(s, c); };

describe('eras 2 a 6', () => {
  it('instala a tecnologia, rende mais na segunda metade e passa de era', () => {
    const s = world(), c = modern(s), a0 = c.econ.aInd;
    while (c.econ.inst < 0.5) quarterEra(s, c);
    const half = Math.log(c.econ.aInd / a0);
    while (c.era === 3) quarterEra(s, c);
    expect(c.era).toBe(4);
    expect(c.econ.inst).toBe(0);
    expect(Math.log(c.econ.aInd / a0) - half).toBeGreaterThan(1.5 * half);
  });

  it('a Era 3 pede indústria e leitura, e a Era 6 é a última', () => {
    const s = world(), c = modern(s, 2);
    c.econ.theta = 0.1;
    quarters(s, c, 400);
    expect([c.era, c.econ.inst]).toEqual([2, 1]);
    c.econ.theta = 0.5;
    c.demo.literacy = 0.3;
    quarters(s, c, 1);
    expect(c.era).toBe(2);
    c.demo.literacy = 0.9;
    quarters(s, c, 1);
    expect(c.era).toBe(3);
    Object.assign(c, { era: 6 });
    quarters(s, c, 400);
    expect([c.era, c.econ.inst]).toEqual([6, 1]);
  });

  it('a ciência do mundo freia o pioneiro precoce e empurra o atrasado; quem está atrás corre mais', () => {
    const g = world().world.global;
    Object.assign(g, { front: 4, ideas: 1056 });
    expect(science(g)).toBeCloseTo(1, 9);
    expect(science({ ...g, ideas: 800 })).toBeLessThan(0.5);
    expect(science({ ...g, ideas: 1500 })).toBeGreaterThan(2);
    const pace = (front: number) => { const s = world(), c = modern(s); s.world.global.front = front; quarterEra(s, c); return c.econ.inst / science(s.world.global); };
    expect(pace(5)).toBeGreaterThan(1.5 * pace(3));
  });

  it('antes da Era 3 nada muda: sem medicina moderna, energia importada nem difusão', () => {
    const s = world();
    for (let k = 0; k < 360; k++) step(s, []);
    expect(s.world.global.front).toBeLessThan(3);
    expect(modernity(s.world.global)).toBe(0);
    expect(tide(s.world.global)).toBe(0);
    for (const c of s.world.countries) expect([c.econ.energy, Object.keys(c.econ.adapt).length]).toEqual([0, 0]);
    expect(s.world.global.conference).toBe(-1);
  });

  it('com o líder na Era 4, quem está na Era 0 cresce e o campo solta braços; o Estado capaz cresce mais', () => {
    const grow = (cest: number) => {
      const s = world(), c = s.world.countries.find((o) => o.pol && o.archetype === 'agrario')!, was = [c.econ.aMan, c.econ.agrLabor, c.soc.j0];
      Object.assign(s.world.global, { front: 4.5, yFrontier: 30000 });
      c.cest = cest;
      quarters(s, c, 40);
      expect(c.econ.agrLabor).toBeLessThan(was[1]);
      expect(c.soc.j0).toBeGreaterThan(was[2]);
      return c.econ.aMan / was[0];
    };
    expect(grow(0.7)).toBeGreaterThan(grow(0.3));
    expect(grow(0.3)).toBeGreaterThan(1);
  });

  it('a energia importada vale carvão, e a dependência absorve menos da metade', () => {
    const s = world(), c = modern(s);
    c.coal = c.econ.canals = 0;
    s.world.global.front = 5;
    quarterEra(s, c);
    expect(coalAccess(c)).toBeCloseTo(0.6, 9);
    const o = s.world.countries.find(isColony)!, free = { ...o, col: null };
    expect(capability(o)).toBeCloseTo(0.45 * capability(free), 9);
    expect(access(c)).toBeGreaterThan(access(o));
  });

  it('a planificação também recebe o ganho da era', () => {
    const s = world(), c = modern(s, 4);
    output(c, true);
    activatePlan(s, c);
    const a = c.econ.plan!.a, ind = c.econ.aInd;
    quarters(s, c, 60);
    expect(c.econ.plan!.a).toBeGreaterThan(1.1 * a);
    expect(c.econ.aInd).toBe(ind);
  });
});

describe('adaptações: nenhuma escolha fecha as outras', () => {
  const at = (inst = 0.5) => {
    const s = world(), c = modern(s);
    s.playerId = c.id;
    s.year = 1890;
    c.econ.inst = inst;
    for (const g of Object.values(c.pol!.groups)) g.loy = 0.7;
    return { s, c };
  };
  const enact = (s: GameState, c: Country, id: AdaptId) => {
    expect(decree(s, c, id), id).toBe(true);
    c.policy.pending.forEach((p) => (p.due = s.tickIndex));
    enactDue(s, c);
  };

  it('na metade da era a carta abre com 3 respostas; a escolhida vale na hora, sem veto', () => {
    const { s, c } = at(0.49), r = mulberry32(1);
    c.pol!.groups.GC.loy = 0.2; // vetaria
    c.pol!.cooldown = {};
    checkCrises(s, c, r);
    expect(crisisOf(c)?.id).not.toBe('turnSteel');
    c.pol!.crisis = null;
    c.econ.inst = 0.5;
    c.pol!.crisis = { id: TURN[3], opened: s.tickIndex, trigger: {} };
    expect(resolveCrisis(s, 0)).toBe(true);
    expect(c.econ.adapt).toEqual({ progressiveReform: 1890 });
    expect(c.policy.pending).toEqual([]);
    expect(skillMods(c).iq).toBeCloseTo(ADAPT.progressiveReform.mods.iq!, 9);
  });

  it('as outras duas esperam 5 anos; a oposta substitui, a terceira convive, e promulgar de novo revoga', () => {
    const { s, c } = at();
    enact(s, c, 'progressiveReform');
    expect(available(s, c, 'cartels').ok).toBe(false);
    expect(available(s, c, 'publicPower').falta[0]).toContain('5 anos');
    s.year += ADAPT_YEARS;
    enact(s, c, 'publicPower');
    expect([inForce(c, 'progressiveReform'), inForce(c, 'publicPower')]).toEqual([true, true]);
    s.year += ADAPT_YEARS;
    enact(s, c, 'cartels');
    expect([inForce(c, 'progressiveReform'), inForce(c, 'cartels'), inForce(c, 'publicPower')]).toEqual([false, true, true]);
    s.year += ADAPT_YEARS;
    expect(revokes(c, 'cartels')).toBe(true);
    expect(decreeShock(c, 'cartels').GC).toBe(-ADAPT.cartels.shock.GC!);
    enact(s, c, 'cartels');
    expect(Object.keys(c.econ.adapt)).toEqual(['publicPower']);
  });

  it('depois da era, as leis dela continuam abertas, mesmo sem carta', () => {
    const { s, c } = at();
    c.era = 6;
    c.econ.inst = 0;
    for (const id of ADAPTS) expect(available(s, c, id).ok, id).toBe(ADAPT[id].era < 6);
    for (const era of [3, 4, 5]) expect(adaptsOf(era)).toHaveLength(3);
  });

  it('a revogação não custa dívida, e a promulgação custa uma vez', () => {
    const { s, c } = at();
    c.sfc.cash = 0;
    const d = c.debtPct;
    enact(s, c, 'publicPower');
    expect(c.debtPct).toBeCloseTo(d + ADAPT.publicPower.debt!, 9);
    s.year += ADAPT_YEARS;
    enact(s, c, 'publicPower');
    expect(c.debtPct).toBeCloseTo(d + ADAPT.publicPower.debt!, 9);
  });

  it('toda adaptação oposta é recíproca e da mesma era', () => {
    for (const id of ADAPTS) if (ADAPT[id].rival) expect([ADAPT[ADAPT[id].rival!].rival, ADAPT[ADAPT[id].rival!].era]).toEqual([id, ADAPT[id].era]);
  });
});

describe('conferência mundial e descolonização', () => {
  it('a Era 4 e um mundo que inventou o bastante a convocam uma vez, e as normas sobem', () => {
    const s = world(), g = s.world.global, r = mulberry32(3);
    const after = (front: number, ideas: number) => (Object.assign(g, { front, ideas, conference: -1 }), yearOrder(s, r), g.conference);
    expect(after(4.2, 1400)).toBe(-1); // cedo demais na era
    expect(after(4.4, 1200)).toBe(-1); // o mundo ainda lê pouco
    expect(after(3.9, 2000)).toBe(-1);
    expect(after(4.1, 1600)).toBe(s.year); // atrasado, mas o mundo já inventou bastante
    expect(after(4.3, 1300)).toBe(s.year);
    holdConference({ ...s, year: 1999 } as GameState);
    expect(g.conference).toBe(s.year);
    for (let k = 0; k < 60; k++) yearOrder(s, r);
    expect(g.normTerritorialIntegrity).toBeGreaterThan(0.75);
    expect(g.normDecolonization).toBeGreaterThan(0.5);
  });

  it('a onda liberta as colônias da IA em décadas, e o Domínio sai em paz', () => {
    const s = world(), w = s.world, r = mulberry32(4), n = w.countries.filter(isColony).length;
    Object.assign(w.global, { front: 5, normDecolonization: 0.6, conference: 1945 });
    const o = w.countries.find(isColony)!;
    o.col!.dominion = true;
    expect(pFreedomWar(w, o)).toBe(0);
    expect(pFreedom(w, o)).toBeGreaterThan(0.02);
    for (let k = 0; k < 60; k++) yearOrder(s, r);
    expect(w.countries.filter((c) => isColony(c) && !w.war.active.some((x) => x.attackers[0] === c.id)).length).toBeLessThan(n / 4);
  });

  it('a metrópole do jogador recebe a carta, e nada se liberta sem ele', () => {
    const s = world(), w = s.world, r = mulberry32(5), m = w.countries.find((c) => coloniesOf(w, c.id).length > 2)!;
    s.playerId = m.id;
    Object.assign(w.global, { front: 5, normDecolonization: 0.9, conference: 1945 });
    const n = coloniesOf(w, m.id).length;
    for (let k = 0; k < 30 && !crisisOf(m); k++) yearOrder(s, r);
    expect(crisisOf(m)?.id).toBe('colonialRevolt');
    expect(coloniesOf(w, m.id)).toHaveLength(n);
  });

  it('a partição étnica fica entre 0 e 1', () => {
    const s = world();
    for (const c of s.world.countries) {
      const p = partition(s, c);
      expect(p).toBeGreaterThanOrEqual(0);
      expect(p).toBeLessThanOrEqual(1);
    }
  });
});

describe('save v15 e D1', () => {
  it('v14 → v15 não muda a economia, e o jogo segue sem NaN', () => {
    const s = world(7);
    s.playerId = s.world.countries.find((c) => c.pol)!.id;
    for (let k = 0; k < 240; k++) step(s, []);
    const old = { ...stripEras(JSON.parse(serialize(s))), schemaVersion: 14 }, m = migrate(old);
    expect(m.schemaVersion).toBe(SCHEMA_VERSION);
    expect(m.world.countries.map(gdp)).toEqual(s.world.countries.map(gdp));
    expect(m.world.global.ideas).toBeGreaterThan(80);
    for (let k = 0; k < 24; k++) step(m, []);
    expect(m.world.countries.every((c) => Number.isFinite(c.gdpPerCap) || !c.alive)).toBe(true);
    // Dois países não dividem o mesmo vetor
    m.world.countries[0].econ.adaptYear[0] = 1900;
    expect(m.world.countries[1].econ.adaptYear[0]).toBe(-1);
  });

  it('há faixa para cada marco até 2025, e nenhum indicador está isento', () => {
    expect(Object.keys(D1_BANDS).map(Number)).toEqual([1771, 1800, 1820, 1850, 1870, 1900, 1913, 1938, 1950, 1973, 1990, 2000, 2025]);
    expect(outOfBand(world().world, 2025)).toContain('tax');
  });
});

describe('desigualdade depois da guerra (erro da 5b)', () => {
  it('a guerra que recruta o povo baixa a base do Gini mesmo quando ela é negativa', async () => {
    const { signPeace, startWar } = await import('../src/engine/systems/war.ts');
    const s = world(9), [a, b] = s.world.countries.filter((c) => c.pol), r = mulberry32(2), war = startWar(s, a.id, b.id, 'conquest', r);
    a.soc.g0 = -0.1;
    Object.assign(a.mil, { conscription: true, mob: 0.05 });
    signPeace(s, war, 'attackers', 'white', r);
    expect(a.soc.g0).toBeCloseTo(-0.14, 9);
  });
});
