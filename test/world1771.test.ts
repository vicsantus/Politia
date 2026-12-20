import { describe, expect, it } from 'vitest';
import { generateGeography } from '../src/engine/gen/geography.ts';
import { ARCHETYPES, B51, generateWorld1771, isIndustrialCandidate } from '../src/engine/gen/world1771.ts';

const SEEDS = Array.from({ length: 50 }, (_, i) => i * 7919 + 1);

function hasNaN(v: unknown): boolean {
  if (typeof v === 'number') return !Number.isFinite(v);
  if (v && typeof v === 'object') return Object.values(v).some(hasNaN);
  return false;
}

describe('generateWorld1771', () => {
  it('mesma semente, mesmo mundo', () => {
    expect(generateWorld1771(123)).toEqual(generateWorld1771(123));
    expect(generateWorld1771(123)).not.toEqual(generateWorld1771(124));
  });

  // O melhor de 5: com os arquivos de teste em paralelo, uma medida só passa de 300 ms por disputa de CPU
  it('gera o mundo em menos de 300 ms', () => {
    const ms = Array.from({ length: 5 }, (_, i) => {
      const t = performance.now();
      generateWorld1771(SEEDS[i]);
      return performance.now() - t;
    });
    expect(Math.min(...ms)).toBeLessThan(300);
  });

  it.each(SEEDS)('semente %i: contagens, invariantes, contiguidade', (seed) => {
    const w = generateWorld1771(seed);
    const { neighbors, centroids, width, height } = generateGeography(seed).geometry;
    // terra não encosta na borda do mapa
    for (const [i, p] of w.provinces.entries())
      if (p.land) {
        const [x, y] = centroids[i];
        expect(Math.min(x, width - x, y, height - y)).toBeGreaterThan(30);
      }
    const cs = w.countries;

    expect(cs.length).toBeGreaterThanOrEqual(34);
    expect(cs.length).toBeLessThanOrEqual(38);
    for (const a of ARCHETYPES) {
      const n = cs.filter((c) => c.archetype === a).length;
      expect(n, a).toBeGreaterThanOrEqual(B51[a].count[0]);
      expect(n, a).toBeLessThanOrEqual(B51[a].count[1]);
    }
    expect(hasNaN(w)).toBe(false);

    // toda terra tem dono; todo país tem território e capital própria
    expect(w.provinces.every((p) => p.land === p.owner >= 0)).toBe(true);
    for (const c of cs) expect(w.provinces[c.capital].owner).toBe(c.id);

    // invariante 2: colônias ligadas a Império Marítimo, 3–6 cada, composição de B4
    for (const m of cs.filter((c) => c.archetype === 'maritimo')) {
      const cols = cs.filter((c) => c.metropole === m.id);
      const n = (t: string) => cols.filter((c) => c.colonyType === t).length;
      expect(cols.length).toBeGreaterThanOrEqual(3);
      expect(cols.length).toBeLessThanOrEqual(6);
      expect(n('povoamento')).toBeGreaterThanOrEqual(1);
      expect(n('plantation')).toBeGreaterThanOrEqual(1);
      expect(n('plantation')).toBeLessThanOrEqual(2);
      expect(n('extrativa') + n('entreposto')).toBeGreaterThanOrEqual(1);
      expect(n('extrativa') + n('entreposto')).toBeLessThanOrEqual(2);
    }
    for (const c of cs.filter((c) => c.archetype === 'colonia')) {
      expect(cs[c.metropole].archetype).toBe('maritimo');
      if (c.colonyType === 'povoamento') expect(w.provinces[c.capital].settlerMortality).toBeLessThanOrEqual(25);
    }

    // invariante 1: ao menos 1 Império Marítimo candidato à industrialização
    expect(cs.some((c) => c.archetype === 'maritimo' && isIndustrialCandidate(c))).toBe(true);

    // invariante 3: Banco Central em exatamente 1 Marítimo e 1–2 Cidades-Estado
    const bc = cs.filter((c) => c.centralBank);
    expect(bc.filter((c) => c.archetype === 'maritimo').length).toBe(1);
    expect(bc.filter((c) => c.archetype === 'cidade').length).toBeGreaterThanOrEqual(1);
    expect(bc.filter((c) => c.archetype === 'cidade').length).toBeLessThanOrEqual(2);
    expect(bc.length).toBe(bc.filter((c) => c.archetype === 'maritimo' || c.archetype === 'cidade').length);
    // D1 1771 ∩ 1800 ∩ 1820: BC entre 8% e 15% dos soberanos
    const sov = cs.filter((c) => c.archetype !== 'colonia' && c.archetype !== 'fronteira').length;
    expect(bc.length / sov).toBeGreaterThanOrEqual(0.08);
    expect(bc.length / sov).toBeLessThanOrEqual(0.15);

    // território de cada soberano é contíguo
    for (const c of cs.filter((c) => c.archetype !== 'colonia' && c.archetype !== 'fronteira')) {
      const mine = new Set(w.provinces.flatMap((p, i) => (p.owner === c.id ? [i] : [])));
      const seen = new Set([c.capital]);
      const stack = [c.capital];
      while (stack.length) for (const nb of neighbors[stack.pop()!]) if (mine.has(nb) && !seen.has(nb)) seen.add(nb), stack.push(nb);
      expect(seen.size, c.name).toBe(mine.size);
    }
  });
});
