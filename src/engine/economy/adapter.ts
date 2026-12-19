// EconomicAdapter (PLANO5 §2, princípio 4): política, sociedade e crises leem só estes sinais 0–100,
// nunca as variáveis internas de organic.ts, sfc.ts ou, depois, de planned.ts.
import { spending, treasury } from '../systems/state.ts';
import { potentialGdp } from './organic.ts';
import { pressure } from './sfc.ts';
import type { Country } from '../types.ts';

export interface MacroSignals {
  income: number; // PIB/cap em escala log: 500 → 0, 50.000 → 100
  wage: number; // WR_bb: 0,5 → 0, 4,0 → 100
  harvest: number; // safra: 0,6 → 0, 1,2 → 100
  fiscalStress: number; // serviço da dívida / receita do Tesouro
  deficit: number; // déficit: 0 → 0, 10% do PIB → 100
  debt: number; // dívida/PIB: 0 → 0, 200% → 100
  credibility: number; // Φ_cred
  agr: number; // parcela agrária do PIB, %
  merc: number; // parcela mercantil do PIB, %
  man: number; // parcela manufatureira (proto-indústria e ofícios) do PIB, %
  ind: number; // parcela industrial (fábricas) do PIB, %
  company: number; // monopólio de companhias privilegiadas, 0–100
  protection: number; // índice mercantilista (Atos de Navegação), 0–100
  unemployment: number; // desemprego aberto na cidade, %
  pressure: number; // pressão cambial EMP, 0–100
  panic: number; // estresse bancário, 0–100
}

const clip = (v: number) => Math.min(100, Math.max(0, v));
const lin = (v: number, lo: number, hi: number) => clip((100 * (v - lo)) / (hi - lo));

export function signals(c: Country): MacroSignals {
  const rev = treasury(c);
  const e = c.econ, y = potentialGdp(c);
  return {
    income: lin(Math.log(c.gdpPerCap), Math.log(500), Math.log(50000)),
    wage: lin(c.wageRatio, 0.5, 4),
    harvest: lin(c.econ.harvest, 0.6, 1.2),
    fiscalStress: rev > 0 ? clip((100 * c.fiscal.spending.debt) / rev) : c.fiscal.spending.debt > 0 ? 100 : 0,
    deficit: lin(spending(c) - rev, 0, 10),
    debt: lin(c.debtPct, 0, 200),
    credibility: clip(100 * c.phiCred),
    agr: (100 * e.yAgr) / y,
    merc: (100 * e.yMerc) / y,
    man: (100 * e.yMan) / y,
    ind: (100 * e.yInd) / y,
    company: clip(100 * e.comp),
    protection: clip(100 * e.merc),
    unemployment: 100 * c.sfc.u,
    pressure: 100 * pressure(c),
    panic: clip(100 * c.sfc.stress),
  };
}
