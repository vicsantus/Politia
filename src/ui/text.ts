import type { Archetype, ColonyType, Currency } from '../engine/types.ts';

export const ARCH: Record<Archetype, string> = {
  maritimo: 'Império Marítimo',
  continental: 'Império Continental',
  agrario: 'Reino Agrário',
  cidade: 'Cidade-Estado Comercial',
  colonia: 'Colônia',
  fronteira: 'Fronteira sem Estado',
};
export const COLONY: Record<ColonyType, string> = {
  povoamento: 'Povoamento',
  plantation: 'Plantation',
  extrativa: 'Extrativa',
  entreposto: 'Entreposto',
};
export const CURRENCY: Record<Currency, string> = {
  MET: 'Metálica (MET)',
  BIM: 'Bimetálica (BIM)',
  METROPOLE: 'Moeda da metrópole',
  ESCAMBO: 'Escambo',
};
const MONTHS = ['jan.', 'fev.', 'mar.', 'abr.', 'mai.', 'jun.', 'jul.', 'ago.', 'set.', 'out.', 'nov.', 'dez.'];
export const fmtDate = (year: number, month: number) => `${MONTHS[month - 1]} ${year}`;
export const fmt = (v: number, digits = 0) => v.toLocaleString('pt-BR', { maximumFractionDigits: digits, minimumFractionDigits: digits });
