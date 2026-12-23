// As 12 adaptações das Eras 3 a 6 (doc 5 §3): três respostas por era à bolha da tecnologia nova. Números de design: docs/pesquisa/equacoes/eras-6a.md.
// São decretos comuns: a carta da virada promulga uma na hora, e as outras ficam abertas depois. Os efeitos somam aos das habilidades (skills.ts).
import type { AdaptId, CrisisId, GroupId } from '../types.ts';
import type { SkillKey } from './skills.ts';

export type AdaptEra = 3 | 4 | 5 | 6;
export interface Adapt {
  era: AdaptEra;
  label: string;
  pace: number; // × ritmo com que a tecnologia da era se espalha
  gain: number; // × o que ainda falta ganhar de produtividade na era
  mods: Partial<Record<SkillKey, number>>;
  shock: Partial<Record<GroupId, number>>; // ao promulgar; revogar inverte
  debt?: number; // p.p. do PIB
  rival?: AdaptId; // a lei oposta: promulgar uma revoga a outra
  lib?: number; // muda as liberdades na promulgação
}

export const ADAPT: Record<AdaptId, Adapt> = {
  progressiveReform: { era: 3, label: 'Reforma progressista', pace: 1, gain: 1, mods: { iq: 0.05, gini: -0.02, mass: -0.1 }, shock: { GC: -0.15, SIN: 0.1, IE: 0.1 }, rival: 'cartels' },
  cartels: { era: 3, label: 'Cartéis e trustes', pace: 1.15, gain: 1, mods: { tfp: 0.0005, gini: 0.02, mass: 0.05, iq: -0.03 }, shock: { GC: 0.15, SIN: -0.1, IE: -0.05 }, rival: 'progressiveReform' },
  publicPower: { era: 3, label: 'Eletrificação pública', pace: 1.05, gain: 1.12, mods: {}, shock: { BUR: 0.1, GC: -0.05 }, debt: 3 },
  fordistPact: { era: 4, label: 'Pacto fordista e bem-estar', pace: 1, gain: 1.08, mods: { mass: -0.12, gini: -0.03, fin: -0.03 }, shock: { GC: -0.15, SIN: 0.2 }, rival: 'orthodoxy' },
  orthodoxy: { era: 4, label: 'Ortodoxia fiscal e monetária', pace: 1, gain: 0.95, mods: { rSov: -0.006, trade: 0.05, mass: 0.08 }, shock: { GC: 0.15, SIN: -0.2 }, rival: 'fordistPact' },
  corporatism: { era: 4, label: 'Economia corporativa', pace: 1.15, gain: 1, mods: { mass: -0.05, coup: -0.1 }, shock: { FA: 0.1, GC: 0.1, SIN: -0.15, IE: -0.15 }, lib: -0.1 },
  deregulation: { era: 5, label: 'Desregulação financeira', pace: 1.1, gain: 1, mods: { fin: 0.08, gini: 0.03, mass: 0.05 }, shock: { GC: 0.2, SIN: -0.15 }, rival: 'techAntitrust' },
  techAntitrust: { era: 5, label: 'Antitruste digital e requalificação', pace: 1, gain: 1.05, mods: { gini: -0.02, school: 0.1, mass: -0.06 }, shock: { GC: -0.1, SIN: 0.1, IE: 0.05 }, rival: 'deregulation' },
  digitalState: { era: 5, label: 'Campeões digitais do Estado', pace: 1.1, gain: 1, mods: { cest: 0.04, trade: -0.05, iq: -0.02 }, shock: { BUR: 0.1, GC: -0.05, IE: -0.05 }, debt: 2 },
  openAi: { era: 6, label: 'Inteligência artificial sem freios', pace: 1.2, gain: 1, mods: { gini: 0.03, mass: 0.08 }, shock: { GC: 0.15, IE: -0.15 } },
  justTransition: { era: 6, label: 'Transição justa', pace: 1, gain: 1.1, mods: { trust: 0.03, gini: -0.01, mass: -0.06 }, shock: { SIN: 0.1, IE: 0.1, GC: -0.1 }, debt: 3, rival: 'fossilShield' },
  fossilShield: { era: 6, label: 'Proteção aos combustíveis fósseis', pace: 0.9, gain: 0.95, mods: { mass: -0.06, rSov: -0.002 }, shock: { EA: 0.1, GC: 0.1, IE: -0.15 }, rival: 'justTransition' },
};
export const ADAPTS = Object.keys(ADAPT) as AdaptId[];
export const isAdapt = (id: string): id is AdaptId => id in ADAPT;
/** Anos entre duas mudanças nas adaptações da mesma era. */
export const ADAPT_YEARS = 5;

/** A carta da virada de cada era. As opções são as adaptações dela, nesta ordem. */
export const TURN: Record<AdaptEra, CrisisId> = { 3: 'turnSteel', 4: 'turnOil', 5: 'turnInfo', 6: 'turnGreen' };
export const adaptsOf = (era: number) => ADAPTS.filter((id) => ADAPT[id].era === era);
