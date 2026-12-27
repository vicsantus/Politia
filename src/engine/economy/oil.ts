// Petróleo (doc 4, recursos): jazidas com sorteio próprio, demanda e quem compra ou vende. O ano do petróleo e os choques estão em systems/energy.ts. Equações e design: docs/pesquisa/equacoes/moderna-6d.md.
import { mulberry32 } from '../rng.ts';
import type { Country, Global, Province, World } from '../types.ts';

const clip = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));

/** Jazidas do mundo e o alcance de cada uma, em larguras médias de província (design). */
const FIELDS = 5, REACH = 0.9;
/** Petróleo de cada província, 0–1. Sorteio próprio: o mapa e os países de 1771 não mudam. */
export function placeOil(provinces: Province[], centroids: [number, number][], seed: number) {
  const r = mulberry32((seed ^ 0x6f696c) >>> 0), land = provinces.flatMap((p, i) => (p.land ? [i] : []));
  const xs = land.map((i) => centroids[i][0]), ys = land.map((i) => centroids[i][1]);
  const span = Math.sqrt(((Math.max(...xs) - Math.min(...xs)) * (Math.max(...ys) - Math.min(...ys))) / land.length);
  const fields = Array.from({ length: FIELDS }, () => ({ at: centroids[land[Math.floor(r.next() * land.length)]], size: 0.25 + 0.75 * r.next() ** 2 })); // desiguais: uma ou duas bacias mandam no mercado
  provinces.forEach((p, i) => {
    const v = p.land ? Math.max(...fields.map((f) => f.size * Math.exp(-(((centroids[i][0] - f.at[0]) ** 2 + (centroids[i][1] - f.at[1]) ** 2) / (REACH * span) ** 2)))) : 0;
    p.oil = v < 0.15 ? 0 : +v.toFixed(3);
  });
}

/** Quanto o mundo queima: da linha de montagem à transição energética. */
export const demand = (g: Global) => clip((g.front - 3.8) / 0.9) * (1 - 0.6 * clip(g.front - 6));
/** Fatia da oferta mundial de um país. */
export const oilShare = (w: World, c: Country) => { const all = w.provinces.reduce((t, p) => t + p.oil, 0); return all ? w.provinces.reduce((t, p) => t + (p.owner === c.id ? p.oil : 0), 0) / all : 0; };
/** Quem compra de fora: moderno, e com renda própria pequena. 0–1. */
export const thirst = (c: Country) => clip((c.era - 2.5) / 1.5) * clip(1 - c.econ.rent / 3) * (1 - c.econ.thrift) * (c.econ.way?.comecon ? 0.5 : 1); // o COMECON vende energia barata aos seus

/** Preço até o qual não há choque em curso, e a fatia da oferta que dá poder de cartel. */
export const CALM = 1.3, CARTEL = 0.15;
/** Embargo do jogador, ou de um produtor grande: só com preço calmo. */
export const canEmbargo = (w: World, c: Country) => oilShare(w, c) >= CARTEL && demand(w.global) > 0.5 && w.global.oil <= CALM;
