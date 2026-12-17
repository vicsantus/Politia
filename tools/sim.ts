// Monte Carlo sem UI: N sementes × M anos. Falha com NaN/Infinity, replay não-determinístico ou D1 reprovado.
// Uso: node tools/sim.ts --seeds 20 --years 50 [--d1] [--replay 5] [--verbose]
import { takeDue, type Command } from '../src/engine/commands.ts';
import { D1_BANDS, indicators, outOfBand, type Indicator } from '../src/engine/d1.ts';
import { newGame1771 } from '../src/engine/gen/world1771.ts';
import { serialize } from '../src/engine/save.ts';
import { step } from '../src/engine/tick.ts';
import type { GameState } from '../src/engine/types.ts';

const arg = (name: string, def: number) => {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? Number(process.argv[i + 1]) : def;
};
const flag = (name: string) => process.argv.includes(`--${name}`);
const seeds = arg('seeds', 5);
const years = arg('years', 50);
const replay = arg('replay', seeds); // replay de determinismo só nas primeiras N sementes
const d1 = flag('d1');
const MARKS = Object.keys(D1_BANDS).map(Number);

function run(seed: number, onYear?: (s: GameState) => void) {
  const s = newGame1771(seed);
  const queue: Command[] = [];
  onYear?.(s);
  for (let m = 0; m < years * 12; m++) {
    step(s, takeDue(queue, s.tickIndex));
    if (s.month === 1) onYear?.(s);
  }
  return s;
}

const badNumber = (v: unknown): boolean =>
  typeof v === 'number' ? !Number.isFinite(v) : !!v && typeof v === 'object' && Object.values(v).some(badNumber);

const results = [];
const marks: Record<number, { pass: number; runs: number; out: Partial<Record<Indicator, number>>; values: Record<string, number[]> }> = {};
let failed = false;
for (let k = 0; k < seeds; k++) {
  const seed = 1000 + k;
  const t = performance.now();
  const a = run(seed, (s) => {
    if (!d1 || !MARKS.includes(s.year)) return;
    const m = (marks[s.year] ??= { pass: 0, runs: 0, out: {}, values: {} });
    const out = outOfBand(s.world, s.year);
    m.runs++;
    if (out.length <= 2) m.pass++;
    for (const i of out) m.out[i] = (m.out[i] ?? 0) + 1;
    for (const [i, v] of Object.entries(indicators(s.world))) (m.values[i] ??= []).push(v);
  });
  const msPerTick = (performance.now() - t) / (years * 12);
  const deterministic = k < replay ? serialize(a) === serialize(run(seed)) : null;
  const nan = badNumber(a);
  if (deterministic === false || nan) failed = true;
  results.push({ seed, year: a.year, countries: a.world.countries.length, msPerTick: +msPerTick.toFixed(3), deterministic, nan });
}

const fmt = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b);
  const q = (p: number) => s[Math.min(s.length - 1, Math.floor(p * s.length))];
  return `${q(0).toFixed(1)} / ${q(0.5).toFixed(1)} / ${q(1).toFixed(1)}`;
};
const report = Object.entries(marks).map(([year, m]) => {
  const rate = m.pass / m.runs;
  if (rate < 0.8) failed = true;
  return {
    year: Number(year),
    passRate: +rate.toFixed(2),
    outOfBand: m.out,
    ...(flag('verbose') && {
      minMedMax: Object.fromEntries(Object.entries(m.values).map(([i, xs]) => [i, `${fmt(xs)}  [${D1_BANDS[Number(year)][i as Indicator].join('–')}]`])),
    }),
  };
});
console.log(JSON.stringify({ seeds, years, ok: !failed, d1: d1 ? report : undefined, results: flag('verbose') ? results : results.slice(0, 3) }, null, 1));
process.exit(failed ? 1 : 0);
