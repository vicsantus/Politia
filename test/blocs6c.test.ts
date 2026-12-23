// Fase 6c: blocos, armas nucleares, ajuda, armas a quem luta, FMI, coalizão por escolha, convites ao jogador e save v17.
import { afterEach, describe, expect, it } from 'vitest';
import { issue, type Command } from '../src/engine/commands.ts';
import { gdp } from '../src/engine/economy/organic.ts';
import { reserveGoal } from '../src/engine/economy/sfc.ts';
import { eventHook } from '../src/engine/events.ts';
import { newGame1771 } from '../src/engine/gen/world1771.ts';
import { mulberry32 } from '../src/engine/rng.ts';
import { deserialize, migrate, serialize } from '../src/engine/save.ts';
import { aiChoose } from '../src/engine/systems/ai.ts';
import { AID, align, armsBoost, blocOf, canAid, canArm, canBloc, cold, DETERRENT, doBloc, emptyBloc, escalate, FUND, MAD, monthNukes, patron, PROGRAM, rift, sendAid, sendArms, shield, standBy, strike, yearBlocs } from '../src/engine/systems/blocs.ts';
import { crisisOf, openCrisis, optionOk, resolveCrisis } from '../src/engine/systems/crises.ts';
import { hostilityOf, pactOf } from '../src/engine/systems/diplomacy.ts';
import { decree } from '../src/engine/systems/policy.ts';
import { collect, nukeCost, spending } from '../src/engine/systems/state.ts';
import { provincesOf, transferProvinces } from '../src/engine/systems/territory.ts';
import { startWar, willing } from '../src/engine/systems/war.ts';
import { step } from '../src/engine/tick.ts';
import { SCHEMA_VERSION, type Country, type GameState } from '../src/engine/types.ts';
import { available } from '../src/engine/unlock.ts';
import { stripBlocs } from './helpers.ts';

afterEach(() => (eventHook.on = undefined));
const clock = () => mulberry32(7);
/** Soberanos do maior para o menor PIB, com litoral na capital: todos se alcançam pelo mar. */
const sovereigns = (s: GameState) => s.world.countries.filter((c) => c.pol && s.world.provinces[c.capital].coastal).sort((a, b) => gdp(b) - gdp(a));

/** Um mundo depois da conferência, com duas potências da Era 4 de ideologias opostas e um satélite pobre. */
function polar(seed = 5): { s: GameState; a: Country; b: Country; c: Country } {
  const s = newGame1771(seed), [a, b, c] = sovereigns(s);
  Object.assign(s.world.global, { front: 4.6, ideas: 5000, conference: 1930, normDecolonization: 0.6 });
  Object.assign(s, { year: 1950, tickIndex: (1950 - 1771) * 12 });
  for (const x of [a, b]) {
    Object.assign(x, { era: 4, cest: 0.7, centralBank: true, gdpPerCap: 12000 });
    x.pop *= 3;
    x.soc.ages = x.soc.ages.map((v) => 3 * v);
    for (const p of s.world.provinces) if (p.owner === x.id) p.pop *= 3;
    x.demo.literacy = 0.9;
    x.econ.theta = 0.5;
  }
  a.pol!.leader.ideology = 'liberalism';
  b.pol!.leader.ideology = 'leninism';
  Object.assign(a.axes, { pol: 0.7, lib: 0.7, leg: 0.6, pers: 0.2 });
  Object.assign(b.axes, { pol: 0.1, lib: 0.1, leg: 0.1, pers: 0.7 });
  return { s, a, b, c };
}
/** Com os dois blocos já formados. */
function split(seed = 5) {
  const w = polar(seed);
  w.s.world.bloc = { ...emptyBloc(), lead: [w.a.id, w.b.id], since: 1950, tension: 0.5, last: [w.a.gdpPerCap, w.b.gdpPerCap] };
  return w;
}

describe('dois blocos', () => {
  it('nascem de duas potências modernas e opostas, e nunca antes da conferência', () => {
    const { s, a, b } = polar();
    expect(rift(a, b)).toBeGreaterThanOrEqual(0.2);
    s.world.global.conference = -1;
    yearBlocs(s, clock());
    expect(cold(s.world)).toBe(false);
    s.world.global.conference = 1930;
    yearBlocs(s, clock());
    expect([...s.world.bloc.lead].sort()).toEqual([a.id, b.id].sort());
    expect(hostilityOf(s.world, a.id, b.id)).toBeGreaterThan(0.2);
  });

  it('duas potências de ideias parecidas não dividem o mundo', () => {
    const { s, a, b } = polar();
    b.pol!.leader.ideology = 'liberalism';
    Object.assign(b.axes, a.axes);
    b.econ.plan = null;
    for (let y = 0; y < 10; y++) yearBlocs(s, clock());
    expect(cold(s.world)).toBe(false);
  });

  it('os soberanos tomam posição com o tempo, e o jogador só quando quer', () => {
    const { s, a, b, c } = split();
    s.playerId = c.id;
    const r = clock();
    for (let y = 0; y < 12; y++) {
      for (const x of [a, b]) x.gdpPerCap *= 1.03; // quem para de crescer perde o bloco
      yearBlocs(s, r);
      if (crisisOf(c)) resolveCrisis(s, crisisOf(c)!.id === 'blocInvite' ? 2 : 0);
    }
    expect(Object.keys(s.world.bloc.side).length).toBeGreaterThan(3);
    expect(blocOf(s.world, c.id)).toBeUndefined();
  });

  it('o jogador entra, sai e vira não alinhado quantas vezes quiser', () => {
    const { s, a, b, c } = split();
    for (const [target, want] of [[0, 0], [1, 1], [2, 2], [-1, undefined], [0, 0]] as const) {
      expect(canBloc(s, c, 'align', target).ok).toBe(true);
      doBloc(s, c, 'align', target, clock());
      expect(blocOf(s.world, c.id)).toBe(want);
      expect(canBloc(s, c, 'align', target).ok).toBe(false);
    }
    expect(patron(s.world, c.id)).toBe(a);
    expect(hostilityOf(s.world, b.id, c.id)).toBeGreaterThan(0);
    expect(canBloc(s, a, 'align', 1).ok).toBe(false); // o líder não troca de bloco
  });

  it('acaba quando um líder para de crescer por 5 anos, e as ondas passam pelos satélites dele', () => {
    const { s, a, b, c } = split();
    s.world.bloc.side[c.id] = 1;
    const psi = c.pol!.psi.v, r = clock();
    for (let y = 0; y < 5; y++) (a.gdpPerCap *= 1.03), (s.year += 1), yearBlocs(s, r);
    expect(cold(s.world)).toBe(false);
    expect(s.world.bloc.ended).toBe(s.year);
    expect(b.pol).not.toBeNull();
    expect(c.pol!.psi.v).toBeGreaterThanOrEqual(psi);
    expect(s.world.global.globalWaveRev).toBeGreaterThan(0.5);
    yearBlocs(s, r);
    expect(cold(s.world)).toBe(false); // descanso antes de outra
  });

  it('um líder anexado no meio do ano desfaz a disputa sem quebrar nada, e janeiro a encerra', () => {
    const { s, a, b, c } = split();
    s.world.bloc.side[c.id] = 1;
    transferProvinces(s, b.id, a.id, provincesOf(s.world, b.id));
    expect([b.alive, cold(s.world)]).toEqual([false, false]);
    expect(canBloc(s, c, 'align', 0).ok).toBe(false);
    yearBlocs(s, clock());
    expect([s.world.bloc.lead, s.world.bloc.ended]).toEqual([[-1, -1], s.year]);
  });

  it('um país que some sai do bloco e das remessas', () => {
    const { s, c } = split();
    s.world.bloc.side[c.id] = 0;
    s.world.bloc.arms.push({ from: c.id, to: 0, until: 1e9 });
    transferProvinces(s, c.id, sovereigns(s).find((o) => o !== c)!.id, provincesOf(s.world, c.id));
    expect(c.alive).toBe(false);
    expect(s.world.bloc.side[c.id]).toBeUndefined();
    expect(s.world.bloc.arms).toEqual([]);
  });
});

describe('armas nucleares', () => {
  it('o programa custa 1% do PIB, leva 5 anos, e o arsenal cresce depois', () => {
    const { s, a } = polar();
    s.playerId = a.id;
    expect(available(s, a, 'nuclearProgram').ok).toBe(true);
    expect(decree(s, a, 'nuclearProgram')).toBe(true);
    expect([a.mil.nukeProg, nukeCost(a)]).toEqual([PROGRAM, 1]);
    collect(s, a);
    expect(a.fiscal.spending.nukes).toBe(1);
    s.month = 2;
    for (let m = 0; m <= PROGRAM; m++) monthNukes(s, clock());
    expect([a.mil.nukes, a.mil.nukeProg, nukeCost(a)]).toEqual([3, -1, 0.3]);
    s.month = 1;
    for (let y = 0; y < 10; y++) monthNukes(s, clock());
    expect(a.mil.nukes).toBeGreaterThanOrEqual(DETERRENT);
    expect(decree(s, a, 'dismantle')).toBe(true); // e dá para voltar atrás
  });

  it('dissuasão: com 20 ogivas dos dois lados quase ninguém ataca; o guarda-chuva protege o aliado', () => {
    const { s, a, b, c } = split();
    expect(shield(s.world, b, c)).toBe(1);
    s.world.bloc.side[c.id] = 0;
    a.mil.nukes = DETERRENT;
    expect(shield(s.world, b, c)).toBeLessThan(0.5);
    b.mil.nukes = DETERRENT;
    expect(shield(s.world, a, b)).toBe(MAD);
  });

  it('o ataque devasta o alvo, a resposta vem se ele tiver ogivas, e a guerra acaba', () => {
    const { s, a, b } = split();
    a.mil.nukes = b.mil.nukes = 60;
    startWar(s, a.id, b.id, 'conquest', clock());
    const lands = () => s.world.provinces.filter((p) => p.owner === b.id).reduce((t, p) => t + p.pop, 0), land = lands();
    const [popA, popB, kB] = [a.pop, b.pop, b.econ.kMerc];
    strike(s, a, b, clock());
    expect(b.pop).toBeCloseTo(0.82 * popB, 6);
    expect(a.pop).toBeCloseTo(0.82 * popA, 6);
    expect(b.econ.kMerc).toBeCloseTo(0.5 * kB, 3);
    expect(b.soc.ages.reduce((x, y) => x + y, 0)).toBeCloseTo(b.pop, 6);
    expect(lands()).toBeCloseTo(0.82 * land, 6);
    expect(s.world.war.active).toHaveLength(0);
    expect(hostilityOf(s.world, sovereigns(s)[3].id, a.id)).toBeGreaterThan(0.4);
  });

  it('a IA encurralada pode usar as ogivas; o país do jogador, nunca sozinho', () => {
    const { s, a, b } = split();
    b.mil.nukes = 30;
    const war = startWar(s, a.id, b.id, 'conquest', clock());
    war.score = 90;
    s.playerId = b.id;
    const r = clock();
    for (let m = 0; m < 2000; m++) escalate(s, war, r);
    expect(b.mil.nukes).toBe(30);
    s.playerId = -1;
    for (let m = 0; m < 2000 && b.mil.nukes === 30; m++) escalate(s, war, r);
    expect(b.mil.nukes).toBe(0);
  });
});

describe('ajuda, armas e FMI', () => {
  it('a ajuda sai de um Tesouro e entra no outro na mesma medida, e faz crescer', () => {
    const { s, a, c } = split();
    c.gdpPerCap = 1500;
    expect(canAid(s.world, a, c).ok).toBe(true);
    sendAid(s, a, c);
    const usd = s.world.war.reparations[0].annualUsd;
    collect(s, a), collect(s, c);
    expect((a.fiscal.spending.reparations / 100) * gdp(a)).toBeCloseTo(usd, 3);
    expect((c.fiscal.spending.reparations / 100) * gdp(c)).toBeCloseTo(-usd, 3);
    expect(usd / gdp(c)).toBeCloseTo(AID.rate / 100, 9);
    expect(canAid(s.world, a, c).ok).toBe(false);
    const tfp = c.econ.aAgr;
    yearBlocs(s, clock());
    expect(c.econ.aAgr).toBeGreaterThan(tfp);
  });

  it('armas de fora fortalecem quem luta e irritam o inimigo dele', () => {
    const { s, a, b, c } = split();
    expect(canArm(s.world, a, c).ok).toBe(false); // em paz não há o que armar
    startWar(s, c.id, b.id, 'conquest', clock());
    sendArms(s, a, c);
    expect(armsBoost(s.world, c.id)).toBeCloseTo(1.4, 9);
    expect(armsBoost(s.world, b.id)).toBe(1);
    expect(hostilityOf(s.world, b.id, a.id)).toBeGreaterThan(0.1);
    expect(canArm(s.world, a, c).ok).toBe(false);
  });

  it('o FMI só ajuda membros, barateia a dívida, exige metas e não empresta duas vezes seguidas', () => {
    const { s, a } = polar();
    Object.assign(a, { debtPct: 80 });
    a.fiscal.coupon = 0.12;
    Object.assign(a.policy.rates, { subsidies: 2, energy: 1, transfers: 6 });
    expect(optionOk(s, a, 'suddenStop', 3)).toBe(false);
    a.mon.fund = true;
    expect([optionOk(s, a, 'suddenStop', 3), optionOk(s, a, 'crownFiscal', 4)]).toEqual([true, true]);
    a.sfc.res = 2;
    standBy(s, a);
    expect(a.sfc.res).toBeCloseTo(2 + FUND.loan, 9);
    standBy(s, a), standBy(s, a);
    expect(a.sfc.res).toBeCloseTo(reserveGoal(a), 9); // só até a meta: acima dela o metal foge de novo
    expect(a.fiscal.coupon).toBeLessThan(0.12);
    expect(a.fiscal.coupon * a.debtPct).toBeLessThan(0.12 * 80);
    expect([a.policy.rates.subsidies, a.policy.rates.energy, a.policy.rates.transfers]).toEqual([0, 0, 3]);
    expect(optionOk(s, a, 'suddenStop', 3)).toBe(false);
    expect(available(s, a, 'leaveFund').ok).toBe(false);
  });
});

describe('o jogador decide', () => {
  it('a IA propõe pacto num card; recusar não assina, e nunca responde por ele', () => {
    const { s, a, c } = polar();
    s.playerId = c.id;
    openCrisis(s, c, 'pactOffer', { other: a.id, fta: 1 }, clock());
    expect(crisisOf(c)?.id).toBe('pactOffer');
    expect(resolveCrisis(s, 1)).toBe(true);
    expect(pactOf(s.world, a.id, c.id, 'fta')).toBeUndefined();
    openCrisis(s, c, 'pactOffer', { other: a.id, fta: 1 }, clock());
    resolveCrisis(s, 0);
    expect(pactOf(s.world, a.id, c.id, 'fta')).toBeDefined();
  });

  it('a beira do abismo tem as três saídas livres, e a IA escolhe uma válida', () => {
    for (const k of [0, 1, 2]) {
      const { s, a, b } = split();
      s.playerId = a.id;
      openCrisis(s, a, 'brink', { other: b.id, tension: 0.7, luck: 0.5 }, clock());
      expect(resolveCrisis(s, k)).toBe(true);
      expect(s.world.bloc.tension).toBeLessThan(0.5);
      expect([0, 1, 2]).toContain(aiChoose(s, b, 'brink', clock(), { other: a.id, tension: 0.7, luck: 0.5 }));
    }
  });

  it('coalizão por escolha leva os aliados com motivo, e nunca arrasta o jogador', () => {
    const { s, a, b, c } = polar(), w = s.world;
    w.dip.pacts.push({ a: Math.min(a.id, c.id), b: Math.max(a.id, c.id), kind: 'ally', since: 0 });
    w.dip.rivals.push([Math.min(b.id, c.id), Math.max(b.id, c.id)]);
    const friends = willing(s, a, b);
    expect(friends).toContain(c);
    expect(willing({ ...s, playerId: c.id }, a, b)).not.toContain(c);
    const war = startWar(s, a.id, b.id, 'conquest', clock(), friends.map((o) => o.id));
    expect(war.attackers).toEqual([a.id, ...friends.map((o) => o.id)]);
  });

  it('a ordem de alinhamento na fila troca de alvo, e repetir cancela', () => {
    const { c } = split(), q: Command[] = [];
    issue(q, { kind: 'bloc', action: 'align', target: 0 }, 1, c.policy.rates);
    issue(q, { kind: 'bloc', action: 'align', target: 2 }, 1, c.policy.rates);
    expect(q).toEqual([{ kind: 'bloc', action: 'align', target: 2, tickIndex: 1 }]);
    issue(q, { kind: 'bloc', action: 'align', target: 2 }, 1, c.policy.rates);
    expect(q).toEqual([]);
  });

  it('a ordem passa pelo tick', () => {
    const { s, c } = split();
    s.playerId = c.id;
    step(s, [{ kind: 'bloc', action: 'align', target: 2, tickIndex: s.tickIndex }]);
    expect(blocOf(s.world, c.id)).toBe(2);
    align(s, c, -1);
    expect(blocOf(s.world, c.id)).toBeUndefined();
  });
});

describe('save v17', () => {
  it('um save v16 ganha um mundo sem blocos e segue; o mundo com blocos vai e volta inteiro', () => {
    const s = newGame1771(15);
    s.playerId = sovereigns(s)[0].id;
    for (let k = 0; k < 12; k++) step(s, []);
    const old = { ...stripBlocs(JSON.parse(serialize(s))), schemaVersion: 16 }, m = migrate(structuredClone(old));
    expect([m.schemaVersion, m.world.bloc]).toEqual([SCHEMA_VERSION, emptyBloc()]);
    expect(m.world.countries.every((c) => c.mil.nukes === 0 && c.mil.nukeProg === -1 && c.mon.program === -1 && !c.mon.fund)).toBe(true);
    expect(migrate(structuredClone(old))).toEqual(m);
    for (let k = 0; k < 12; k++) step(m, []);
    const { s: t, c } = split();
    t.world.bloc.side[c.id] = 2;
    const back = deserialize(serialize(t));
    expect(back.world.bloc).toEqual(t.world.bloc);
    expect(blocOf(back.world, c.id)).toBe(2);
  });

  it('gasto novo não muda a conta de quem não tem arsenal', () => {
    const { s, c } = polar();
    collect(s, c);
    const G = spending(c);
    c.mil.nukes = 5;
    collect(s, c);
    expect(spending(c) - G).toBeCloseTo(0.3, 9);
  });
});
