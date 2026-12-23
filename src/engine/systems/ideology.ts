// Surgimento e difusão das 13 ideologias (doc 9 A4). Equações, limiares e desvios do doc: docs/pesquisa/equacoes/ideologias-a4.md.
import { IDEOLOGIES } from '../content/skills.ts';
import { modernity } from '../economy/eras.ts';
import { gdp, reach as openTo } from '../economy/organic.ts';
import { logEvent } from '../events.ts';
import type { Rng } from '../rng.ts';
import type { Country, GameState, GroupId, IdeologyId, IdeologyState, World } from '../types.ts';
import { isDemocracy, type Unlock } from '../unlock.ts';
import { patron } from './blocs.ts';
import { peoplesOf } from './geo.ts';
import { GROUPS, shock } from './groups.ts';
import { erode } from './policy.ts';
import { eviMean, oPol } from './regime.ts';
import { ruling } from './skills.ts';
import { affPol, secMean } from './society.ts';
import { inAnyWar, cens, treasury } from './state.ts';
import { gravity, propaganda, type Gravity } from './trade.ts';

const clip = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const sig = (x: number, mid: number, k: number) => 1 / (1 + Math.exp(-k * (x - mid)));

/** Afinidade de cada família com os grupos, na ordem de GROUPS: FA GC SIN EA BUR IR IE GER (Tabela A4.1: −− a ++). */
const MATRIX: Record<IdeologyId, number[]> = {
  liberalism: [0, 2, 0, -1, 1, -1, 2, 0],
  conservatism: [1, 1, -1, 2, 1, 2, -1, -1],
  nationalism: [2, 1, 0, 1, 1, 0, 2, 2],
  socialism: [-1, -2, 2, -2, 0, -2, 2, 0],
  anarchism: [-2, -2, 2, -2, -2, -2, 1, 1],
  socialDemocracy: [0, -1, 2, -1, 1, 0, 1, 0],
  christianDemocracy: [0, 1, 1, 1, 1, 2, 0, 0],
  leninism: [1, -2, 2, -2, 2, -2, 1, 0],
  fascism: [2, 1, -2, 1, 1, 0, -1, -2],
  developmentalism: [1, 1, 1, -1, 2, 0, 1, 0],
  neoliberalism: [0, 2, -2, 1, -1, 0, 1, 0],
  ecologism: [-1, -1, 0, -1, 0, 0, 2, 0],
  populism: [0, -1, 0, 0, -1, 0, -1, 0], // a tabela dá "depende do caso" aos outros grupos
};
export const affinity = (m: IdeologyId, g: GroupId) => MATRIX[m][GROUPS.indexOf(g)];

// Equações de A4 (image63 e image66)
const ALPHA_V = 0.06, ALPHA_D = 0.09, REPRESS = 0.08, DECAY = 0.04, VERTICAL = 0.25, HEURISTIC = 1.8;
/** Força a partir da qual a família aparece na vida pública, disputa o poder (menos numa onda) e o abandona. */
const EMERGE = 0.05, ACTIVATE = 0.15, WAVE = 0.12, FADE = 0.1;
/** Meses em que uma revolução serve de exemplo aos vizinhos. */
const PULSE = 12;

export const ideoStatus = (c: Country, m: IdeologyId): 'active' | 'emergent' | 'latent' =>
  c.pol!.ideo.active.includes(m) ? 'active' : c.pol!.ideo.share[m] >= EMERGE ? 'emergent' : 'latent';
/** Vai até o janeiro seguinte, inclusive depois de uma revolução em janeiro, que ocorre depois da difusão do ano. */
export const inPulse = (c: Country, t: number) => c.pol!.ideo.pulse >= 0 && t - c.pol!.ideo.pulse <= PULSE;

/** Velocidade com que ideias circulam: leitura, imprensa livre e meios de comunicação da era. */
export const press = (c: Country) => clip(0.45 * c.demo.literacy + 0.35 * (1 - cens(c)) * (0.4 + 0.6 * c.axes.lib) + 0.05 * (1 + c.era), 0.08);

/** Viabilidade de cada família (0–1): quanto a sociedade cumpre as pré-condições da Tabela A4.1. Pontos médios a ~85% dos limiares. */
export function viability(w: World, c: Country): Record<IdeologyId, number> {
  const { demo: d, econ: e, axes: a, soc } = c, g = c.pol!.groups, S = c.pol!.ideo.share, r = c.policy.rates;
  const sec = secMean(c), evi = eviMean(c), media = press(c), war = +inAnyWar(c), u = c.sfc.u, gap = c.sfc.gap, y = c.gdpPerCap;
  const stuck = e.hist[3][1] / e.hist[0][1] <= 1.03; // salário parado há 3 anos
  const M = modernity(w.global); // 0 antes da Era 3 do mundo: até lá, as contas são as da 4c
  const left = S.socialism + S.socialDemocracy, muzzled = c.pol!.ideo.banned.some((m) => m === 'socialism' || m === 'socialDemocracy') ? 1 : cens(c);
  return {
    liberalism: sig(d.urban, 0.1, 25) * sig(d.literacy, 0.25, 10) * sig(c.classes.pi[2] + c.classes.pi[3], 0.17, 20) * sig(media, 0.2, 12) * (0.45 + 0.55 * sig(e.open, 0.13, 20)) * (0.65 + 0.175 * (sec + evi)),
    conservatism: clip(0.15 + 0.4 * (1 - 0.5 * (sec + evi)) + 0.2 * c.privest + 0.15 * (g.EA.w + g.IR.w) + (S.liberalism + S.socialism >= 0.1 ? 0.15 : 0), 0.15, 0.9),
    nationalism: sig(d.literacy, 0.18, 10) * sig(media, 0.18, 10) * Math.max(sig(c.fiscal.lAdm, 0.35, 12), sig(soc.minority, 0.1, 20), war, +c.mil.conscription, w.global.globalWaveRev > 0.2 ? 0.9 : 0)
      * (1 - 0.6 * M * (1 - Math.max(war, soc.nativism))), // num Estado antigo e em paz, a nação já não é novidade: só a guerra ou o medo do estrangeiro a reacendem
    socialism: sig(e.theta, 0.13, 22) * sig(d.urban, 0.19, 16) * sig(d.literacy, 0.25, 10) * Math.max(sig(d.gini, 0.42, 18), stuck ? 0.8 : 0.3, sig(u, 0.07, 25)) * (0.65 + 0.35 * sec),
    anarchism: Math.max(sig(e.theta, 0.13, 20), sig(c.classes.pi[0], 0.35, 12)) * sig(muzzled, 0.5, 10) * sig(0.25 - a.pol, 0, 18) * Math.max(sig(sec, 0.32, 10), sig(a.cler, 0.35, 10), sig(0.45 - g.IR.loy, 0, 12)) * sig(d.literacy, 0.2, 10),
    socialDemocracy: sig(e.theta, 0.13, 22) * sig(a.pol, 0.38, 16) * sig(g.SIN.w, 0.12 - 0.04 * M, 22) * sig(d.literacy, 0.38, 10) * (0.65 + 0.35 * evi),
    christianDemocracy: sig(sec, 0.38, 12) * sig(a.pol, 0.34, 16) * Math.max(sig(g.IR.w, 0.07, 30), sig(a.cler, 0.25, 14)),
    leninism: sig(S.socialism, 0.09, 32) * Math.max(sig(c.pol!.psi.v, 0.58, 14), war, sig(0.2 - a.pol, 0, 20) * sig(e.theta, 0.12, 20)) * (0.7 + 0.3 * sec),
    fascism: sig(Math.max(a.pol, oPol(c)), 0.3, 14) * Math.max(sig(-gap, 0.03, 50), sig(u, 0.12, 24)) * sig(S.socialism + S.leninism, 0.13, 28) * Math.max(sig(a.mil, 0.4, 12), sig(r.army, 4.5, 1.5), war) * (1 - 0.5 * evi),
    developmentalism: sig(0.6 * w.global.yFrontier - y, 0, 0.002) * sig(d.urban, 0.18, 16) * sig(c.cest, 0.38, 14) * (w.global.perezEra >= 2 ? 1 : 0.15) * sig(0.24 - e.theta, 0, 18),
    // A estagflação desmoraliza o pacto keynesiano e abre a porta (doc 9 A4)
    neoliberalism: Math.max(sig(c.debtPct, 75, 0.06), sig(treasury(c), 30, 0.3), sig(c.mon.trend, 0.07, 60)) * sig(e.bFin, 0.52 - 0.12 * M, 14) * sig(S.socialDemocracy + S.developmentalism + S.leninism, 0.15 - 0.05 * M, 22) * (c.era >= 2 ? 1 : 0.05) * clip(0.1 + 2 * (w.global.front - 4.5)),
    ecologism: sig(y, 16000, 0.0004) * sig(evi, 0.62, 14) * sig(d.literacy, 0.8, 14) * sig(0.08 - u, 0, 30),
    populism: sig(affPol(c), 0.45 - 0.1 * M, 14) * Math.max(sig(0.45 - c.fiscal.iq, 0, 14), sig(-gap, 0.02, 50), stuck ? 0.65 : 0.15, M * sig(soc.nativism, 0.3, 14)) * sig(a.pol, 0.38, 16) * sig(media, 0.45, 12) * (1 + 0.5 * soc.nativism + 0.4 * soc.net),
  };
}

/** Proximidade cultural (0–1): um povo nos dois lados da fronteira e valores parecidos. Todo soberano nasce no mesmo continente, então ele não entra. */
export function culturalProx(a: Country, b: Country, peoples: Map<number, Set<number>>): number {
  const theirs = peoples.get(b.id), shared = [...(peoples.get(a.id) ?? [])].some((p) => theirs?.has(p));
  const gap = (Math.abs(secMean(a) - secMean(b)) + Math.abs(eviMean(a) - eviMean(b))) / 2;
  return clip(0.45 * +shared + 0.55 * Math.max(0, 1 - gap / 0.25));
}

const normalize = (S: IdeologyState['share']) => {
  const sum = IDEOLOGIES.reduce((t, m) => t + S[m], 0);
  for (const m of IDEOLOGIES) S[m] /= sum;
};
/** Refaz a lista de famílias que disputam o poder, com histerese. Devolve as que entraram. `plural`: no mundo moderno há mais partidos, e cada um precisa de menos gente. */
function updateActive(c: Country, wave = false, plural = 0): IdeologyId[] {
  const I = c.pol!.ideo, was = I.active, now = ruling(c);
  I.active = IDEOLOGIES.filter((m) => m === now || I.share[m] >= (was.includes(m) ? FADE : wave ? WAVE : ACTIVATE) - 0.05 * plural);
  return I.active.filter((m) => !was.includes(m));
}

/** Janeiro: difusão entre países pelo comércio e pela proximidade, e crescimento pela viabilidade. Todos leem as forças do ano anterior. */
export function yearIdeologies(s: GameState, { X, idx }: Gravity = gravity(s)) {
  const w = s.world, t = s.tickIndex, sov = w.countries.filter((c) => c.pol), peoples = peoplesOf(w);
  const Y = sov.map(gdp), before = sov.map((c) => ({ ...c.pol!.ideo.share }));
  const prox = sov.map((a) => sov.map((b) => (a === b ? 0 : culturalProx(a, b, peoples))));
  const loud = (o: Country) => 1 + 1.5 * propaganda(o); // a propaganda externa leva a ideologia mais longe
  // Difusão de cima para baixo: do hegêmona (doc 6), mais fraca quanto mais ele coage; antes dele, do maior PIB aberto já industrializado
  let lead = sov.findIndex((c) => c.id === w.hegemony.id);
  const pulled = lead >= 0 ? 1 - 0.3 * w.hegemony.weaponized : 1;
  if (lead < 0)
    sov.forEach((c, i) => {
      const weight = (k: number) => Y[k] * (0.4 + sov[k].econ.open);
      if (c.era >= 1 && (lead < 0 || weight(i) > weight(lead))) lead = i;
    });
  const at = new Map(sov.map((c, i) => [c.id, i]));
  sov.forEach((c, i) => {
    // Num bloco, a ideia vem do líder dele, e não do hegêmona (C1)
    const chief = patron(w, c.id), top = chief ? (at.get(chief.id) ?? lead) : lead;
    const I = c.pol!.ideo, S = before[i], V = viability(w, c), media = press(c), censor = cens(c), open = openTo(c), row = idx[c.id];
    const links = sov.map((o, j) => (X[row][idx[o.id]] + X[idx[o.id]][row]) * prox[i][j] * loud(o));
    const total = links.reduce((a, b) => a + b, 0), reach = total > 0 ? clip(0.35 + 2 * open, 0.35) / total : 0;
    const example = sov.map((o) => (inPulse(o, t) ? 1 + HEURISTIC / (0.25 + oPol(c)) : 1));
    const pull = top >= 0 && top !== i ? ((top === lead ? pulled : 1.3) * VERTICAL * 0.35 * clip(2 * open) * Y[top] * loud(sov[top])) / (Y[top] + Y[i]) : 0;
    const next = {} as IdeologyState['share'];
    for (const m of IDEOLOGIES) {
      const D = links.reduce((a, l, j) => a + l * reach * before[j][m] * example[j], 0) + (pull && pull * before[top][m]);
      const repress = I.banned.includes(m) ? 0.45 + 0.55 * censor : 0;
      next[m] = Math.max(0, S[m] + (ALPHA_V * V[m] + ALPHA_D * D * (0.35 + 0.65 * V[m]) - REPRESS * repress) * media - DECAY * (1 - V[m]) * S[m]);
    }
    // 2ª ordem: calar a esquerda legal num país industrial sem voto a empurra para a clandestinidade
    if (c.econ.theta >= 0.15 && c.axes.pol < 0.25)
      for (const m of ['socialism', 'socialDemocracy'] as const) {
        const banned = I.banned.includes(m);
        if (!banned && censor < 0.6) continue;
        const hidden = media * (banned ? 0.6 * REPRESS * (0.45 + 0.55 * censor) : 0.012 * censor * Math.max(0.2, S[m] + V[m]));
        const cell = S.socialism >= 0.08 || c.pol!.psi.v > 0.45 ? 0.55 : 0.25;
        next.leninism += cell * hidden;
        next.anarchism += (1 - cell) * hidden;
      }
    I.share = next;
    normalize(next);
    const wave = w.global.globalWaveRev > 0.5 || sov.some((o, j) => prox[i][j] >= 0.5 && inPulse(o, t));
    for (const m of updateActive(c, wave, modernity(w.global))) logEvent(s, { t, c: c.id, kind: 'ideology', ideology: m }, c.id === s.playerId);
  });
}

/** Uma revolução vira exemplo: empurra já os vizinhos parecidos e agitados, e pesa mais na difusão por um ano. */
export function pulseRevolution(s: GameState, c: Country) {
  const m = ruling(c), peoples = peoplesOf(s.world);
  c.pol!.ideo.pulse = s.tickIndex;
  for (const o of s.world.countries) {
    if (!o.pol || o === c || o.pol.psi.v < 0.5) continue;
    const prox = culturalProx(o, c, peoples);
    if (prox < 0.5) continue;
    o.pol.ideo.share[m] += (0.04 * prox) / (0.25 + oPol(o));
    normalize(o.pol.ideo.share);
    updateActive(o, true);
  }
}

/** 1771 (Anexo 2): conservadorismo em todos, e o liberalismo emergente onde há cidades e leitores. */
export function initIdeology(c: Country): IdeologyState {
  const share = Object.fromEntries(IDEOLOGIES.map((m) => [m, 0])) as IdeologyState['share'];
  share.liberalism = c.demo.urban >= 0.12 && c.demo.literacy >= 0.3 ? 0.08 + 0.06 * c.axes.lib : 0.01;
  share.conservatism = 1 - share.liberalism;
  return { share, active: ['conservatism'], banned: [], pulse: -1, pts: {}, owned: [] };
}

/** Ideias de um Estado que nasce de uma revolta: as do lugar, com o nacionalismo entre os que disputam o poder e, com `liberal`, também o liberalismo. */
export function uprisingIdeology(c: Country, liberal = false): IdeologyState {
  const share = { ...(c.pol?.ideo ?? initIdeology(c)).share };
  share.nationalism = Math.max(share.nationalism, 1 / 3); // ao menos 0,25 depois de normalizar
  if (liberal) share.liberalism = Math.max(share.liberalism, 1 / 3);
  normalize(share);
  return { share, active: IDEOLOGIES.filter((m) => m === 'nationalism' || share[m] >= ACTIVATE), banned: [], pulse: -1, pts: {}, owned: [] };
}

/** Como o novo governante chegou. */
export type Rise = 'normal' | 'coup' | 'revolution' | 'revolt';
/** Quanto cada família combina com uma democracia, uma autocracia, um golpe e uma revolução ou revolta (design). */
const FIT: Record<IdeologyId, [democracy: number, autocracy: number, coup: number, uprising: number]> = {
  liberalism: [1.2, 0.8, 0.4, 1.5],
  conservatism: [1, 1.2, 1.5, 0.3],
  nationalism: [1, 1, 1.6, 1.2],
  socialism: [1, 0.4, 0.2, 1.5],
  anarchism: [0.2, 0.1, 0.05, 0.5],
  socialDemocracy: [1.3, 0.2, 0.1, 0.8],
  christianDemocracy: [1.2, 0.3, 0.2, 0.5],
  leninism: [0.2, 0.5, 0.3, 2],
  fascism: [0.5, 1, 1.5, 1],
  developmentalism: [1, 1.2, 1.2, 0.8],
  neoliberalism: [1, 0.8, 0.8, 0.5],
  ecologism: [1, 0.1, 0.05, 0.3],
  populism: [1.1, 0.7, 0.5, 1.2],
};

/**
 * Ideologia de quem assume: uma das que disputam o poder, pela força e pelo modo de chegar. A dinastia tende a manter a da casa. Quem
 * sobe pela rua pode estar proscrito, e sai da lista. Com uma só candidata não sorteia: o mundo de 1771 não muda.
 */
export function pickIdeology(r: Rng, c: Country, rise: Rise): IdeologyId {
  const I = c.pol!.ideo, now = ruling(c), uprising = rise === 'revolution' || rise === 'revolt', democracy = isDemocracy(c);
  let list = I.active.filter((m) => uprising || !I.banned.includes(m));
  if (rise === 'revolution') {
    list = list.filter((m) => m !== 'conservatism');
    if (!list.length) {
      list = ['liberalism'];
      I.share.liberalism = Math.max(I.share.liberalism, 0.28); // 0,22 depois de normalizar
      normalize(I.share);
    }
  }
  const choose = () => {
    if (list.length <= 1) return list[0] ?? now;
    if (rise === 'normal' && c.axes.her > 0.5 && !democracy && r.next() < (c.axes.leg < 0.45 ? 0.7 : 0.45)) return now;
    const weight = list.map((m) => I.share[m] * FIT[m][uprising ? 3 : rise === 'coup' ? 2 : democracy ? 0 : 1]);
    let u = r.next() * weight.reduce((a, b) => a + b, 0);
    return list.find((_, k) => (u -= weight[k]) < 0) ?? list[list.length - 1];
  };
  const m = choose();
  if (!I.active.includes(m)) I.active = IDEOLOGIES.filter((k) => k === m || I.active.includes(k));
  I.banned = I.banned.filter((k) => k !== m);
  return m;
}

/** O que impede proscrever uma família. Legalizar é sempre livre. */
export function canBan(c: Country, m: IdeologyId): Unlock {
  const falta: string[] = [];
  if (c.pol!.ideo.banned.includes(m)) return { ok: true, falta };
  if (m === ruling(c)) falta.push('família fora do poder');
  if (isDemocracy(c) && c.axes.lib > 0.8) falta.push('liberdades até 0,80 ou um regime autocrático');
  return { ok: falta.length === 0, falta };
}
/** Choque de proscrever nos grupos: perde quem sustenta a família, e a intelectualidade sempre. */
export const banShock = (c: Country, m: IdeologyId): Partial<Record<GroupId, number>> => ({
  IE: isDemocracy(c) ? -0.08 : -0.04,
  ...Object.fromEntries(GROUPS.filter((g) => affinity(m, g) >= 2).map((g) => [g, -0.08])),
});
/** Proscreve ou legaliza. */
export function banIdeology(s: GameState, c: Country, m: IdeologyId): boolean {
  if (!c.pol || !IDEOLOGIES.includes(m) || !canBan(c, m).ok) return false;
  const I = c.pol.ideo, banned = !I.banned.includes(m);
  if (banned) {
    I.banned.push(m);
    shock(c, banShock(c, m));
    if (isDemocracy(c)) erode(c, 0.02, 0.01);
  } else I.banned = I.banned.filter((k) => k !== m);
  logEvent(s, { t: s.tickIndex, c: c.id, kind: 'ban', ideology: m, banned }, c.id === s.playerId);
  return true;
}
