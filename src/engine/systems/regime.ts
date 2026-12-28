// Regimes que emergem dos 9 eixos (doc 2, B3), revolução tipo 1789, janela bonapartista e onda de 1848. Design:
// docs/pesquisa/equacoes/regime-b3.md.
import { signals } from '../economy/adapter.ts';
import { gdp } from '../economy/organic.ts';
import { logEvent } from '../events.ts';
import { mulberry32, range, type Rng } from '../rng.ts';
import type { Country, CrisisId, GameState, GroupId, IdeologyState, World } from '../types.ts';
import { isDemocracy, sovereign, type Ctx } from '../unlock.ts';
import { onMetropoleShock } from './colonies.ts';
import { openCrisis } from './crises.ts';
import { RULE } from './elections.ts';
import { COALITION, FA_CRIT, GROUPS, target, weigh } from './groups.ts';
import { initIdeology, pulseRevolution, type Rise } from './ideology.ts';
import { newLeader } from './leaders.ts';
import { updatePsi } from './psi.ts';
import { ruling } from './skills.ts';
import { adultMean, affPol } from './society.ts';

const clip = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const WINDOW = 36; // meses: "caso o caos ultrapasse 36 meses"
/**
 * Caos pós-revolucionário: média geométrica de MMP e SFD. Sai o EMP porque a abolição do privilégio abre os cargos e
 * zera a disputa de elites; com o Ψ inteiro, a deriva bonapartista nunca ocorria (design, regime-b3.md).
 */
const CHAOS = 0.75;
const chaos = (c: Country) => Math.sqrt(c.pol!.psi.mass * c.pol!.psi.state);

/** Os 17 rótulos da B3.1 e o título de quem governa. */
export const TITLE: Record<string, string> = {
  'Monarquia Absoluta': 'Rei',
  'Monarquia Absoluta Mercantil': 'Rei',
  'Monarquia Limitada': 'Rei',
  'Monarquia Eletiva': 'Rei Eleito',
  'Monarquia Constitucional': 'Primeiro-Ministro',
  'Império Patrimonial': 'Imperador',
  'Império Bonapartista': 'Imperador',
  'República Oligárquica': 'Doge',
  'República Censitária': 'Presidente',
  'República Revolucionária': 'Presidente',
  'República Presidencial': 'Presidente',
  'Democracia Parlamentar': 'Primeiro-Ministro',
  'Autocracia Eleitoral': 'Presidente',
  'Ditadura Militar': 'General',
  'Ditadura Personalista': 'Ditador',
  'Estado de Partido Único': 'Primeiro-Secretário',
  Teocracia: 'Líder Supremo',
};

/** Imperador: Patrimonial e Bonapartista pelo rótulo; um rei também, com colônias e poucas liberdades ou com um país grande de muitos povos (design). */
export function leaderTitle(c: Country, w: World): string {
  if (c.regime === 'Estado de Partido Único' && ruling(c) === 'leninism') return 'Secretário-Geral';
  const title = TITLE[c.regime] ?? 'Governante';
  const empire = (c.axes.lib < 0.35 && w.countries.some((o) => o.metropole === c.id)) || (c.pop >= 30 && c.soc.minority >= 0.3);
  return title === 'Rei' && empire ? 'Imperador' : title;
}

/** Rótulo do regime a partir dos eixos (Tabela B3.1). A ordem importa: o que já existe é testado antes do que poderia engoli-lo. */
export function regimeLabel(c: Country): string {
  const a = c.axes, now = c.regime;
  if (!sovereign(c)) return now;
  if (c.pol && c.pol.revSince >= 0) return 'República Revolucionária';
  if (isDemocracy(c)) return a.her > 0.5 ? 'Monarquia Constitucional' : a.leg > 0.5 ? 'Democracia Parlamentar' : 'República Presidencial';
  // Antes da Ditadura Militar: o golpe bonapartista soma 0,30 a `mil`
  if (now === 'Império Bonapartista' && a.pers >= 0.55 && a.pol < 0.45) return now;
  if (a.mil > 0.8) return 'Ditadura Militar';
  if (a.cler > 0.75) return 'Teocracia';
  if (a.part > 0.8) return 'Estado de Partido Único';
  if (a.her > 0.5) return a.leg >= 0.45 ? 'Monarquia Limitada' : now === 'Império Patrimonial' || now === 'Monarquia Absoluta Mercantil' ? now : 'Monarquia Absoluta';
  // Antes dos testes de `pers`: um rei eleito forte não vira ditador nem doge
  if (now === 'Monarquia Eletiva' && a.olig >= 0.6) return now;
  if (a.pol >= 0.2 && a.pol < 0.5 && a.pers >= 0.45) return 'Autocracia Eleitoral';
  if (a.pers >= 0.6) return 'Ditadura Personalista';
  if (a.olig >= 0.75) return 'República Oligárquica';
  if (a.leg >= 0.35) return 'República Censitária';
  return a.pol >= 0.2 ? 'Autocracia Eleitoral' : 'Ditadura Personalista';
}

/** Coalizão do rótulo, sempre numa lista nova. Os 8 rótulos de 1771 e da 1789 estão em COALITION (groups.ts); os outros são design. */
export function coalitionOf(c: Country): GroupId[] {
  const p = c.pol!, g = p.groups, ind = c.econ.theta >= 0.15 || g.SIN.w > g.EA.w, rich: GroupId = g.GC.w > g.EA.w ? 'GC' : 'EA';
  const wide: GroupId[] = ind ? ['GC', 'SIN', 'IE'] : ['GC', 'IE', 'EA'];
  const now: Record<string, GroupId[]> = {
    ...COALITION,
    'República Censitária': ['GC', 'BUR', 'IE'],
    'Monarquia Constitucional': wide,
    'Democracia Parlamentar': wide,
    'República Presidencial': ['GC', 'BUR', ind ? 'SIN' : 'EA'],
    'Autocracia Eleitoral': ['BUR', 'FA', rich],
    'Ditadura Militar': ['FA', 'BUR', rich],
    'Ditadura Personalista': ['FA', 'BUR'],
    'Estado de Partido Único': ['BUR', 'SIN', 'FA'],
    Teocracia: ['IR', 'FA', 'BUR'],
  };
  const out = now[c.regime].filter((k) => k !== 'GER' || c.soc.minority > 0);
  // O pacto de autonomia sobrevive à troca de regime, menos sob generais e ditadores
  if (p.coalition.includes('GER') && !out.includes('GER') && c.soc.autonomy && c.axes.mil <= 0.8 && c.axes.pers < 0.65) out.push('GER');
  return out;
}

/** Sorteio de um país num mês, sem tocar no rng do estado: o Worker resolve a crise entre dois ticks, e o replay, no começo do seguinte. */
export const localRng = (s: GameState, c: Country) => mulberry32((s.seed ^ Math.imul(s.tickIndex, 0x9e3779b1) ^ Math.imul(c.id, 40503)) >>> 0);

/** Leva rótulo e coalizão até onde os eixos já estão. */
export function syncRegime(s: GameState, c: Country) {
  const p = c.pol!, was = c.regime, now = regimeLabel(c);
  if (now === was) return;
  setRegime(c, now);
  if (now === 'Ditadura Militar' && p.juntaSince < 0) p.juntaSince = s.tickIndex;
  if (was === 'Ditadura Militar') p.juntaSince = -1;
  // Na Monarquia Constitucional governa o primeiro-ministro: quem entra ou sai dela troca de governante, e o rei não vira político
  const old = p.leader, swap = c.axes.her > 0.5 && (now === 'Monarquia Constitucional') !== (was === 'Monarquia Constitucional');
  if (swap) {
    const r = localRng(s, c);
    p.leader = newLeader(r, range(r, 35, 60), c, s.tickIndex);
  }
  logEvent(s, { t: s.tickIndex, c: c.id, kind: 'regime', regime: now, ...(swap && { leader: p.leader.name, old: old.name, reign: s.tickIndex - old.since }) });
}

function setRegime(c: Country, regime: string) {
  c.regime = regime;
  c.pol!.coalition = coalitionOf(c);
}

/** Carência de 12 meses (design): o jogador conhece o país antes da primeira crise. O vácuo depende da morte do monarca. */
const GRACE: CrisisId[] = ['fiscalRevolt', 'subsistence', 'company', 'crownFiscal', 'riot', 'gresham', 'luddite', 'regional', 'bankingCrisis', 'suddenStop', 'youthRevolt', 'corruptionScandal', 'ethnicCivilWar', 'cascade', 'wave1848', 'impeachment', 'autogolpe', 'juntaExit', 'planStagnation', 'tradeWar', 'refugeeWave', 'rearCollapse', 'warDebtSpiral', 'bondVigilantes', 'imperialFatigue', 'coalitionWarning', 'pactOffer'];
/** Política de um soberano que nasce no tick `t`: grupos na meta, líder e carência. Com `ideo`, as ideias de quem se separou, e o líder é o da revolta, a não ser que `rise` diga outra coisa (1950). */
export function initCountryPolitics(s: Ctx, c: Country, r: Rng, t: number, ideo?: IdeologyState, rise: Rise = ideo ? 'revolt' : 'normal', age: [number, number] = [25, 60]) {
  const groups = Object.fromEntries(GROUPS.map((g) => [g, { w: 0, loy: 0, calm: 0, sore: 0 }])) as NonNullable<Country['pol']>['groups'];
  c.pol = {
    leader: null!, // nasce por último: os traços leem a polarização, que lê Ψ
    groups,
    coalition: COALITION[c.regime] ?? [],
    psi: { v: 0, mass: 0, elite: 0, state: 0, shock: 0 },
    crisis: null,
    cooldown: Object.fromEntries(GRACE.map((k) => [k, t + 12])),
    vacuumUntil: -1,
    revSince: -1,
    lastCoup: -1,
    reformWindowUntil: -1,
    juntaSince: -1,
    suffrageUntil: -1,
    groomed: false,
    rule: 'smd',
    nextVote: -1,
    popYears: 0,
    recent: [],
    ideo: ideo ?? initIdeology(c),
  };
  weigh(s, c);
  if (ideo) c.pol.coalition = coalitionOf(c);
  for (const g of GROUPS) groups[g].loy = target(s, c, g); // nasce na meta: sem crise no 1º mês
  updatePsi(c);
  c.pol.leader = newLeader(r, range(r, ...age), c, t, rise);
}

/** Autoexpressão média dos adultos. */
export const eviMean = (c: Country) => adultMean(c, c.soc.evi);
/** Pressão por uma constituição (doc 2): burguesia e imprensa, valores, escola, um Tesouro que precisa de consentimento e a difusão liberal (A4). */
export const pConst = (c: Country) =>
  clip(
    0.35 * Math.min(1, (c.pol!.groups.GC.w + c.pol!.groups.IE.w) / 0.35) + 0.25 * eviMean(c) + 0.2 * c.demo.literacy + 0.2 * Math.min(1, signals(c).fiscalStress / 50) +
      0.12 * Math.min(1, c.pol!.ideo.share.liberalism / 0.3),
  );
/** Abertura política (doc 9 B3): abaixo de 0,35 a onda de 1848 pega. */
export const oPol = (c: Country) =>
  clip(0.35 * c.econ.theta + 0.25 * c.axes.pol + 0.2 * c.demo.urban + 0.1 * Math.min(1, c.era / 2) + (c.econ.theta >= 0.05 ? 0.1 * (1 - c.gguild) : 0));
/** Índice de conflito com o Congresso: partidos efetivos × cadeiras que faltam ao governo (doc 2). Acima de 35, o Congresso veta. */
export function icn(c: Country): number {
  const enpp = RULE[c.pol!.rule].parties - 0.8 + 3.5 * (1 - c.soc.cc) + 2.5 * affPol(c) + 2 * c.soc.minority;
  return (enpp * (100 - clip(58 - 6 * enpp, 15, 55))) / 10;
}

/** Acende a onda revolucionária: só um país entre os 5 maiores PIB é visto pelo mundo (design). */
export function igniteWave(s: GameState, c: Country) {
  const g = s.world.global;
  if (g.globalWaveRev >= 0.25 || s.world.countries.filter((o) => o.pol && gdp(o) > gdp(c)).length >= 5) return;
  g.globalWaveRev = 1;
  logEvent(s, { t: s.tickIndex, c: c.id, kind: 'wave' });
}

/** Gatilho completo da B3: serviço > 45%, Priv_est > 0,55 (image216), Ψ > 0,72 (image218), FA < 0,45. */
export function revolutionTrigger(c: Country): Record<string, number> | null {
  const p = c.pol!, svc = signals(c).fiscalStress;
  const fa = p.groups.FA.loy;
  return svc > 45 && c.privest > 0.55 && p.psi.v > 0.72 && fa < FA_CRIT ? { svc, priv: c.privest, psi: p.psi.v, fa } : null;
}

/** Mensal (fase 5, antes do líder e das crises). Devolve true se houve ruptura neste mês. */
export function checkRegime(s: GameState, c: Country, r: Rng): boolean {
  const p = c.pol!, t = s.tickIndex, a = c.axes, g = p.groups;
  if (p.revSince >= 0) {
    if (t - p.revSince < WINDOW) return false;
    p.revSince = -1;
    if (chaos(c) <= CHAOS) {
      if (r.next() < 0.45) a.leg = 0.38; // quase metade das repúblicas nasce presidencial ou censitária (design)
      logEvent(s, { t, c: c.id, kind: 'consolidated' });
      syncRegime(s, c);
      return false;
    }
    // Deriva bonapartista: um general toma o poder
    p.leader.gain = 0;
    a.pers = 0.75;
    a.mil = clip(a.mil + 0.3);
    a.pol = clip(a.pol - 0.3);
    a.lib = clip(a.lib - 0.15);
    c.policy.rates.censorship = Math.max(c.policy.rates.censorship, 70);
    setRegime(c, 'Império Bonapartista');
    p.leader = newLeader(r, range(r, 30, 50), c, t);
    g.FA.loy = Math.max(g.FA.loy, 0.7);
    logEvent(s, { t, c: c.id, kind: 'bonaparte', leader: p.leader.name });
    if (c.id === s.playerId) openCrisis(s, c, 'bonaparte', { chaos: chaos(c), mass: p.psi.mass, state: p.psi.state }, r);
    return true;
  }
  const trigger = revolutionTrigger(c);
  if (!trigger) return false;
  a.her = 0;
  a.pol = Math.max(a.pol, range(r, 0.45, 0.6));
  a.lib = clip(a.lib + 0.25);
  a.leg = Math.max(a.leg, 0.6);
  p.leader.gain = 0;
  a.pers = 0.2;
  a.cler = clip(a.cler - 0.3);
  a.olig = clip(a.olig - 0.25);
  c.privest = 0;
  c.gguild = 0;
  c.econ.serfdom = false;
  for (const r of [c.policy.rates, c.policy.target]) r.censorship = Math.min(r.censorship, 30); // o costume também muda
  p.revSince = t;
  setRegime(c, 'República Revolucionária');
  g.EA.loy = g.IR.loy = 0.1;
  g.GC.loy = g.IE.loy = g.SIN.loy = 0.7;
  g.FA.loy = clip(g.FA.loy - 0.1);
  p.leader = newLeader(r, range(r, 30, 50), c, t, 'revolution');
  pulseRevolution(s, c);
  onMetropoleShock(s, c);
  p.vacuumUntil = -1;
  logEvent(s, { t, c: c.id, kind: 'revolution', leader: p.leader.name });
  if (c.pop >= 6 || c.archetype === 'maritimo' || c.archetype === 'continental') igniteWave(s, c);
  if (c.id === s.playerId) openCrisis(s, c, 'revolution', trigger, r);
  return true;
}
