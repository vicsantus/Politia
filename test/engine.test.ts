import { describe, expect, it } from 'vitest';
import { enqueue, takeDue, type Command } from '../src/engine/commands.ts';
import { mulberry32 } from '../src/engine/rng.ts';
import { deserialize, migrate, serialize } from '../src/engine/save.ts';
import { step } from '../src/engine/tick.ts';
import { newGame1771 } from '../src/engine/gen/world1771.ts';

function play(seed: number, log: Command[], months: number) {
  const s = newGame1771(seed);
  const queue: Command[] = [];
  log.forEach((c) => enqueue(queue, { ...c }));
  for (let m = 0; m < months; m++) step(s, takeDue(queue, s.tickIndex));
  return s;
}

describe('rng', () => {
  it('mesma semente, mesma sequência', () => {
    const a = mulberry32(42), b = mulberry32(42);
    const xs = Array.from({ length: 100 }, () => a.next());
    expect(xs).toEqual(Array.from({ length: 100 }, () => b.next()));
    expect(xs.every((x) => x >= 0 && x < 1)).toBe(true);
    expect(mulberry32(43).next()).not.toBe(xs[0]);
  });
});

describe('motor', () => {
  it('replay: semente + (tickIndex, comando) dá o mesmo estado', () => {
    const log: Command[] = [{ kind: 'noop', tickIndex: 5 }, { kind: 'noop', tickIndex: 2 }];
    expect(serialize(play(7, log, 30))).toBe(serialize(play(7, log, 30)));
  });

  it('calendário vira o ano', () => {
    const s = play(1, [], 12);
    expect([s.year, s.month, s.tickIndex]).toEqual([1772, 1, 12]);
  });

  it('fila entrega comandos na ordem do tick', () => {
    const q: Command[] = [];
    enqueue(q, { kind: 'noop', tickIndex: 3 });
    enqueue(q, { kind: 'noop', tickIndex: 1 });
    expect(takeDue(q, 1).map((c) => c.tickIndex)).toEqual([1]);
    expect(q.map((c) => c.tickIndex)).toEqual([3]);
  });

  it('save: ida e volta, menor que 1 MB', () => {
    const s = play(3, [], 5);
    const json = serialize(s);
    expect(deserialize(json)).toEqual(s);
    expect(json.length).toBeLessThan(1_000_000);
  });

  it('migrate recusa versão desconhecida', () => {
    expect(() => migrate({ schemaVersion: 999 })).toThrow(/desconhecida/);
    expect(() => migrate({ schemaVersion: 0 })).toThrow(/migração/);
  });
});
