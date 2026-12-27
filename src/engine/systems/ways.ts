// Caminhos em passos: o que falta para o próximo decreto. A mesma tabela serve à trava, à tela e à IA. Aqui, a transição socialista (doc 8);
// condições e design: docs/pesquisa/equacoes/transicao-8a.md.
import { dls, eroi, floors, saturation, SCISSORS } from '../economy/planned.ts';
import type { Country, DecreeId, IdeologyId, LeverId, SocialistWay, WayPhase } from '../types.ts';
import type { Ctx } from '../unlock.ts';

/** Famílias para quem o caminho é natural. As outras também podem, contra a vontade do governo (`agencyOf`, policy.ts). */
export const KIN: IdeologyId[] = ['socialism', 'leninism', 'anarchism'];
/** Decretos que avançam no caminho, e a fase a que cada um leva. */
export const STEP: Partial<Record<DecreeId, WayPhase>> = { nationalize: 1, centralPlanning: 2, labourVouchers: 3, abolishMoney: 4 };

export type ConditionKey = 'heights' | 'scissors' | 'techs' | 'dls' | 'eroi' | 'net' | 'nomen' | 'saturation' | 'era' | 'councils';
export interface Condition {
  key: ConditionKey;
  value: number;
  goal: number;
  below?: true; // cumpre quem fica abaixo da meta
  ok: boolean;
  lever?: Partial<Record<LeverId, number>>; // até onde a IA leva cada alavanca para chegar lá
  decree?: DecreeId;
}
const at = (key: ConditionKey, value: number, goal: number, help: Pick<Condition, 'lever' | 'decree'> = {}): Condition => ({ key, value, goal, ok: value >= goal, ...help });
const under = (key: ConditionKey, value: number, goal: number, help: Pick<Condition, 'lever' | 'decree'> = {}): Condition => ({ key, value, goal, below: true, ok: value < goal, ...help });

/** O que cada piso descoberto pede do orçamento. */
const FLOOR_LEVER: Record<keyof ReturnType<typeof floors>, Partial<Record<LeverId, number>>> = { income: { schools: 6 }, health: { health: 9 }, school: { schools: 6.5 }, home: { canals: 3 }, supply: { planNet: 2 } };
const worst = (c: Country) => (Object.entries(floors(c)) as [keyof typeof FLOOR_LEVER, number][]).reduce((a, b) => (b[1] < a[1] ? b : a))[0];

/** Condições de chegar a cada fase, vindo da anterior. */
function conditions(s: Ctx, c: Country, w: SocialistWay, phase: WayPhase): Condition[] {
  switch (phase) {
    case 1:
      return [];
    case 2:
      return [at('heights', w.heights, 0.75, { lever: { admin: 9 } }), under('scissors', w.scissors, SCISSORS, { lever: { farmQuota: 0 } }), at('techs', w.techs, 0.6, { lever: { schools: 5 } })];
    case 3:
      return [at('dls', dls(c), 1, { lever: FLOOR_LEVER[worst(c)] }), at('eroi', eroi(s.world, c), 7, { lever: { energy: 2 } }), at('net', w.net, 0.7, { lever: { planNet: 2 } }), under('nomen', w.nomen, 0.4, { decree: 'councils' })];
    case 4:
      return [at('saturation', saturation(c), 1, { lever: { planNet: 2, schools: 6.5 } }), at('era', c.era, 6, { lever: { schools: 6.5 } }), at('councils', +w.councils, 1, { decree: 'councils' })];
  }
}

export interface Readiness {
  phase: WayPhase;
  list: Condition[];
  missing: Condition[];
  cut: number; // parte da indústria que se perde ao promulgar hoje, 0–0,6
}
/** Quanto falta para um passo. Quem pula fases responde pelas condições de todas elas. */
export function readiness(s: Ctx, c: Country, id: DecreeId): Readiness | null {
  const phase = STEP[id], w = c.econ.way;
  if (!phase || (phase > 1 && !w)) return null;
  const list = w ? ([2, 3, 4] as WayPhase[]).filter((k) => k > w.phase && k <= phase).flatMap((k) => conditions(s, c, w, k)) : [], missing = list.filter((x) => !x.ok);
  return { phase, list, missing, cut: missing.length ? Math.min(0.6, 0.1 + (0.5 * missing.length) / list.length) : 0 };
}
/** O decreto que leva à fase seguinte. */
export function nextStep(c: Country): DecreeId | null {
  const w = c.econ.way;
  if (!w) return 'nationalize';
  if (w.exit) return 'recentralize';
  return w.phase === 4 ? null : (['centralPlanning', 'labourVouchers', 'abolishMoney'] as const)[w.phase - 1];
}
