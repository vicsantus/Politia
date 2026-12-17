// Validação D1 (doc 9 Tabela D1.1, regra image304). Definições operacionais em docs/fase2/plano3.md.
import { gdp } from './economy/organic.ts';
import { treasury } from './systems/state.ts';
import { sovereign } from './unlock.ts';
import type { World } from './types.ts';

export type Indicator = 'gdp' | 'spread' | 'urban' | 'literacy' | 'tfr' | 'e0' | 'democracy' | 'colonial' | 'centralBank' | 'tax';
type Band = [number, number];

/** Faixas de controle [colchetes] da D1.1 nos marcos da Fase 2. Percentuais em %. */
export const D1_BANDS: Record<number, Record<Indicator, Band>> = {
  1771: { gdp: [1050, 1500], spread: [2.0, 4.5], urban: [7, 13], literacy: [7, 15], tfr: [4.8, 6.2], e0: [25, 34], democracy: [0, 5], colonial: [22, 40], centralBank: [5, 15], tax: [6, 15] },
  1800: { gdp: [1100, 1650], spread: [2.2, 5.0], urban: [8, 14], literacy: [8, 17], tfr: [4.7, 6.1], e0: [26, 35], democracy: [0, 10], colonial: [25, 45], centralBank: [5, 18], tax: [7, 16] },
  1820: { gdp: [1100, 1750], spread: [2.5, 5.5], urban: [8, 16], literacy: [9, 20], tfr: [4.6, 6.0], e0: [27, 36], democracy: [2, 14], colonial: [20, 45], centralBank: [8, 22], tax: [8, 16] },
};

/**
 * Spread = PIB/cap dos 10% mais ricos da população ÷ o dos 10% mais pobres. A âncora de Maddison (2,9:1 em 1820) compara
 * Europa Ocidental (~13% da população) com a África (~7%); fatias de 20% dariam ~2,2 no mundo real.
 */
const SPREAD_SLICE = 0.1;

/** Média do PIB/cap da fatia `frac` mais rica (ou mais pobre) da população mundial. */
function sliceMean(rows: { pop: number; y: number }[], frac: number): number {
  const total = rows.reduce((s, r) => s + r.pop, 0);
  let need = frac * total, sum = 0;
  for (const r of rows) {
    const take = Math.min(r.pop, need);
    sum += take * r.y;
    need -= take;
    if (need <= 0) break;
  }
  return sum / (frac * total);
}

export function indicators(w: World): Record<Indicator, number> {
  const C = w.countries;
  const pop = C.reduce((s, c) => s + c.pop, 0);
  const wavg = (f: (c: (typeof C)[number]) => number) => C.reduce((s, c) => s + c.pop * f(c), 0) / pop;
  const byY = C.map((c) => ({ pop: c.pop, y: c.gdpPerCap })).sort((a, b) => a.y - b.y);
  const sov = C.filter(sovereign);
  const land = w.provinces.filter((p) => p.land);
  const adv = [...sov].sort((a, b) => b.gdpPerCap - a.gdpPerCap).slice(0, Math.ceil(sov.length / 4));
  return {
    gdp: C.reduce((s, c) => s + gdp(c), 0) / pop,
    spread: sliceMean([...byY].reverse(), SPREAD_SLICE) / sliceMean(byY, SPREAD_SLICE),
    urban: 100 * wavg((c) => c.demo.urban),
    literacy: 100 * wavg((c) => c.demo.literacy),
    tfr: wavg((c) => c.demo.tfr),
    e0: wavg((c) => c.demo.e0),
    democracy: (100 * sov.filter((c) => c.axes.pol >= 0.5 && c.axes.lib >= 0.4).length) / sov.length,
    colonial: (100 * land.filter((p) => C[p.owner].archetype === 'colonia').length) / land.length,
    centralBank: (100 * sov.filter((c) => c.centralBank).length) / sov.length,
    tax: adv.reduce((s, c) => s + treasury(c), 0) / adv.length,
  };
}

/** Indicadores fora da faixa no marco. Uma rodada passa no marco com no máximo 2 fora (image304). */
export function outOfBand(w: World, year: number): Indicator[] {
  const v = indicators(w), b = D1_BANDS[year];
  return (Object.keys(b) as Indicator[]).filter((k) => v[k] < b[k][0] || v[k] > b[k][1]);
}
