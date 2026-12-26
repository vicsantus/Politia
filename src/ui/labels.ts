import type { Geometry, World } from '../engine/types.ts';

/** Um nome no mapa: o país todo, ou cada parte dele separada das outras por mar ou por outro país. */
export interface Label {
  id: number;
  name: string;
  x: number;
  y: number;
  /** Províncias que decidem se o nome aparece de longe: na parte maior, as do país todo; nas outras, só as da parte. */
  size: number;
  main: boolean;
  box: [x0: number, y0: number, x1: number, y1: number];
}

export function countryLabels({ countries, provinces: P }: Pick<World, 'countries' | 'provinces'>, { centroids, neighbors }: Pick<Geometry, 'centroids' | 'neighbors'>): Label[] {
  const seen = new Set<number>(), parts = new Map<number, number[][]>();
  P.forEach((p, start) => {
    if (!p.land || seen.has(start)) return;
    const part = [start];
    seen.add(start);
    for (const i of part) for (const nb of neighbors[i]) if (P[nb].land && P[nb].owner === p.owner && !seen.has(nb)) seen.add(nb), part.push(nb);
    parts.set(p.owner, [...(parts.get(p.owner) ?? []), part]);
  });
  const nearest = (from: number[], x: number, y: number) => from.reduce((best, i) => (Math.hypot(centroids[i][0] - x, centroids[i][1] - y) < Math.hypot(centroids[best][0] - x, centroids[best][1] - y) ? i : best));
  const all = P.map((_, i) => i);
  return [...parts].flatMap(([id, list]) => {
    const total = list.reduce((n, part) => n + part.length, 0), biggest = list.reduce((a, b) => (b.length > a.length ? b : a));
    return list.map((part): Label => {
      const xs = part.map((i) => centroids[i][0]), ys = part.map((i) => centroids[i][1]), main = part === biggest;
      let x = xs.reduce((a, b) => a + b, 0) / part.length, y = ys.reduce((a, b) => a + b, 0) / part.length;
      // País em arco ou em volta de outro: o centro cai fora dele, e o nome vai para a província mais próxima
      if (!part.includes(nearest(all, x, y))) [x, y] = centroids[nearest(part, x, y)];
      return { id, name: countries[id].name, x, y, size: main ? total : part.length, main, box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] };
    });
  });
}
