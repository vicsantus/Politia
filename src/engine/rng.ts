// PRNG Mulberry32 (doc 9 Anexo 2). O estado é um uint32 serializável.
export interface Rng {
  state: number;
  next(): number;
}

export function mulberry32(seed: number): Rng {
  const r: Rng = {
    state: seed >>> 0,
    next() {
      r.state = (r.state + 0x6d2b79f5) >>> 0;
      let t = r.state;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
  };
  return r;
}

export const range = (r: Rng, lo: number, hi: number) => lo + (hi - lo) * r.next();
export const int = (r: Rng, lo: number, hi: number) => lo + Math.floor((hi - lo + 1) * r.next());
export const pick = <T>(r: Rng, a: readonly T[]): T => a[Math.floor(a.length * r.next())];

export function shuffle<T>(r: Rng, a: T[]): T[] {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor((i + 1) * r.next());
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Normal padrão (Box–Muller; consome 2 sorteios). */
export const normal = (r: Rng) => Math.sqrt(-2 * Math.log(1 - r.next())) * Math.cos(2 * Math.PI * r.next());
