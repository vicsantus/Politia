// Monte Carlo sem UI: N sementes × M anos. Falha com NaN/Infinity ou replay não-determinístico.
// Uso: node tools/sim.ts --seeds 5 --years 50
import { takeDue, type Command } from '../src/engine/commands.ts';
import { newGame1771 } from '../src/engine/gen/world1771.ts';
import { serialize } from '../src/engine/save.ts';
import { step } from '../src/engine/tick.ts';

const arg = (name: string, def: number) => {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? Number(process.argv[i + 1]) : def;
};
const seeds = arg('seeds', 5);
const years = arg('years', 50);

function run(seed: number) {
  const s = newGame1771(seed);
  const queue: Command[] = [];
  for (let m = 0; m < years * 12; m++) step(s, takeDue(queue, s.tickIndex));
  return s;
}

const badNumber = (v: unknown): boolean =>
  typeof v === 'number' ? !Number.isFinite(v) : !!v && typeof v === 'object' && Object.values(v).some(badNumber);

const results = [];
let failed = false;
for (let k = 0; k < seeds; k++) {
  const seed = 1000 + k;
  const t = performance.now();
  const a = run(seed);
  const ms = performance.now() - t;
  const deterministic = serialize(a) === serialize(run(seed));
  const nan = badNumber(a);
  if (!deterministic || nan) failed = true;
  results.push({ seed, year: a.year, countries: a.world.countries.length, ms: Math.round(ms), deterministic, nan });
}
console.log(JSON.stringify({ seeds, years, ok: !failed, results }, null, 1));
process.exit(failed ? 1 : 0);
