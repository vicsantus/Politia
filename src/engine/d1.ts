// Validação D1 (doc 9 Tabela D1.1, regra image304). Definições operacionais em docs/fase2/plano3.md.
import { gdp } from './economy/organic.ts';
import { treasury } from './systems/state.ts';
import { isDemocracy, sovereign } from './unlock.ts';
import type { World } from './types.ts';

export type Indicator = 'gdp' | 'spread' | 'urban' | 'literacy' | 'tfr' | 'e0' | 'democracy' | 'colonial' | 'centralBank' | 'tax';
type Band = [number, number];

/** Faixas de controle [colchetes] da D1.1. Percentuais em %. */
export const D1_BANDS: Record<number, Record<Indicator, Band>> = {
  1771: { gdp: [1050, 1500], spread: [2.0, 4.5], urban: [7, 13], literacy: [7, 15], tfr: [4.8, 6.2], e0: [25, 34], democracy: [0, 5], colonial: [22, 40], centralBank: [5, 15], tax: [6, 15] },
  1800: { gdp: [1100, 1650], spread: [2.2, 5.0], urban: [8, 14], literacy: [8, 17], tfr: [4.7, 6.1], e0: [26, 35], democracy: [0, 10], colonial: [25, 45], centralBank: [5, 18], tax: [7, 16] },
  1820: { gdp: [1100, 1750], spread: [2.5, 5.5], urban: [8, 16], literacy: [9, 20], tfr: [4.6, 6.0], e0: [27, 36], democracy: [2, 14], colonial: [20, 45], centralBank: [8, 22], tax: [8, 16] },
  1850: { gdp: [1250, 2100], spread: [3, 7], urban: [9, 19], literacy: [11, 24], tfr: [4.5, 5.9], e0: [28, 38], democracy: [5, 22], colonial: [28, 58], centralBank: [10, 30], tax: [8, 17] },
  1870: { gdp: [1350, 2400], spread: [3.8, 8.5], urban: [11, 22], literacy: [13, 28], tfr: [4.4, 5.8], e0: [29, 40], democracy: [8, 30], colonial: [35, 72], centralBank: [15, 40], tax: [9, 19] },
  1900: { gdp: [1800, 3500], spread: [5, 12], urban: [13, 25], literacy: [16, 34], tfr: [4.2, 5.7], e0: [30, 42], democracy: [15, 42], colonial: [45, 88], centralBank: [20, 48], tax: [10, 21] },
  1913: { gdp: [2150, 4200], spread: [6, 14], urban: [15, 29], literacy: [20, 42], tfr: [4, 5.6], e0: [31, 45], democracy: [22, 52], colonial: [45, 90], centralBank: [25, 55], tax: [12, 26] },
  1938: { gdp: [2500, 5000], spread: [7.5, 18], urban: [18, 34], literacy: [28, 54], tfr: [3.8, 5.5], e0: [35, 50], democracy: [15, 42], colonial: [35, 80], centralBank: [35, 70], tax: [15, 30] },
  1950: { gdp: [3000, 5800], spread: [9, 24], urban: [22, 38], literacy: [40, 65], tfr: [3.8, 5.6], e0: [40, 55], democracy: [22, 50], colonial: [18, 55], centralBank: [50, 85], tax: [18, 33] },
  1973: { gdp: [5500, 11000], spread: [8, 22], urban: [30, 48], literacy: [50, 76], tfr: [3.4, 5.2], e0: [50, 65], democracy: [22, 48], colonial: [0, 18], centralBank: [68, 95], tax: [23, 39] },
  1990: { gdp: [7500, 14500], spread: [8, 22], urban: [36, 55], literacy: [62, 86], tfr: [2.5, 4.2], e0: [57, 70], democracy: [35, 68], colonial: [0, 8], centralBank: [78, 98], tax: [25, 42] },
  2000: { gdp: [8500, 16000], spread: [7, 21], urban: [40, 60], literacy: [70, 90], tfr: [2.1, 3.5], e0: [61, 73], democracy: [42, 75], colonial: [0, 5], centralBank: [85, 100], tax: [26, 43] },
  2025: { gdp: [15000, 28000], spread: [6, 20], urban: [48, 68], literacy: [78, 95], tfr: [1.7, 2.9], e0: [67, 79], democracy: [35, 68], colonial: [0, 4], centralBank: [88, 100], tax: [27, 44] },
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
  const C = w.countries.filter((c) => c.alive);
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
    democracy: (100 * sov.filter(isDemocracy).length) / sov.length,
    colonial: (100 * land.filter((p) => w.countries[p.owner].metropole >= 0).length) / land.length,
    centralBank: (100 * sov.filter((c) => c.centralBank).length) / sov.length,
    tax: adv.reduce((s, c) => s + treasury(c) - c.fiscal.colonialRev - c.fiscal.oilRev, 0) / adv.length, // o que o próprio povo paga
  };
}

/** Indicadores fora da faixa no marco. */
export function outOfBand(w: World, year: number): Indicator[] {
  const v = indicators(w), b = D1_BANDS[year];
  return (Object.keys(b) as Indicator[]).filter((k) => v[k] < b[k][0] || v[k] > b[k][1]);
}

/** Uma rodada passa no marco com no máximo 2 fora entre os 10 (image304). */
export const passes = (out: Indicator[]) => out.length <= 2;
