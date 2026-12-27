// Habilidades da família no poder (docs/specs/skills.md). Fora do poder ficam dormentes: continuam compradas, sem efeito.
import { ADAPT } from '../content/eras.ts';
import { COST, GOAL_BONUS, INCOME, LOYALTY, SCALE, SKILL, type SkillKey } from '../content/skills.ts';
import { logEvent } from '../events.ts';
import type { AdaptId, Country, DecreeId, GameState, GroupId, IdeologyId, IdeologyState } from '../types.ts';
import { isDemocracy, type Unlock } from '../unlock.ts';
import { inAnyWar, cens } from './state.ts';

/**
 * 2 metas por ano. Só leem o que a tela mostra exato: Ψ, lealdades e os números do censo (observed.ts) ficam de fora, porque os pontos de
 * janeiro entregariam o valor que o governo não conhece.
 */
export const GOALS: Record<IdeologyId, [label: string, done: (c: Country) => boolean][]> = {
  liberalism: [
    ['Liberdades ≥ 0,50 e censura até 30%', (c) => c.axes.lib >= 0.5 && cens(c) <= 0.3],
    ['Guildas e privilégio até 0,30', (c) => c.gguild <= 0.3 && c.privest <= 0.3],
  ],
  conservatism: [
    ['Coroa hereditária ou tutela clerical ≥ 0,40', (c) => c.axes.her > 0.5 || c.axes.cler >= 0.4],
    ['Dívida até 40% do PIB', (c) => c.debtPct <= 40],
  ],
  nationalism: [
    ['Escolas ≥ 0,2% do PIB', (c) => c.policy.rates.schools >= 0.2],
    ['Exército ≥ 3% do PIB ou guerra', (c) => c.policy.rates.army >= 3 || inAnyWar(c)],
  ],
  socialism: [
    ['Indústria ≥ 15% do trabalho', (c) => c.econ.theta >= 0.15],
    ['IR ≥ 5%', (c) => c.policy.rates.income >= 5],
  ],
  anarchism: [
    ['Exército até 1,5% do PIB e censura até 20%', (c) => c.policy.rates.army <= 1.5 && cens(c) <= 0.2],
    ['Autonomia regional ou privilégio até 0,20', (c) => c.soc.autonomy || c.privest <= 0.2],
  ],
  socialDemocracy: [
    ['Democracia e IR ≥ 5%', (c) => isDemocracy(c) && c.policy.rates.income >= 5],
    ['Escolas ≥ 0,3% do PIB', (c) => c.policy.rates.schools >= 0.3],
  ],
  christianDemocracy: [
    ['Democracia', (c) => isDemocracy(c)],
    ['Autonomia regional ou escolas ≥ 0,2% do PIB', (c) => c.soc.autonomy || c.policy.rates.schools >= 0.2],
  ],
  leninism: [
    ['Estado de Partido Único', (c) => c.regime === 'Estado de Partido Único'],
    ['Indústria ≥ 20% do trabalho', (c) => c.econ.theta >= 0.2],
  ],
  fascism: [
    ['Exército ≥ 5% do PIB', (c) => c.policy.rates.army >= 5],
    ['Censura ≥ 60%', (c) => cens(c) >= 0.6],
  ],
  developmentalism: [
    ['Indústria nascente ou indústria ≥ 15% do trabalho', (c) => c.econ.infant || c.econ.theta >= 0.15],
    ['Canais e estradas ≥ 1% do PIB', (c) => c.policy.rates.canals >= 1],
  ],
  neoliberalism: [
    ['Dívida até 50% do PIB', (c) => c.debtPct <= 50],
    ['Alfândega até 15%', (c) => c.policy.rates.customs <= 15],
  ],
  ecologism: [
    ['Democracia', (c) => isDemocracy(c)],
    ['Escolas ≥ 0,4% do PIB', (c) => c.policy.rates.schools >= 0.4],
  ],
  populism: [
    ['Participação ≥ 0,30 e personalismo ≥ 0,50', (c) => c.axes.pol >= 0.3 && c.axes.pers >= 0.5],
    ['Subsídio do pão ligado', (c) => c.policy.subsidy],
  ],
};

export type SkillMods = Record<SkillKey, number> & { loy: Partial<Record<GroupId, number>>; fast: DecreeId[] };
const none = (): SkillMods => ({ ...(Object.fromEntries(Object.keys(SCALE).map((k) => [k, 0])) as Record<SkillKey, number>), loy: {}, fast: [] });
const EMPTY = none();

/** Família no poder. No gerador ainda não há governo nem líder. */
export const ruling = (c: Country): IdeologyId => c.pol?.leader?.ideology ?? 'conservatism';

/** Efeitos das adaptações das eras. A soma fica guardada por objeto: `econ.adapt` é trocado inteiro quando uma lei muda (policy.ts). */
const adapted = new WeakMap<Country['econ']['adapt'], SkillMods>();
function adaptMods(c: Country): SkillMods {
  const adapt = c.econ?.adapt; // o gerador ainda não tem economia
  if (!adapt) return EMPTY;
  let out = adapted.get(adapt);
  if (!out) {
    const ids = Object.keys(adapt) as AdaptId[];
    out = ids.length ? none() : EMPTY;
    for (const id of ids) for (const [k, v] of Object.entries(ADAPT[id].mods) as [SkillKey, number][]) out[k] += v;
    adapted.set(adapt, out);
  }
  return out;
}

/** A última soma de cada país, e do que ela depende. Os nós entram com `push`, por isso o tamanho da lista também conta. */
const summed = new WeakMap<IdeologyState, { owned: string[]; n: number; now: IdeologyId; adapt: Country['econ']['adapt'] | undefined; out: SkillMods }>();
/** Soma das habilidades da família no poder e das adaptações em vigor. É lida dezenas de vezes por tick: só refaz a conta quando algo muda. */
export function skillMods(c: Country): SkillMods {
  const ideo = c.pol?.ideo;
  if (!ideo?.owned.length) return adaptMods(c);
  const { owned } = ideo, now = ruling(c), adapt = c.econ?.adapt, was = summed.get(ideo);
  if (was && was.owned === owned && was.n === owned.length && was.now === now && was.adapt === adapt) return was.out;
  const out = sumMods(adaptMods(c), owned, now);
  summed.set(ideo, { owned, n: owned.length, now, adapt, out });
  return out;
}
function sumMods(base: SkillMods, owned: string[], now: IdeologyId): SkillMods {
  const mine = owned.map((id) => SKILL.get(id)!).filter((k) => k.ideology === now);
  if (!mine.length) return base;
  const out: SkillMods = { ...base, loy: { ...base.loy }, fast: [...base.fast] };
  for (const { tier, effects } of mine)
    for (const e of effects) {
      const g = e.slice(1) as GroupId;
      if (e[0] === '>') out.fast.push(e.slice(1) as DecreeId);
      else if (e[0] === '+') out.loy[g] = (out.loy[g] ?? 0) + LOYALTY[tier];
      else if (e[0] === '-') out.loy[g] = (out.loy[g] ?? 0) - LOYALTY[tier];
      else out[e as SkillKey] += SCALE[e as SkillKey][tier];
    }
  return out;
}

/** Pontos que a família no poder ganha em janeiro. */
export const skillIncome = (c: Country) => GOALS[ruling(c)].reduce((t, [, done]) => t + (done(c) ? GOAL_BONUS : 0), INCOME);
export function yearSkills(c: Country) {
  const { pts } = c.pol!.ideo, now = ruling(c);
  pts[now] = (pts[now] ?? 0) + skillIncome(c);
}

export function canBuySkill(c: Country, id: string): Unlock {
  const k = SKILL.get(id), falta: string[] = [];
  if (!k || !c.pol) return { ok: false, falta };
  const { owned, pts } = c.pol.ideo, left = COST[k.tier] - (pts[k.ideology] ?? 0);
  if (owned.includes(id)) falta.push('ainda não adquirida');
  if (k.ideology !== ruling(c)) falta.push('família no poder');
  if (k.req && !owned.includes(k.req)) falta.push(SKILL.get(k.req)!.label);
  if (left > 0) falta.push(`mais ${left.toFixed(2).replace('.', ',')} pontos`);
  return { ok: falta.length === 0, falta };
}

export function buySkill(s: GameState, c: Country, id: string): boolean {
  if (!canBuySkill(c, id).ok) return false;
  const { ideology, tier } = SKILL.get(id)!, I = c.pol!.ideo;
  I.pts[ideology]! -= COST[tier];
  I.owned.push(id);
  logEvent(s, { t: s.tickIndex, c: c.id, kind: 'skill', skill: id, ideology }, c.id === s.playerId);
  return true;
}
