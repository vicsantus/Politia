// A IA nos caminhos em passos (regras 27 e 28, docs/specs/ia-completa.md): começar, perseguir o que falta para o próximo passo, recuar, e comprar
// habilidades. Usa os mesmos decretos, travas e preços do jogador. As chances são design.
import { SKILLS } from '../content/skills.ts';
import { SCISSORS } from '../economy/planned.ts';
import type { Rng } from '../rng.ts';
import type { Country, DecreeId, GameState, IdeologyId, LeverId } from '../types.ts';
import { available, isDemocracy } from '../unlock.ts';
import { blocOf } from './blocs.ts';
import { eager, noteDecision, opinion, REGRET } from './lessons.ts';
import { decree } from './policy.ts';
import { buySkill, canBuySkill, ruling } from './skills.ts';
import { inAnyWar, inWar } from './state.ts';
import { KIN, nextStep, readiness } from './ways.ts';

/** Chance por ano de começar: a família afim, e, só em crise, quem quer o Estado no comando sem ser socialista. */
const START: Partial<Record<IdeologyId, number>> = { leninism: 0.35, anarchism: 0.03, socialism: 0.011 }, STATISTS: IdeologyId[] = ['nationalism', 'populism', 'developmentalism'], P_STATIST = 0.002;
/** Chance por ano de quem herdou o caminho sem acreditar nele o largar. */
const QUIT: Partial<Record<IdeologyId, number>> = { liberalism: 0.4, neoliberalism: 0.5, conservatism: 0.3, fascism: 0.3, christianDemocracy: 0.15, socialDemocracy: 0.1, ecologism: 0.1, nationalism: 0.08, populism: 0.05, developmentalism: 0.06 };
/** Chance por ano de dar um passo pronto (os ministérios seguram a dos vales, como na URSS), e de um leninista em apuros saltar para a economia sem dinheiro, como a Rússia de 1918. */
const P_STEP = { centralPlanning: 0.35, labourVouchers: 0.08, abolishMoney: 0.08 } as Partial<Record<DecreeId, number>>, P_LEAP = 0.1;
/** Cota do campo de cada família. */
const QUOTA: Partial<Record<IdeologyId, number>> = { leninism: 50, nationalism: 40, developmentalism: 40, socialism: 20 };

/** Metas de orçamento que o caminho soma às da regra 23: as duas condições mais atrasadas do próximo passo. */
export function wayGoals(s: GameState, c: Country): Partial<Record<LeverId, number>> {
  const w = c.econ.way;
  if (!w) return {};
  const id = nextStep(c), out: Partial<Record<LeverId, number>> = {};
  if (w.phase <= 2 && w.exit !== 'self') out.farmQuota = w.scissors > SCISSORS - 0.7 ? 0 : (QUOTA[ruling(c)] ?? 0);
  if (c.era >= 4 && !w.exit) out.planNet = w.net < 0.85 ? 1.5 : 0.5;
  const late = id ? (readiness(s, c, id)?.missing ?? []) : [], lag = (x: (typeof late)[number]) => (x.below ? x.goal / x.value : x.value / x.goal);
  for (const x of late.filter((m) => m.lever).sort((a, b) => lag(a) - lag(b)).slice(0, 2)) Object.assign(out, x.lever);
  return out;
}

/** Janeiro: entra, avança, abre uma saída ou larga o caminho. */
export function wayYear(s: GameState, c: Country, r: Rng) {
  const now = ruling(c), kin = KIN.includes(now), w = c.econ.way, p = c.pol!;
  const act = (id: DecreeId) => { if (decree(s, c, id, true)) noteDecision(c, id); };
  if (!w) {
    if (!available(s, c, 'nationalize').ok || inAnyWar(c)) return;
    const sore = p.psi.v > 0.45 || c.demo.gini > 0.46 || !isDemocracy(c), base = START[now] ?? (STATISTS.includes(now) && sore ? P_STATIST : 0);
    if (base && r.next() < base * (kin && sore && now !== 'leninism' ? 2 : 1) * eager(c, 'nationalize')) act('nationalize');
    return;
  }
  if (!kin && r.next() < (QUIT[now] ?? 0.1) * (1 - 0.6 * opinion(c, 'centralPlanning'))) return act('marketReform');
  if (available(s, c, 'joinComecon').ok && (kin || c.id === s.world.comecon.lead) && r.next() < (s.world.comecon.lead < 0 ? 0.04 : 0.3)) {
    const mine = blocOf(s.world, c.id), theirs = blocOf(s.world, s.world.comecon.lead);
    if (mine === undefined || mine === 2 || mine === theirs || s.world.comecon.lead < 0) act('joinComecon');
  }
  if (!kin) return;
  if (w.exit === 'self') {
    if (w.overhang > 0.6 && (c.sfc.u > 0.12 || c.mon.pi > 0.15) && r.next() < 0.1) act(r.next() < 0.5 ? 'recentralize' : 'marketReform');
    return;
  }
  if (w.exit === 'dual') {
    if (now === 'leninism' && w.net >= 0.5 && w.market < 0.6 && r.next() < 0.06 * eager(c, 'recentralize')) act('recentralize');
    return;
  }
  const id = nextStep(c), ready = id && readiness(s, c, id);
  if (!w.councils && r.next() < (now === 'leninism' ? 0.02 : 0.1) + (ready && ready.missing.some((x) => x.decree === 'councils') && ready.missing.length <= 2 ? 0.15 : 0)) act('councils');
  if (id && ready && !ready.missing.length) {
    if (r.next() < P_STEP[id]! * eager(c, id)) act(id);
  } else if (now === 'leninism' && w.phase <= 2 && (inWar(c) || p.psi.v > 0.55) && opinion(c, 'leap') > REGRET && r.next() < P_LEAP) act('labourVouchers');
  else if (w.phase === 2 && w.short > w.short0 + 0.05 && r.next() < 0.03) act(now === 'leninism' ? 'dualTrack' : 'selfManagement');
}

/** O que cada efeito vale para quem está num caminho. */
const HELPS = new Set<string>(['cest', 'school', 'infra', 'tfp', '>centralPlanning']);
/** Janeiro: um nó por ano, primeiro o que ajuda o caminho e depois o mais barato. */
export function learnSkill(s: GameState, c: Country) {
  const now = ruling(c), onWay = !!c.econ.way;
  const open = SKILLS.filter((k) => k.ideology === now && canBuySkill(c, k.id).ok);
  if (!open.length) return;
  const help = (k: (typeof open)[number]) => +(onWay && k.effects.some((e) => HELPS.has(e)));
  buySkill(s, c, open.reduce((a, b) => (help(b) > help(a) || (help(b) === help(a) && b.tier < a.tier) ? b : a)).id);
}
