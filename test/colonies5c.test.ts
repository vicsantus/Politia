// Fatia 5c: colônias, abolição, protetorados, independência, hegemonia, colônia jogável e save v14.
import { createHash } from 'node:crypto';
import { afterEach, describe, expect, it } from 'vitest';
import { issue, takeDue, type Command, type CommandBody } from '../src/engine/commands.ts';
import { D1_BANDS, indicators, passes } from '../src/engine/d1.ts';
import { ghostAcres, takeoff } from '../src/engine/economy/industry.ts';
import { gdp } from '../src/engine/economy/organic.ts';
import { quarterSfc, reserveGoal } from '../src/engine/economy/sfc.ts';
import { eventHook } from '../src/engine/events.ts';
import { explain } from '../src/engine/explain.ts';
import { newGame1771 } from '../src/engine/gen/world1771.ts';
import { mulberry32, type Rng } from '../src/engine/rng.ts';
import { deserialize, migrate, serialize } from '../src/engine/save.ts';
import { aiChoose } from '../src/engine/systems/ai.ts';
import { abolish, breaks, canColonial, canColonize, decapitate, demandProtectorate, grantDominion, initColony, monthColonies, onMetropoleShock, setForced } from '../src/engine/systems/colonies.ts';
import { crisisOf, openCrisis, resolveCrisis } from '../src/engine/systems/crises.ts';
import { hostilityOf } from '../src/engine/systems/diplomacy.ts';
import { topology } from '../src/engine/systems/geo.ts';
import { canUnequal, emptyHegemony, forgetHegemony, imposeUnequal, league, monthHegemony, retrench, weaponize, yearHegemony } from '../src/engine/systems/hegemony.ts';
import { yearIdeologies } from '../src/engine/systems/ideology.ts';
import { decree, enactDue, setLever } from '../src/engine/systems/policy.ts';
import { collect, domesticBudget, effortCap, inCivilWar, netEmpire, netTribute, peaceBudget, quarterFiscal, startCivilWar, syncWarState, treasury, tributeUsd } from '../src/engine/systems/state.ts';
import { colonizeFrontier, emancipate, provincesOf, subjugate, transferProvinces } from '../src/engine/systems/territory.ts';
import { gravity, trading } from '../src/engine/systems/trade.ts';
import { acceptsPeace, bestDemand, canWar, cession, COST, DEMANDS, monthWars, reparation, signPeace, startWar, termsOf } from '../src/engine/systems/war.ts';
import { step } from '../src/engine/tick.ts';
import { SCHEMA_VERSION, type Country, type GameEvent, type GameState } from '../src/engine/types.ts';
import { available, canOrder, coloniesOf, isColony, playable, sovereign } from '../src/engine/unlock.ts';
import { stripColonies, stripWar } from './helpers.ts';

afterEach(() => (eventHook.on = undefined));

const sum = (xs: Iterable<number>) => [...xs].reduce((a, b) => a + b, 0);
const finite = (v: unknown): boolean => (typeof v === 'number' ? Number.isFinite(v) : !v || typeof v !== 'object' || Object.values(v).every(finite));
const always = (v: number): Rng => ({ ...mulberry32(1), next: () => v });
const run = (s: GameState, months: number, queue: Command[] = []) => {
  for (let m = 0; m < months; m++) {
    if (crisisOf(s.world.countries[s.playerId])) for (let k = 0; !resolveCrisis(s, k); k++);
    step(s, takeDue(queue, s.tickIndex));
  }
  return s;
};
const worldSum = (s: GameState, k: 'ext' | 'ca' | 'remit') => sum(s.world.countries.map((c) => c.sfc[k] * gdp(c))) / sum(s.world.countries.map(gdp));
const closed = (s: GameState) => (['ext', 'ca', 'remit'] as const).forEach((k) => expect(Math.abs(worldSum(s, k)), k).toBeLessThan(1e-12));
/** Os quatro estados de um país se excluem, e nada aponta para quem não existe. */
const sane = (s: GameState) => {
  const w = s.world;
  expect(finite({ ...w, countries: w.countries.map(({ mil: { ws, ...mil }, ...c }) => ({ ...c, mil })) })).toBe(true);
  for (const c of w.countries) {
    expect(!!c.pol, c.name).toBe(sovereign(c));
    expect(!!c.col, c.name).toBe(isColony(c));
    if (!c.alive) expect(c.metropole).toBe(-1);
    if (isColony(c)) expect(sovereign(w.countries[c.metropole]), `${c.name} sob ${w.countries[c.metropole].name}`).toBe(true);
    if (c.alive) expect(sum(provincesOf(w, c.id).map((i) => w.provinces[i].pop)) / c.pop).toBeCloseTo(1, 9);
  }
  closed(s);
};
const cols = (s: GameState) => s.world.countries.filter(isColony);
const metro = (s: GameState, c: Country) => s.world.countries[c.metropole];
const kind = (s: GameState, t: Country['colonyType']) => cols(s).find((c) => c.colonyType === t)!;
const world = (seed = 1000, months = 0) => run(newGame1771(seed), months);
/** Um reino agrário e a metrópole mais perto dele. */
const pair = (s: GameState): [Country, Country] => {
  const topo = topology(s.seed, s.world), t = s.world.countries.find((c) => sovereign(c) && c.archetype === 'agrario' && topo.coastal[c.id])!;
  return [metro(s, cols(s)[0]), t];
};

describe('estado e save v14', () => {
  it('o mundo de 1771 é o de antes fora dos campos novos, e a receita das colônias também', () => {
    // sha256 dos mundos gerados pelo código da 5a (test/war5b.test.ts)
    for (const [seed, hash] of [[1, '0e90217c4e4a8e2d'], [42, '1e3b75a6fb6d3ccf'], [1000, '16883f1ba076cffd']] as const) {
      const { world: w } = stripWar(JSON.parse(JSON.stringify(newGame1771(seed))));
      expect(createHash('sha256').update(JSON.stringify(w)).digest('hex').slice(0, 16)).toBe(hash);
    }
    sane(world());
  });

  it('um save v13 com guerra, país morto e proposta de paz aberta continua, sem trocar a proposta', () => {
    const s = world(1003, 0), [a, b] = s.world.countries.filter(sovereign), dead = s.world.countries.filter(sovereign).at(-1)!, heir = s.world.countries.filter(sovereign).at(-2)!;
    transferProvinces(s, dead.id, heir.id, provincesOf(s.world, dead.id));
    s.playerId = a.id;
    const war = startWar(s, b.id, a.id, 'conquest', mulberry32(1));
    openCrisis(s, a, 'peaceOffer', { war: war.id, other: b.id, demand: DEMANDS.indexOf('harsh'), win: 0, provs: 1, rep: 5 }, mulberry32(1));
    const m = migrate({ ...stripColonies(JSON.parse(serialize(s))), schemaVersion: 13 });
    expect(m.schemaVersion).toBe(SCHEMA_VERSION);
    expect(DEMANDS[crisisOf(m.world.countries[a.id])!.trigger.demand]).toBe('harsh');
    expect(m.world.hegemony).toEqual(emptyHegemony());
    expect(m.world.countries[dead.id].col).toBeNull();
    for (const c of cols(m)) expect(c.col).toEqual(initColony(c));
    expect(deserialize(serialize(m))).toEqual(m);
    sane(run(m, 36));
  });

  it('a trava da colônia fica na ordem: o imposto que a metrópole já cobra continua rendendo', () => {
    const s = world(), c = kind(s, 'plantation'), before = treasury(c);
    expect(c.fiscal.revenue.customs / before).toBeGreaterThan(0.5);
    expect(available(s2(s), c, 'customs').ok).toBe(true);
    expect(canOrder(s2(s), c, 'customs').ok).toBe(false);
    expect(setLever(s, c, 'land', 3)).toBe(false); // sem representação
    c.col!.repImp = 0.3;
    expect(setLever(s, c, 'land', 3)).toBe(true);
    expect(setLever(s, c, 'army', 3)).toBe(false);
    expect(decree(s, c, 'abolishGuilds')).toBe(false);
  });
});
const s2 = (s: GameState) => ({ year: s.year, world: s.world });

describe('tributo e contas do império', () => {
  it('com o metal do mundo escasso, a colônia pobre se endivida com a garantia da metrópole em vez de ficar sem metal', () => {
    const s = world(1000, 3), poor = cols(s).filter((c) => c.colonyType), debt = new Map(poor.map((c) => [c.id, c.sfc.ext]));
    // Como no século XX: o produto correu na frente do ouro, e todos o disputam
    for (const c of s.world.countries.filter(trading)) c.sfc.res = 0.04 * reserveGoal(c);
    for (let q = 0; q < 12; q++) {
      for (const c of poor) c.sfc.access = 0.5, c.econ.harvest = 0.4;
      quarterSfc(s);
      for (const c of poor) expect(c.sfc.res, `${c.colonyType} ${q}`).toBeGreaterThan(0);
      closed(s);
    }
    expect(poor.some((c) => c.sfc.ext > debt.get(c.id)! + 0.5)).toBe(true);
  });

  it('o tributo sai do povo da colônia e não do Tesouro dela, e o mundo fecha', () => {
    const s = world(1000, 3), c = kind(s, 'plantation'), m = metro(s, c), was = c.debtPct;
    c.col!.taxRate = 4;
    quarterSfc(s);
    expect(c.debtPct - was).toBeLessThan(0.5);
    expect(tributeUsd(c)).toBeGreaterThan(0);
    expect(sum(s.world.countries.filter((o) => o.alive).map((o) => netTribute(s.world, o.id)))).toBeCloseTo(0, 6);
    expect(m.fiscal.colonialRev).toBeCloseTo((100 * sum(coloniesOf(s.world, m.id).map(tributeUsd))) / gdp(m), 1);
    closed(s);
  });

  it('a IA vê o império no orçamento; a demanda, a revolta fiscal e o D1 não', () => {
    const s = world(1000, 3), m = metro(s, cols(s)[0]);
    collect(s, m);
    const { colonialRev, spending } = m.fiscal;
    expect(colonialRev).toBeGreaterThan(0);
    expect(peaceBudget(m).T - domesticBudget(m).T).toBeCloseTo(colonialRev, 12);
    expect(peaceBudget(m).G - domesticBudget(m).G).toBeCloseTo(spending.empire, 12);
    const tax = indicators(s.world).tax, gap = m.sfc.gap;
    for (const c of coloniesOf(s.world, m.id)) c.col!.taxRate = 4;
    collect(s, m);
    expect(m.fiscal.colonialRev).toBeGreaterThan(1.5 * colonialRev);
    expect(indicators(s.world).tax).toBeCloseTo(tax, 9);
    expect(m.fiscal.revHist[2]).toBeCloseTo(m.fiscal.revHist[1], 0);
    expect(m.sfc.gap).toBe(gap);
  });

  it('em 1771 o império fica perto de se pagar', () => {
    const nets = [1000, 1001, 1002, 1003, 1004, 1005].flatMap((seed) => {
      const s = world(seed, 1);
      return s.world.countries.filter((c) => c.pol && coloniesOf(s.world, c.id).length).map(netEmpire);
    });
    nets.sort((a, b) => a - b);
    expect(Math.abs(nets[nets.length >> 1])).toBeLessThan(0.6);
  });

  it('colônia sem autogoverno não vira concorrente industrial; com Domínio, pode', () => {
    const s = world(), c = kind(s, 'povoamento');
    Object.assign(c, { uknow: 0.8, coal: 1, gguild: 0, wageRatio: 6 });
    const slow = takeoff(s2(s), c).dTheta;
    grantDominion(s, c);
    expect(takeoff(s2(s), c).dTheta).toBeCloseTo(4 * slow, 9);
    c.freeing = false;
    c.forcedLabor = 0.5;
    expect(takeoff(s2(s), c).irr).toBeLessThan(takeoff(s2(s), { ...c, forcedLabor: 0 }).irr);
  });
});

describe('abolição', () => {
  it('indenizada: 4 a 6% do PIB num império escravista, e as colônias ficam livres', () => {
    const s = world(), m = metro(s, kind(s, 'plantation')), all = coloniesOf(s.world, m.id).filter((c) => c.forcedLabor > 0);
    m.sfc.cash = 0;
    const debt = m.debtPct, value = sum(all.map((c) => c.forcedLabor * gdp(c))) / gdp(m);
    m.policy.pending.push({ id: 'abolitionCompensated', due: s.tickIndex });
    const ea = m.pol!.groups.EA.loy;
    enactDue(s, m);
    expect(m.debtPct - debt).toBeGreaterThanOrEqual(1);
    expect(m.debtPct - debt).toBeLessThanOrEqual(6);
    if (value > 0.15) expect(m.debtPct - debt).toBeGreaterThanOrEqual(4);
    expect(ea - m.pol!.groups.EA.loy).toBeCloseTo(0.05, 9);
    for (const c of all) expect(c.forcedLabor).toBe(0);
    expect(available(s2(s), m, 'abolitionCompensated').ok).toBe(false);
  });

  it('ventre livre: 8% ao ano, sem custo, até zerar em algumas décadas', () => {
    const s = world(), c = kind(s, 'plantation'), m = metro(s, c), debt = m.debtPct, was = c.forcedLabor;
    abolish(s, m, 'gradual');
    expect(m.debtPct).toBe(debt);
    s.month = 1;
    monthColonies(s, always(0.99));
    expect(c.forcedLabor).toBeCloseTo(0.92 * was, 9);
    for (let y = 0; y < 60 && c.freeing; y++) monthColonies(s, always(0.99));
    expect([c.forcedLabor, c.freeing]).toEqual([0, false]);
  });

  it('imediata: −0,60 da elite agrária; numa ex-colônia escravista acima de 12%, às vezes guerra civil', () => {
    const start = () => {
      const s = world(), c = kind(s, 'plantation');
      emancipate(s, c, mulberry32(3), true);
      c.pol!.groups.EA.loy = 0.9;
      return { s, c };
    };
    const { s, c } = start();
    expect(c.forcedLabor).toBeGreaterThan(0.12);
    decree(s, c, 'abolitionImmediate', true);
    expect(c.pol!.groups.EA.loy).toBeCloseTo(0.3, 9);
    expect(c.forcedLabor).toBe(0);
    const unlucky = start(), lucky = start(), few = start();
    abolish(unlucky.s, unlucky.c, 'immediate', always(0.5));
    abolish(lucky.s, lucky.c, 'immediate', always(0.6));
    few.c.forcedLabor = 0.1;
    abolish(few.s, few.c, 'immediate', always(0));
    expect([unlucky.c, lucky.c, few.c].map(inCivilWar)).toEqual([true, false, false]);
  });

  it('libertar desfaz a escola fechada e a desigualdade do trabalho forçado; escravizar repete', () => {
    const c = kind(world(), 'plantation'), { school0, g0 } = c.soc, was = c.forcedLabor;
    setForced(c, 0);
    expect(c.soc.school0).toBeGreaterThan(school0);
    expect(c.soc.g0).toBeLessThan(g0);
    setForced(c, was);
    expect(c.soc.g0).toBeCloseTo(g0, 9);
  });

  it('modelo Haiti: metade escravizada e a onda revolucionária levam à revolta, que abole por conta própria', () => {
    const s = world(), c = kind(s, 'plantation'), m = metro(s, c), seen: GameEvent[] = [];
    for (const o of cols(s)) o.forcedLabor = o === c ? 0.6 : 0;
    eventHook.on = (e) => seen.push(e);
    monthColonies(s, always(0));
    expect(c.forcedLabor).toBe(0.6); // sem onda nem pressão, nada
    s.world.global.globalWaveRev = 0.5;
    s.month = 2;
    monthColonies(s, always(0));
    expect(c.forcedLabor).toBe(0);
    expect(seen.some((e) => e.kind === 'abolition' && e.route === 'revolt')).toBe(true);
    expect(c.pol !== null || s.world.war.active.some((x) => x.kind === 'independence' && x.defenders[0] === m.id)).toBe(true);
  });

  it('com a pressão alta, quem já aboliu fecha o comércio a quem mantém a escravidão', () => {
    const s = world(), m = metro(s, kind(s, 'plantation')), clean = s.world.countries.find((c) => c.pol && !coloniesOf(s.world, c.id).length)!;
    clean.axes.lib = 0.6;
    const flow = () => { const g = gravity(s); return g.X[g.idx[clean.id]][g.idx[m.id]]; };
    const before = flow();
    s.world.global.abolitionPressure = 0.8;
    const pressed = flow();
    expect(pressed).toBeLessThan(0.95 * before);
    for (const c of cols(s)) c.freeing = true;
    expect(flow()).toBeCloseTo(before, 6);
  });
});

describe('desejo de independência', () => {
  it('o colapso da metrópole soma 0,35 uma vez só, e só a quem já queria sair', () => {
    const s = world(), [c, d] = coloniesOf(s.world, metro(s, cols(s)[0]).id);
    c.col!.indep = 0.4, d.col!.indep = 0.3;
    onMetropoleShock(s, metro(s, c));
    onMetropoleShock(s, metro(s, c));
    expect([c.col!.indep, d.col!.indep]).toEqual([0.75, 0.3]);
    expect(c.col!.shockUntil).toBe(s.tickIndex + 60);
    run(s, 61);
    if (c.col) expect(c.col.shockUntil === -1 || c.col.shockUntil > 61).toBe(true);
  });

  it('rompe a de povoamento sem voz, ou qualquer uma depois do colapso; o Domínio, nunca', () => {
    const s = world(), a = kind(s, 'povoamento'), b = kind(s, 'plantation');
    for (const c of [a, b]) Object.assign(c.col!, { indep: 0.8, repImp: 0.2 });
    expect([a, b].map(breaks)).toEqual([true, false]);
    a.col!.repImp = 0.33;
    expect(breaks(a)).toBe(false);
    decapitate(s, a), decapitate(s, b);
    expect([a, b].map(breaks)).toEqual([true, true]);
    grantDominion(s, a);
    a.col!.indep = 1;
    expect(breaks(a)).toBe(false);
  });

  it('subir o tributo revolta mais quem não tem voz, e o Domínio paga metade e corta 70% da alta', () => {
    const rise = (repImp: number, dominion: boolean, up: number) => {
      const s = world(), c = kind(s, 'povoamento');
      s.month = 1;
      Object.assign(c.col!, { repImp, dominion, indep: 0.3, taxRate: 1 + up, prevTax: 1 });
      const paid = tributeUsd(c) / gdp(c);
      s.playerId = c.metropole; // a IA da metrópole não mexe no tributo no mesmo mês
      monthColonies(s, always(0.99));
      return { up: c.col!.indep - 0.3, paid };
    };
    expect(rise(0, false, 1).up - rise(0, false, 0).up).toBeGreaterThan(0.05);
    expect(rise(0.8, false, 1).up).toBeLessThan(rise(0, false, 1).up);
    expect(rise(0, true, 1).up).toBeCloseTo(0.3 * rise(0, false, 1).up, 9);
    expect(rise(0, true, 1).paid).toBeCloseTo(0.5 * rise(0, false, 1).paid, 9);
  });
});

describe('guerra de independência', () => {
  const revolt = (s: GameState, c = kind(s, 'povoamento')) => ({ c, m: metro(s, c), war: startWar(s, c.id, c.metropole, 'independence', mulberry32(2)) });

  it('não chama aliados, arma a milícia, e o palco é sempre a colônia', () => {
    const s = world(), c = kind(s, 'povoamento'), m = metro(s, c), friend = s.world.countries.find((o) => o.pol && o !== m)!;
    s.world.dip.pacts.push({ a: Math.min(m.id, friend.id), b: Math.max(m.id, friend.id), kind: 'ally', since: 0 });
    const { war } = revolt(s, c);
    expect([war.called, war.defenders]).toEqual([[], [m.id]]);
    expect(c.mil.conscription).toBe(true);
    expect(tributeUsd(c)).toBe(0);
    for (const score of [60, -60]) {
      war.score = score;
      monthWars(s, mulberry32(4));
      expect(war.theater).toEqual([c.id]);
      expect(war.occupied.every((i) => s.world.provinces[i].owner === c.id)).toBe(true);
      if (score > 0) expect(war.occupied).toEqual([]);
    }
    expect(m.mil.warDmg).toBe(0);
    expect(c.mil.warDmg).toBeGreaterThan(0);
  });

  it('gasta como milícia, e o calote automático espera a paz', () => {
    const s = world(), { c } = revolt(s);
    expect(effortCap(c)).toBe(8);
    c.debtPct = 200;
    quarterFiscal(s, c);
    expect(c.fiscal.lastDefault).toBe(-1);
    c.mil.ws = null;
    quarterFiscal(s, c);
    expect(c.fiscal.lastDefault).toBe(s.year);
  });

  it('só três termos: independência, submissão ou compromisso, sem terra nem indenização', () => {
    const s = world(), { war } = revolt(s);
    expect(termsOf(war, 'attackers')).toEqual(['white', 'independence']);
    expect(termsOf(war, 'defenders')).toEqual(['white', 'moderate']);
    war.score = -90;
    expect(DEMANDS.filter((d) => acceptsPeace(s, war, 'defenders', d).ok)).toEqual(['white', 'moderate']);
    expect(bestDemand(s, war, 'defenders')).toBe('moderate');
    expect([cession(s, war, 'defenders', 'moderate'), reparation(s.world, war, 'defenders', 'moderate').pct]).toEqual([[], 0]);
    war.score = 90;
    expect(bestDemand(s, war, 'attackers')).toBe('independence');
  });

  it('em todo fim a milícia vai para casa e a dívida cabe no Tesouro', () => {
    for (const demand of ['independence', 'moderate', 'white'] as const) {
      const s = world(1000, 5), { c, war } = revolt(s);
      c.debtPct = 80;
      signPeace(s, war, demand === 'moderate' ? 'defenders' : 'attackers', demand, mulberry32(5));
      expect(c.mil.conscription).toBe(false);
      expect((c.fiscal.coupon * c.debtPct) / treasury(c)).toBeLessThan(0.45);
      expect(!!c.pol).toBe(demand === 'independence');
      if (demand === 'moderate') expect([c.col!.indep, c.col!.dominion]).toEqual([0.25, false]);
      if (demand === 'white') expect(c.col!.dominion).toBe(true);
      sane(run(s, 24));
    }
  });

  it('o Tesouro colonial no chão não acaba com a revolta; o da metrópole, sim', () => {
    for (const poor of ['colony', 'metropole'] as const) {
      const s = world(), { c, m, war } = revolt(s);
      war.started = s.tickIndex - 13;
      war.score = 20;
      for (const x of [c, m]) x.fiscal.spending.debt = 0;
      (poor === 'colony' ? c : m).fiscal.spending.debt = 50;
      monthWars(s, always(0.5));
      expect(s.world.war.active.includes(war)).toBe(poor === 'colony');
    }
  });

  it('os dois lados vencem às vezes', { timeout: 90000 }, () => {
    let won = 0, lost = 0;
    for (const seed of [3000, 3001, 3002, 3003, 3004, 3005]) {
      const base = world(seed, 84);
      for (const c0 of cols(base).filter((c) => c.colonyType === 'povoamento')) {
        const s = structuredClone(base), c = s.world.countries[c0.id];
        if (!metro(s, c).pol) continue;
        const war = startWar(s, c.id, c.metropole, 'independence', mulberry32(seed));
        while (s.world.war.active.includes(war)) step(s, []);
        if (c.pol) won++;
        else if (c.col!.indep <= 0.3 && !c.col!.dominion) lost++;
      }
    }
    expect(won).toBeGreaterThan(0);
    expect(lost).toBeGreaterThan(0);
  });

  it('uma colônia não derruba o governante da metrópole, e a metrópole exausta pede a paz sem quebrar', () => {
    const s = world(), { m, war } = revolt(s), leader = m.pol!.leader.name;
    war.score = 80;
    m.mil.ww = 0.9;
    syncWarState(s.world);
    run(s, 1);
    expect(m.pol!.leader.name === leader || !s.events.some((e) => e.kind === 'externalRemoval' && e.c === m.id)).toBe(true);
    sane(run(s, 12));
  });

  it('a coalizão que quebra o império solta também o protetorado que já lutava, e a guerra dele acaba junto', () => {
    const s = world(1000, 12), [m, t] = pair(s), w = s.world, foe = w.countries.find((o) => o.pol && o !== m && o !== t)!;
    subjugate(s, m, t);
    const revolt = startWar(s, t.id, m.id, 'independence', mulberry32(1)), war = startWar(s, foe.id, m.id, 'coalition', mulberry32(1));
    signPeace(s, war, 'attackers', 'moderate', mulberry32(1));
    expect([t.metropole, !!t.pol, w.war.active.includes(revolt), t.mil.ws]).toEqual([-1, true, false, null]);
    expect(w.war.truces.some((x) => x.a === Math.min(t.id, m.id) && x.b === Math.max(t.id, m.id))).toBe(true);
    sane(run(s, 24));
  });
});

describe('independência', () => {
  it('nasce completa: governo, ideias, orçamento sem revolta falsa e contas do mundo fechadas', () => {
    for (const type of ['povoamento', 'plantation'] as const) {
      const s = world(1000, 12), c = kind(s, type), m = metro(s, c), was = { pop: c.pop, y: gdp(c), ext: c.sfc.ext }, sister = coloniesOf(s.world, m.id).find((o) => o !== c)!;
      c.fiscal.lastDefault = 1770;
      emancipate(s, c, mulberry32(8), true);
      expect([c.metropole, c.col, c.archetype === 'colonia', c.fiscal.lastDefault]).toEqual([-1, null, false, -1]);
      expect(c.pol!.ideo.active).toContain('nationalism');
      expect([c.pop, gdp(c), c.sfc.ext].map((v, i) => v / [was.pop, was.y, was.ext || 1][i])[0]).toBeCloseTo(1, 9);
      expect(gdp(c)).toBeCloseTo(was.y, 6);
      expect(sister.col!.contagion).toBeCloseTo(0.45, 9);
      expect(hostilityOf(s.world, c.id, m.id)).toBeCloseTo(-0.2, 9);
      if (type === 'povoamento') expect(c.regime).toBe('República Censitária');
      sane(s);
      const crises: string[] = [];
      eventHook.on = (e) => e.c === c.id && e.crisis && crises.push(e.crisis);
      sane(run(s, 240));
      expect(crises.slice(0, 1)).not.toEqual(['fiscalRevolt']);
    }
  });

  it('a metrópole anexada deixa as colônias a quem tem porto; sem porto, elas se libertam', () => {
    for (const coastal of [true, false]) {
      const s = world(1003), m = metro(s, cols(s)[0]), mine = coloniesOf(s.world, m.id), topo = topology(s.seed, s.world);
      const heir = s.world.countries.find((c) => c.pol && c !== m && topo.coastal[c.id] === coastal);
      if (!heir) continue;
      transferProvinces(s, m.id, heir.id, provincesOf(s.world, m.id));
      // Quem anexa o litoral da metrópole ganha porto, mas não a tempo
      for (const c of mine) expect(c.metropole).toBe(coastal ? heir.id : -1);
      sane(s);
      sane(run(s, 24));
    }
  });
});

describe('expansão', () => {
  it('fronteira vira colônia: entra no comércio com metal, conta na área colonial, e o mundo fecha', () => {
    const s = world(1000, 6), f = s.world.countries.find((c) => c.archetype === 'fronteira')!, m = s.world.countries.find((c) => c.pol && canColonize({ ...s }, c, f).ok) ?? metro(s, cols(s)[0]);
    const area = indicators(s.world).colonial, wage = m.wageRatio;
    colonizeFrontier(s, m, f);
    expect([f.archetype, f.metropole, f.sfc.res > 0, treasury(f) > 0]).toEqual(['colonia', m.id, true, true]);
    expect(indicators(s.world).colonial).toBeGreaterThan(area);
    expect(m.wageRatio).toBe(wage);
    sane(s);
    sane(run(s, 60));
    expect(f.era).toBe(0);
  });

  it('toda fronteira está ao alcance de quem tem uma colônia ao lado', () => {
    for (const seed of [1000, 1001, 1002, 1003]) {
      const s = world(seed);
      for (const m of s.world.countries) if (m.pol) Object.assign(m, { cest: 0.5 });
      for (const f of s.world.countries) if (f.archetype === 'fronteira') expect(s.world.countries.some((m) => m.pol && canColonize(s, m, f).ok)).toBe(true);
    }
  });

  it('protetorado: guarda povo e economia, perde governo, prazos e colônias, e a metrópole não empobrece', () => {
    const s = world(1000, 24), [m, t] = pair(s), third = s.world.countries.find((c) => c.pol && c !== m && c !== t)!;
    startCivilWar(t, s.tickIndex, 120);
    t.policy.pending.push({ id: 'groomSuccessor', due: s.tickIndex + 2 }, { id: 'expandSuffrage', due: s.tickIndex + 2 });
    Object.assign(t.mil, { conscription: true, defeatUntil: s.tickIndex + 99 });
    s.world.dip.pacts.push({ a: Math.min(t.id, third.id), b: Math.max(t.id, third.id), kind: 'ally', since: 0 });
    startWar(s, third.id, t.id, 'conquest', mulberry32(1));
    const lent = cols(s).find((c) => c.metropole !== m.id) ?? cols(s)[0];
    lent.metropole = t.id;
    const was = { pop: t.pop, y: gdp(t), ext: t.sfc.ext, wage: m.wageRatio, know: m.uknow, theta: m.econ.theta };
    subjugate(s, m, t);
    expect([t.metropole, t.pol, t.colonyType, t.regime, t.archetype]).toEqual([m.id, null, null, 'Protetorado', 'agrario']);
    expect([t.pop, gdp(t), t.sfc.ext, m.wageRatio, m.uknow, m.econ.theta]).toEqual(Object.values(was));
    expect([t.policy.pending, inCivilWar(t), t.mil.conscription, t.mil.defeatUntil, t.mil.ws, lent.metropole]).toEqual([[], false, false, -1, null, m.id]);
    expect(s.world.war.active).toEqual([]);
    sane(s);
    sane(run(s, 60));
  });

  it('guerra colonial: só uma potência contra um reino sem indústria, e a paz é o protetorado', () => {
    const s = world(), [m, t] = pair(s);
    Object.assign(m, { era: 1 });
    expect(canWar(s, m, t, 'colonial').ok).toBe(true);
    expect(canWar(s, t, m, 'colonial').ok).toBe(false);
    s.world.global.normDecolonization = 0.5;
    expect(canWar(s, m, t, 'colonial').ok).toBe(false);
    const war = startWar(s, m.id, t.id, 'colonial', mulberry32(3));
    war.score = 95;
    expect(bestDemand(s, war, 'attackers')).toBe('subjugate');
    signPeace(s, war, 'attackers', 'subjugate', mulberry32(3));
    expect(t.metropole).toBe(m.id);
    sane(s);
  });

  it('a paz também tira colônias, e a IA pede do mais caro ao mais barato', () => {
    const s = world(1000, 6), c = cols(s)[0], m = metro(s, c), winner = s.world.countries.find((o) => o.pol && o !== m && topology(s.seed, s.world).coastal[o.id])!;
    const war = startWar(s, winner.id, m.id, 'conquest', mulberry32(3)), had = coloniesOf(s.world, m.id).length;
    war.score = 45;
    expect(acceptsPeace(s, war, 'attackers', 'takeColony').ok).toBe(true);
    expect(COST[bestDemand(s, war, 'attackers')!]).toBe(COST.takeColony);
    war.score = 100;
    winner.pol!.leader.tMil = 1;
    expect(COST[bestDemand(s, war, 'attackers')!]).toBeGreaterThanOrEqual(COST.harsh);
    signPeace(s, war, 'attackers', 'takeColony', mulberry32(3));
    expect(coloniesOf(s.world, m.id).length).toBe(had - 1);
    expect(coloniesOf(s.world, winner.id).length).toBeGreaterThan(0);
    sane(s);
  });
});

describe('hegemonia', () => {
  /** Mundo com dois industriais, `a` na frente. */
  const industrial = (lead = 0.35, second = 0.15) => {
    const s = world(1000, 1), [a, b] = s.world.countries.filter((c) => c.archetype === 'maritimo');
    for (const [c, theta] of [[a, lead], [b, second]] as const) {
      Object.assign(c, { era: theta >= 0.22 ? 2 : theta >= 0.05 ? 1 : 0, uknow: 0.8, centralBank: true });
      Object.assign(c.fiscal.spending, { debt: 0, army: 2 }); // a dívida de 1771 já seria sobre-extensão
      Object.assign(c.econ, { theta, yInd: 2e5 * theta, bFin: 0.8 }); // o mesmo tamanho nos dois: manda a indústria
    }
    return { s, a, b, h: s.world.hegemony };
  };
  const years = (s: GameState, n: number) => {
    for (let k = 0; k < n; k++) (s.tickIndex += 12), yearHegemony(s, gravity(s));
  };

  it('a produção sobe antes do comércio, e o comércio antes das finanças; as três fazem o hegêmona', () => {
    const { s, a, h } = industrial();
    years(s, 6);
    const [lp, lc, lf] = h.triad[a.id];
    expect(lp).toBeGreaterThan(lc);
    expect(lc).toBeGreaterThan(lf);
    expect(h.id).toBe(-1);
    years(s, 60);
    expect([s.world.hegemony.id, s.world.hegemony.phase]).toEqual([a.id, 1]);
  });

  it('o pioneiro sozinho não entra em crise quando o segundo chega', () => {
    const { s, a, b, h } = industrial(0.35, 0.02);
    years(s, 60);
    expect([h.id, h.peak]).toEqual([a.id, 0]);
    Object.assign(b, { era: 1 });
    b.econ.yInd = 0.26 * a.econ.yInd; // o líder ainda tem 79%
    years(s, 3);
    expect(h.phase).toBe(1);
    expect(h.peak).toBeGreaterThan(0.6);
    b.econ.yInd = 2 * a.econ.yInd;
    years(s, 1);
    expect(h.phase).toBe(2);
  });

  it('as finanças sobrevivem à fábrica: fase 3, e depois a crise terminal', () => {
    const { s, a, b, h } = industrial();
    years(s, 70);
    b.econ.yInd = 1.2 * a.econ.yInd;
    b.uknow = 0.1; // rival em volume, ainda sem a liderança
    a.sfc.ext = 16;
    years(s, 2);
    expect(h.phase).toBeGreaterThanOrEqual(2);
    years(s, 3);
    const g0 = a.soc.g0;
    if (h.phase === 3) {
      years(s, 1);
      expect(a.soc.g0).toBeGreaterThan(g0);
    }
    a.econ.yInd = 0;
    h.overstretch = 0.9;
    a.fiscal.spending.army = 20;
    h.triad[b.id] = [h.triad[a.id][0] + 0.2, 0.2, 0.2];
    b.uknow = 0.8;
    years(s, 1);
    expect(s.world.hegemony.id === a.id ? s.world.hegemony.phase : 4).toBe(4);
  });

  it('coagir gasta o poder: a sanção do hegêmona perde força e as finanças caem', () => {
    const { s, a, b, h } = industrial();
    Object.assign(h, { id: a.id, phase: 1, triad: { [a.id]: [1, 1, 1] } });
    s.world.dip.sanctions.push({ from: a.id, to: b.id, since: 0, reason: 'rival' });
    const flow = () => { const g = gravity(s); return g.X[g.idx[a.id]][g.idx[b.id]]; };
    const strong = flow();
    weaponize(s.world, b.id, 0.5);
    expect(h.weaponized).toBe(0); // só o hegêmona
    weaponize(s.world, a.id, 0.9);
    expect(flow()).toBeGreaterThan(strong);
  });

  it('tratado desigual abre o mercado do outro; a retração gerida o encerra', () => {
    const { s, a, h } = industrial(), t = s.world.countries.find((c) => c.pol && c.archetype === 'agrario')!;
    expect(canUnequal(s, a, t).ok).toBe(false);
    Object.assign(h, { id: a.id, phase: 1, triad: { [a.id]: [1, 1, 1] } });
    for (const g of [a.mil]) g.mob = 0.02;
    const flow = () => { const g = gravity(s); return g.X[g.idx[a.id]][g.idx[t.id]]; }, before = flow();
    t.econ.closedPorts = true;
    imposeUnequal(s, a, t);
    expect([t.econ.closedPorts, h.unequal, h.weaponized]).toEqual([false, [t.id], 0.1]);
    expect(flow()).toBeGreaterThan(before);
    h.overstretch = 0.6;
    retrench(s.world, a);
    expect([h.unequal, h.overstretch]).toEqual([[], 0.39]);
  });

  it('os freios: títulos em dias, liga em anos, fadiga em décadas', () => {
    const { s, a, h } = industrial(), opened: string[] = [];
    s.playerId = a.id;
    a.pol!.cooldown = {};
    const seen = () => { const c = crisisOf(a)?.id; if (c) opened.push(c); a.pol!.crisis = null; a.pol!.cooldown = {}; };
    Object.assign(h, { id: a.id, phase: 1, triad: { [a.id]: [1, 1, 1] } });
    s.month = 2;
    monthHegemony(s, mulberry32(1)), seen();
    expect(opened).toEqual([]);
    Object.assign(a, { debtPct: 120, phiCred: 0.3 });
    a.fiscal.spending.army = 20;
    monthHegemony(s, mulberry32(1)), seen();
    a.fiscal.spending.army = 0, a.debtPct = 10;
    h.overstretch = 0.8, a.pol!.psi.v = 0.6;
    monthHegemony(s, mulberry32(1)), seen();
    h.overstretch = 0;
    // A liga: mais de 35% do PIB do mundo e uma conquista em curso. Uma guerra colonial não basta
    s.month = 1;
    a.econ.aMan *= 60, a.econ.yMan *= 60;
    a.policy.rates.army = 8;
    const prey = s.world.countries.find((c) => c.pol && c !== a)!;
    const war = startWar(s, a.id, prey.id, 'colonial', mulberry32(1));
    monthHegemony(s, mulberry32(1)), seen();
    expect(opened).toEqual(['bondVigilantes', 'imperialFatigue']);
    war.kind = 'conquest';
    if (league(s, a).length >= 2) {
      monthHegemony(s, mulberry32(1));
      expect(crisisOf(a)!.id).toBe('coalitionWarning');
      resolveCrisis(s, 1);
      const x = s.world.war.active.find((y) => y.kind === 'coalition')!;
      expect(x.attackers.length).toBeGreaterThanOrEqual(2);
      expect(x.defenders[0]).toBe(a.id);
    }
  });

  it('o hegêmona que some não deixa rastro, e a difusão de ideias segue', () => {
    const { s, a, h } = industrial(), heir = s.world.countries.find((c) => c.pol && c !== a)!;
    Object.assign(h, { id: a.id, phase: 1, unequal: [heir.id], triad: { [a.id]: [1, 1, 1] } });
    yearIdeologies(s);
    transferProvinces(s, a.id, heir.id, provincesOf(s.world, a.id));
    expect([s.world.hegemony.id, s.world.hegemony.unequal, a.id in s.world.hegemony.triad]).toEqual([-1, [], false]);
    forgetHegemony(s.world, heir.id);
    yearIdeologies(s);
    run(s, 12);
    expect(finite(s.world.countries.filter((c) => c.pol).map((c) => c.pol!.ideo.share))).toBe(true);
  });
});

describe('colônia jogável', () => {
  const start = (seed = 1000, type: Country['colonyType'] = 'povoamento') => {
    const s = world(seed), c = kind(s, type);
    s.playerId = c.id;
    return { s, c, queue: [] as Command[], order: (q: Command[], b: CommandBody) => issue(q, b, s.tickIndex, c.policy.rates) };
  };

  it('tem histórico e "Por quê?" do que existe, sem quebrar no que não existe', () => {
    const { s, c } = start();
    expect(playable(c)).toBe(true);
    run(s, 24);
    expect(s.history.length).toBe(24);
    expect(finite(s.history)).toBe(true);
    expect(explain('gdp', s, s.quarters, c)).not.toBeNull();
    expect(explain('revenue', s, s.quarters, c)).not.toBeNull();
    expect(explain('psi', s, s.quarters, c)).toBeNull();
  });

  it('as travas: agita, pede Domínio, liberta e só declara com metade do povo querendo, mesmo com voz no império', () => {
    const { s, c } = start();
    const ok = (a: Parameters<typeof canColonial>[2]) => canColonial(s, c, a, c).ok;
    expect([ok('agitate'), ok('petition'), ok('declare'), ok('freeWomb'), ok('setTax')]).toEqual([true, true, false, false, false]);
    Object.assign(c.col!, { indep: 0.6, repImp: 0.36 });
    expect(ok('declare')).toBe(true);
    expect(canColonial(s, metro(s, c), 'dominion', c).ok).toBe(true);
  });

  it('a fila troca o tributo, cancela a ordem repetida, e a do tributo espera o trimestre', () => {
    const { c } = start(), q: Command[] = [], tax = (value: number): CommandBody => ({ kind: 'colonial', action: 'setTax', target: c.id, value });
    issue(q, tax(1), 1, c.policy.rates);
    issue(q, tax(1.25), 1, c.policy.rates);
    expect(q).toEqual([{ ...tax(1.25), tickIndex: 3 }]);
    issue(q, tax(1.25), 1, c.policy.rates);
    expect(q).toEqual([]);
    issue(q, { kind: 'colonial', action: 'agitate', target: c.id }, 1, c.policy.rates);
    expect(q[0].tickIndex).toBe(1);
  });

  it('da colônia à independência e mais 20 anos: o mesmo país, painel soberano e replay idêntico', { timeout: 90000 }, () => {
    const play = () => {
      const { s, c } = start(1000), log: Command[] = [];
      let freed = -1;
      for (let m = 0; m < 12 * 45 && (freed < 0 || m < freed + 240); m++) {
        const cmds: Command[] = [];
        const give = (b: CommandBody) => cmds.push({ ...b, tickIndex: s.tickIndex });
        const crisis = crisisOf(c);
        if (crisis) give({ kind: 'crisisChoice', option: 0 });
        if (c.col && !s.world.war.active.some((w) => w.attackers[0] === c.id)) {
          if (canColonial(s, c, 'declare', c).ok) give({ kind: 'colonial', action: 'declare', target: c.id });
          else if (canColonial(s, c, 'agitate', c).ok && m % 6 === 0) give({ kind: 'colonial', action: 'agitate', target: c.id });
        }
        log.push(...cmds);
        step(s, cmds);
        if (freed < 0 && c.pol) freed = m;
      }
      return { s, c, log, freed };
    };
    const { s, c, log, freed } = play();
    expect(freed).toBeGreaterThan(0);
    expect([s.playerId, !!c.pol, c.col]).toEqual([c.id, true, null]);
    expect(finite(s.history)).toBe(true);
    sane(s);
    const again = newGame1771(1000);
    again.playerId = c.id;
    while (again.tickIndex < s.tickIndex) step(again, takeDue(log, again.tickIndex));
    expect(serialize(again)).toBe(serialize(s));
  });

  it('o soberano do jogador vira protetorado, segue o mesmo país, e pode se libertar de novo', () => {
    const s = world(1000, 12), [m, t] = pair(s);
    s.playerId = t.id;
    run(s, 6);
    expect(s.quarters.length).toBeGreaterThan(0);
    openCrisis(s, t, 'protectorateDemand', { other: m.id, edge: 3 }, mulberry32(1));
    expect(crisisOf(t)!.id).toBe('protectorateDemand');
    resolveCrisis(s, 0);
    expect([s.playerId, t.metropole, t.pol, s.quarters]).toEqual([t.id, m.id, null, []]);
    run(s, 12);
    emancipate(s, t, mulberry32(2), false);
    expect([!!t.pol, t.archetype, t.id === s.playerId]).toEqual([true, 'agrario', true]);
    sane(run(s, 12));
  });

  it('com outro card aberto, ninguém entrega o país do jogador por ele', () => {
    const s = world(1000, 12), [m, t] = pair(s);
    s.playerId = t.id;
    openCrisis(s, t, 'riot', { psi: 0.6, mass: 0.5, elite: 0.5, state: 0.5 }, mulberry32(1));
    demandProtectorate(s, m, t, always(0));
    expect([t.metropole, crisisOf(t)!.id]).toEqual([-1, 'riot']);
  });

  it('quem se industrializa no meio da guerra colonial já não vira protetorado', () => {
    const s = world(1000, 12), [m, t] = pair(s), war = startWar(s, m.id, t.id, 'colonial', mulberry32(1));
    war.score = 100;
    expect(bestDemand(s, war, 'attackers')).toBe('subjugate');
    t.era = 1;
    expect(acceptsPeace(s, war, 'attackers', 'subjugate').falta).toEqual(['reino agrário ou continental sem indústria nem democracia']);
    expect(bestDemand(s, war, 'attackers')).not.toBe('subjugate');
  });

  it('resistir ao protetorado é guerra colonial', () => {
    const s = world(1000, 12), [m, t] = pair(s);
    s.playerId = t.id;
    openCrisis(s, t, 'protectorateDemand', { other: m.id, edge: 3 }, mulberry32(1));
    resolveCrisis(s, 1);
    expect(s.world.war.active.map((x) => [x.kind, x.attackers[0], x.defenders[0]])).toContainEqual(['colonial', m.id, t.id]);
  });

  it('a colônia do jogador muda de metrópole sem mudar de jogador, e a revolta escrava abre o card dela', () => {
    const { s, c } = start(1000, 'plantation'), m = metro(s, c), winner = s.world.countries.find((o) => o.pol && o !== m && topology(s.seed, s.world).coastal[o.id])!;
    for (const o of coloniesOf(s.world, m.id)) if (o !== c) emancipate(s, o, mulberry32(1), true);
    const war = startWar(s, winner.id, m.id, 'conquest', mulberry32(3));
    signPeace(s, war, 'attackers', 'takeColony', mulberry32(3));
    expect([s.playerId, c.metropole]).toEqual([c.id, winner.id]);
    sane(run(s, 3));
    c.forcedLabor = 0.6;
    s.world.global.globalWaveRev = 0.9;
    c.col!.cooldown = {};
    s.month = 2;
    monthColonies(s, always(0));
    expect(crisisOf(c)!.id).toBe('slaveUprising');
    resolveCrisis(s, 1);
    expect([c.freeing, crisisOf(c)]).toEqual([true, null]);
  });

  it('o jogador na metrópole decide a revolta: lutar, dar Domínio ou reconhecer', () => {
    for (const [option, check] of [
      [0, (s: GameState, c: Country) => s.world.war.active.some((x) => x.kind === 'independence' && x.attackers[0] === c.id)],
      [1, (_: GameState, c: Country) => c.col!.dominion],
      [2, (_: GameState, c: Country) => !!c.pol],
    ] as const) {
      const s = world(1000, 3), c = kind(s, 'povoamento'), m = metro(s, c);
      s.playerId = m.id;
      Object.assign(c.col!, { indep: 0.8, repImp: 0.1 });
      s.month = 2;
      monthColonies(s, always(0.99));
      expect(crisisOf(m)!.id).toBe('colonialRevolt');
      resolveCrisis(s, option);
      expect(check(s, c)).toBe(true);
    }
  });

  it('quem larga uma colônia com card aberto não quebra a IA que a assume', () => {
    const { s, c } = start(1000, 'plantation');
    for (const id of ['slaveUprising', 'peaceOffer'] as const) expect(aiChoose(s, c, id, mulberry32(1))).toBe(0);
  });
});

describe('100 anos', () => {
  it('impérios crescem e se desfazem, o mundo fecha todo ano, e a mesma semente repete tudo', { timeout: 120000 }, () => {
    const play = (check: boolean) => {
      const s = newGame1771(1004);
      for (let m = 0; m < 1200; m++) {
        step(s, []);
        if (check && s.month === 1) sane(s);
      }
      return s;
    };
    const kinds = new Set<string>();
    eventHook.on = (e) => kinds.add(e.kind);
    const s = play(true);
    eventHook.on = undefined;
    for (const k of ['colonized', 'protectorate', 'independence']) expect(kinds.has(k), k).toBe(true);
    expect(serialize(play(false))).toBe(serialize(s));
  });

  it('o D1 não tem mais isenção: dois indicadores fora entre os dez', () => {
    expect(passes(['colonial', 'tax'])).toBe(true);
    expect(passes(['colonial', 'tax', 'gdp'])).toBe(false);
    expect(Object.values(D1_BANDS).every((b) => Object.keys(b).length === 10)).toBe(true);
    const s = world();
    expect(ghostAcres(s.world, metro(s, cols(s)[0]))).toBeGreaterThan(0);
  });
});
