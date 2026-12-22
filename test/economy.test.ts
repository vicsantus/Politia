import { describe, expect, it } from 'vitest';
import { enqueue, takeDue, type Command } from '../src/engine/commands.ts';
import { newGame1771 } from '../src/engine/gen/world1771.ts';
import { migrate, serialize } from '../src/engine/save.ts';
import { giniCap, markov } from '../src/engine/systems/classes.ts';
import { revenueOf } from '../src/engine/systems/state.ts';
import { step } from '../src/engine/tick.ts';
import { available } from '../src/engine/unlock.ts';

function play(seed: number, log: Command[], months: number) {
  const s = newGame1771(seed);
  s.playerId = s.world.countries.find((c) => c.archetype === 'maritimo')!.id;
  const queue: Command[] = [];
  log.forEach((c) => enqueue(queue, { ...c }));
  for (let m = 0; m < months; m++) step(s, takeDue(queue, s.tickIndex));
  return s;
}

const in01 = (v: number) => v >= 0 && v <= 1;

describe('economia orgânica (2a)', () => {
  it.each([11, 22, 33])('semente %i: 50 anos dentro dos limites', (seed) => {
    const s = play(seed, [], 600);
    for (const c of s.world.countries.filter((c) => c.alive)) {
      expect(c.pop, c.name).toBeGreaterThan(0);
      expect(c.gdpPerCap, c.name).toBeGreaterThan(400);
      expect(c.gdpPerCap, c.name).toBeLessThan(7000); // sanidade, não calibração (D1): cidades ricas passavam de 6000 em outras sementes já na 4b
      expect(c.wageRatio, c.name).toBeGreaterThan(0);
      expect(c.debtPct, c.name).toBeGreaterThanOrEqual(0);
      expect([c.cest, c.kcad, c.phiCred, c.econ.bFin].every(in01), c.name).toBe(true);
      expect(c.classes.pi.every(in01), c.name).toBe(true);
      expect(c.classes.pi.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 9);
      // IPF: o Gini nunca passa da fronteira de possibilidade
      expect(c.demo.gini).toBeLessThanOrEqual(giniCap(c.gdpPerCap) + 1e-9);
      // soma das províncias = população do país
      const prov = s.world.provinces.filter((p) => p.owner === c.id).reduce((a, p) => a + p.pop, 0);
      expect(prov / c.pop, c.name).toBeCloseTo(1, 6);
    }
  });

  it('Markov: linhas somam 1, sem probabilidade negativa', () => {
    const M = markov([0.5, 0.3, 0.15, 0.05], [0.3, 0.4, 0.2, 0.1], 0.2);
    for (const row of M) {
      expect(row.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 12);
      expect(row.every((p) => p >= 0)).toBe(true);
    }
  });

  it('receita sobe com a alíquota e com a legibilidade (A1)', () => {
    const s = newGame1771(5);
    const c = s.world.countries.find((c) => c.archetype === 'maritimo')!;
    const r0 = revenueOf(s, c, 'customs');
    c.policy.rates.customs += 5;
    const r1 = revenueOf(s, c, 'customs');
    c.fiscal.lAdm = Math.min(1, c.fiscal.lAdm + 0.2);
    expect(r1).toBeGreaterThan(r0);
    expect(revenueOf(s, c, 'customs')).toBeGreaterThan(r1);
  });

  it('unlock nega com o motivo', () => {
    const s = newGame1771(5);
    const c = s.world.countries.find((c) => c.archetype === 'continental')!;
    const u = available(s, c, 'centralBank');
    expect(u.ok).toBe(false);
    expect(u.falta).toContain('dívida consolidada');
  });

  it('replay com setLever é determinístico e a alavanca age', () => {
    const log: Command[] = [{ kind: 'setLever', lever: 'customs', value: 30, tickIndex: 3 }];
    const a = play(9, log, 36);
    expect(serialize(a)).toBe(serialize(play(9, log, 36)));
    expect(a.world.countries[a.playerId].policy.rates.customs).toBe(30);
    expect(serialize(a)).not.toBe(serialize(play(9, [], 36)));
  });

  it.each([1, 2])('migração v%i→v5 regenera em 1771-01 e volta à escolha de país', (v) => {
    const s = migrate({ schemaVersion: v, seed: 77, playerId: 4, year: 1790, month: 6, tickIndex: 228, world: {} });
    expect([s.year, s.month, s.tickIndex, s.playerId]).toEqual([1771, 1, 0, -1]);
    expect(s.world.countries[0].fiscal).toBeDefined();
  });
});
