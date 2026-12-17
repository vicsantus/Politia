// PolicyUnlockGraph da Era 0 (doc 9 A1 + Anexo 1). Limiares cortados nas imagens do doc são design:
// docs/pesquisa/equacoes/fiscal-a1.md.
import type { Country, DecreeId, GameState, GroupId, LeverId } from './types.ts';

export interface Unlock { ok: boolean; falta: string[] }
/** O que as regras leem do estado (o gerador passa só ano e mundo). */
export type Ctx = Pick<GameState, 'year' | 'world'>;

const need = (falta: string[], cond: boolean, msg: string) => {
  if (!cond) falta.push(msg);
};

/** Pré-requisitos institucionais de uma alavanca ou decreto. Só lê o estado, então muda sozinho com ele. */
export function available(s: Ctx, c: Country, id: LeverId | DecreeId): Unlock {
  const f: string[] = [];
  const cest = () => need(f, c.cest > 0.15, 'capacidade estatal > 0,15');
  switch (id) {
    case 'land':
    case 'customs':
    case 'cadastre':
      cest();
      break;
    case 'tithe':
      need(f, c.axes.cler >= 0.25, 'tutela clerical ≥ 0,25');
      break;
    case 'excise':
      cest();
      need(f, c.demo.urban >= 0.1, 'urbanização ≥ 10%');
      need(f, c.fiscal.lAdm >= 0.35, 'legibilidade administrativa ≥ 0,35');
      break;
    case 'army':
      break;
    case 'consolidateDebt':
      need(f, !c.fiscal.consolidated, 'dívida ainda não consolidada');
      need(f, c.econ.bFin > 0.3, 'profundidade bancária > 0,30');
      cest();
      need(f, c.fiscal.lastDefault < 0 || s.year - c.fiscal.lastDefault >= 10, '10 anos sem calote');
      break;
    case 'centralBank':
      need(f, !c.centralBank, 'ainda sem banco central');
      need(f, c.econ.bFin > 0.4, 'profundidade bancária > 0,40');
      cest();
      need(f, c.fiscal.consolidated, 'dívida consolidada');
      break;
    case 'abolishGuilds':
      need(f, c.gguild > 0, 'guildas existentes');
      break;
    case 'protectGuilds':
      need(f, c.gguild < 1, 'guildas abaixo do monopólio pleno');
      break;
    case 'navigationActs':
      need(f, s.world.provinces[c.capital].coastal, 'capital no litoral');
      need(f, c.econ.merc < 1, 'índice mercantilista abaixo de 1');
      break;
    case 'taxPrivileged':
      need(f, c.privest > 0, 'privilégio estamental existente');
      break;
    case 'breadSubsidy':
      break;
  }
  return { ok: f.length === 0, falta: f };
}

/** Colônias e fronteiras cobram tributos, mas não decidem na Fase 2. */
export const sovereign = (c: Country) => c.archetype !== 'colonia' && c.archetype !== 'fronteira';

/** Grupo abaixo do limiar de radicalização (doc 2): usa a sua "arma de crise". */
export const SABOTAGE = 0.3;
export const sabot = (c: Country, g: GroupId) => !!c.pol && c.pol.groups[g].loy < SABOTAGE;

/** Teto de alíquota: imposto sobre a terra acima de 5% sem arrendamento exige cadastro > 0,40 (A1). */
export const rateCap = (c: Country, id: LeverId, max: number) => (id === 'land' && c.kcad <= 0.4 ? Math.min(5, max) : max);
