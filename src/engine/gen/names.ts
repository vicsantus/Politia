import { int, pick, type Rng } from '../rng.ts';

const SYL = ['ar', 'bel', 'cor', 'dan', 'el', 'fa', 'gor', 'hal', 'is', 'ka', 'lor', 'mar', 'nor', 'os', 'pra', 'ral', 'sa', 'tor', 'ul', 'ven', 'zar', 'qui', 'bra', 'mon', 'tes', 'ri', 'va', 'lin', 'go', 'dra'];

/** Nome procedural de 2–3 sílabas, sem sílaba repetida ("Brabra") e fora de `used`. Países e líderes. */
export function makeName(r: Rng, used: Set<string> = new Set()): string {
  for (;;) {
    const syl = Array.from({ length: int(r, 2, 3) }, () => pick(r, SYL));
    if (new Set(syl).size < syl.length) continue;
    const name = syl.join('').replace(/^./, (ch) => ch.toUpperCase());
    if (!used.has(name)) return used.add(name), name;
  }
}
