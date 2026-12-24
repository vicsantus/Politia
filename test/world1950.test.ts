// Fase 7: o mundo de 1950 (doc 9 C1 a C4, A3.2 e Anexo 2) e o primeiro ano dele.
import { afterEach, describe, expect, it } from 'vitest';
import { outOfBand, passes } from '../src/engine/d1.ts';
import { gdp } from '../src/engine/economy/organic.ts';
import { pressure } from '../src/engine/economy/sfc.ts';
import { eventHook } from '../src/engine/events.ts';
import { generateGeography } from '../src/engine/gen/geography.ts';
import { C41, KINDS1950, newGame1950, T1950, type Kind1950 } from '../src/engine/gen/world1950.ts';
import { deserialize, serialize } from '../src/engine/save.ts';
import { blocOf, cold, DETERRENT } from '../src/engine/systems/blocs.ts';
import { SUDDEN_STOP } from '../src/engine/systems/crises.ts';
import { model, yearLegacy } from '../src/engine/systems/modern.ts';
import { leaderTitle, regimeLabel } from '../src/engine/systems/regime.ts';
import { treasury } from '../src/engine/systems/state.ts';
import { emancipate } from '../src/engine/systems/territory.ts';
import { step } from '../src/engine/tick.ts';
import { mulberry32 } from '../src/engine/rng.ts';
import type { Country, GameEvent, GameState } from '../src/engine/types.ts';
import { isDemocracy, playable, sovereign } from '../src/engine/unlock.ts';
import { tickDate } from '../src/ui/text.ts';

const SEEDS = Array.from({ length: 50 }, (_, i) => i * 7919 + 3);
const of = (s: GameState, k: Kind1950) => s.world.countries.filter((c) => c.archetype === k);
const badNumber = (v: unknown): boolean => (typeof v === 'number' ? !Number.isFinite(v) : !!v && typeof v === 'object' && Object.values(v).some(badNumber));

afterEach(() => (eventHook.on = undefined));

describe('o mundo de 1950', () => {
  it('mesma semente, mesmo mundo; semente e cenário mudam tudo', () => {
    expect(newGame1950(123)).toEqual(newGame1950(123));
    expect(newGame1950(123)).not.toEqual(newGame1950(124));
  });

  it('abre em fevereiro de 1950, com a data da tela certa', () => {
    const s = newGame1950(1);
    expect([s.scenario, s.year, s.month, s.tickIndex]).toEqual(['1950', 1950, 2, T1950]);
    expect(tickDate(s.tickIndex)).toBe(tickDate((1950 - 1771) * 12 + 1));
    expect(tickDate(s.tickIndex)).toMatch(/1950/);
  });

  // O melhor de 5, como no teste de 1771
  it('gera o mundo em menos de 300 ms', () => {
    const ms = Array.from({ length: 5 }, (_, i) => { const t = performance.now(); newGame1950(SEEDS[i]); return performance.now() - t; });
    expect(Math.min(...ms)).toBeLessThan(300);
  });

  it.each(SEEDS)('semente %i: Tabela C4.1, ordem bipolar e contas em pé', (seed) => {
    const s = newGame1950(seed), { world: w } = s, cs = w.countries, [us] = of(s, 'superCapital'), [ussr] = of(s, 'superPlano');
    expect(badNumber(s)).toBe(false);
    expect(cs.length).toBeGreaterThanOrEqual(34);
    expect(cs.length).toBeLessThanOrEqual(38);
    for (const k of KINDS1950) {
      const list = of(s, k), t = C41[k];
      expect(list.length, k).toBeGreaterThanOrEqual(t.count[0]);
      expect(list.length, k).toBeLessThanOrEqual(t.count[1]);
      for (const c of list) {
        const within = (v: number, [lo, hi]: [number, number], what: string) => (expect(v, `${k} ${what}`).toBeGreaterThanOrEqual(lo - 1e-9), expect(v, `${k} ${what}`).toBeLessThanOrEqual(hi + 1e-9));
        within(Math.round(c.gdpPerCap), t.gdp, 'PIB');
        within(c.cest, t.cest, 'capacidade');
        within(c.kcad, t.kcad, 'cadastro');
        within(c.demo.tfr, t.tfr, 'filhos');
        within(c.demo.e0, t.e0, 'vida');
        within(c.demo.urban, t.urban, 'cidade');
        within(c.demo.literacy, t.literacy, 'leitura');
        expect(c.debtPct, k).toBeLessThanOrEqual(t.debt[1]);
        if (k !== 'recente') within(c.pop, t.pop, 'povo');
        else expect(c.pop <= 120 || (c.pop >= 250 && c.pop <= 400)).toBe(true);
      }
    }
    // Mapa: toda terra tem dono, e cada um governa a própria capital
    expect(w.provinces.every((p) => p.land === p.owner >= 0)).toBe(true);
    for (const c of cs) expect(w.provinces[c.capital].owner).toBe(c.id);
    // Impérios no fim: colônias de ocidentais, de 1 a 2 delas de povoamento
    const colonies = of(s, 'colonia');
    for (const c of colonies) {
      expect(cs[c.metropole].archetype).toBe('ocidental');
      expect(c.col!.indep).toBeGreaterThanOrEqual(0.35);
      expect(c.col!.indep).toBeLessThanOrEqual(0.7);
      expect(treasury(c)).toBeGreaterThan(0);
    }
    expect([1, 2]).toContain(colonies.filter((c) => c.colonyType === 'povoamento').length);
    // Blocos, bomba e dinheiro
    expect(cold(w)).toBe(true);
    expect(w.bloc.lead).toEqual([us.id, ussr.id]);
    expect(us.mil.nukes).toBeGreaterThanOrEqual(100);
    expect(ussr.mil.nukes).toBeLessThan(DETERRENT);
    for (const c of of(s, 'satelite')) expect(blocOf(w, c.id)).toBe(1);
    const metal = (c: Country) => c.sfc.res * gdp(c);
    expect(metal(us) / cs.reduce((t, c) => t + metal(c), 0)).toBeGreaterThanOrEqual(0.55);
    expect([w.global.conference, w.global.bretton, w.global.anchor, w.hegemony.id]).toEqual([1945, 1945, us.id, us.id]);
    // Governos
    for (const c of cs.filter(sovereign)) {
      expect(regimeLabel(c), c.name).toBe(c.regime);
      expect(c.pol!.coalition.length, c.regime).toBeGreaterThan(0);
      expect(c.pol!.leader.age).toBeGreaterThanOrEqual(38);
      expect(c.pol!.leader.age).toBeLessThanOrEqual(72);
      expect(100 * pressure(c), c.archetype).toBeLessThan(SUDDEN_STOP - 1); // ninguém nasce à beira da parada súbita
      expect(treasury(c)).toBeGreaterThan(0);
    }
    expect(leaderTitle(ussr, w)).toBe('Secretário-Geral');
    expect(of(s, 'ocidental').every(isDemocracy) && isDemocracy(us)).toBe(true);
    // Os planificados, os desenvolvimentistas e a semiperiferia já vivem o modelo da C3
    for (const c of [ussr, ...of(s, 'satelite')]) expect(model(w.global, c)).toBe('plan');
    for (const c of of(s, 'semiperiferia')) expect(isDemocracy(c) ? ['isi', 'welfare'] : ['isi']).toContain(model(w.global, c)); // a democracia de lá pode já ter bem-estar
    expect(cs.every(playable)).toBe(true);
  });

  it('os cinco modelos da C3 estão no mundo, e 8 em cada 10 mundos passam no D1 de 1950', () => {
    const worlds = SEEDS.map(newGame1950);
    for (const m of ['welfare', 'isi', 'asian', 'plan', 'agro'] as const) expect(worlds.filter((s) => s.world.countries.some((c) => model(s.world.global, c) === m)).length, m).toBeGreaterThanOrEqual(0.9 * SEEDS.length);
    expect(worlds.filter((s) => passes(outOfBand(s.world, 1950))).length).toBeGreaterThanOrEqual(0.8 * SEEDS.length);
  });

  it('as províncias vêm da mesma geografia da campanha de 1771', () => {
    const { provinces } = generateGeography(77);
    expect(newGame1950(77).world.provinces.map((p) => [p.land, p.biome, p.coal])).toEqual(provinces.map((p) => [p.land, p.biome, p.coal]));
  });
});

describe('o primeiro ano', () => {
  it('nasce parado: sem crise, sem salto de PIB, com a hegemonia e a moradia no lugar', () => {
    for (const seed of SEEDS.slice(0, 12)) {
      const s = newGame1950(seed), y = s.world.countries.map((c) => c.gdpPerCap), crises: GameEvent[] = [], [us] = of(s, 'superCapital');
      eventHook.on = (e) => e.kind === 'crisis' && e.crisis !== 'vacuum' && crises.push(e); // a morte de um governante não tem hora
      while (s.year < 1951) step(s, []);
      expect(crises, String(seed)).toEqual([]);
      for (const c of s.world.countries) expect(Math.abs(c.gdpPerCap / y[c.id] - 1), `${seed} ${c.archetype}`).toBeLessThan(0.08);
      step(s, []); // janeiro fecha o ano
      expect(s.world.hegemony.id).toBe(us.id);
      expect(Math.max(...s.world.countries.map((c) => c.soc.housing))).toBeLessThan(0.6);
    }
  });

  it('salvar no meio e carregar dá a mesma partida', () => {
    const s = newGame1950(9);
    for (let i = 0; i < 30; i++) step(s, []);
    const t = deserialize(serialize(s));
    expect(t.scenario).toBe('1950');
    for (let i = 0; i < 30; i++) step(s, []), step(t, []);
    expect(t).toEqual(s);
  });
});

it('quem se liberta em 1950 vira Estado recém-independente, e não um reino do século XVIII', () => {
  const s = newGame1950(5), [c] = of(s, 'colonia');
  emancipate(s, c, mulberry32(1), true);
  expect([c.archetype, c.currency, sovereign(c)]).toEqual(['recente', 'BW', true]);
});

it('a hegemonia do legado conta do começo da partida, e não de 1945', () => {
  const s = newGame1950(5);
  s.playerId = s.world.bloc.lead[0];
  yearLegacy(s);
  expect(s.legacy.got).toEqual([]);
  s.tickIndex += 240;
  yearLegacy(s);
  expect(s.legacy.got.map((x) => x.id)).toEqual(['hegemony']);
});
