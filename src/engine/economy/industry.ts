// Decolagem industrial e grande divergência (doc 9 B2). Equações e design: docs/pesquisa/equacoes/industria-b2.md.
import { logEvent } from '../events.ts';
import type { Country, GameState, World } from '../types.ts';
import { sovereign, type Ctx } from '../unlock.ts';
import { skillMods } from '../systems/skills.ts';
import { efficiency } from '../systems/state.ts';
import { lateBoost, outlet, MACHINE_AGE, quarterEra, updateFront } from './eras.ts';
import { THETA2, THETA_MAX } from './limits.ts';
import { coalAccess, nascent, reach, wageBase } from './organic.ts';
import { quarterPlan, yearPlan } from './plan.ts';
import { primitive, quarterWay } from './planned.ts';
import { capital, interest } from './sfc.ts';

/** Ritmo da indústria por ano. O doc dá 0,05 (design); com ele o pioneiro chega à Era 2 em 1794, cedo demais. */
const PSI = 0.035;
/** Capital, em anos de PIB, que a indústria pede para crescer no ritmo cheio (design). */
const NEED = 0.8;
/** Gatilho da Era 2 (B2, image194/199/195); a Era 1 é design. */
export const ERA1_THETA = 0.05;
export const ERA2 = { theta: THETA2, coal: 0.5, know: 0.55 };

const clip = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));

/** A metrópole não deixa a colônia sem autogoverno competir com as fábricas dela (âncora: as leis do ferro e da lã, o alvará de 1785). */
const tutored = (c: Country) => !!c.col && !c.col.dominion;

export interface Takeoff {
  omega: number; // razão salário-energia Ω_wE
  prot: number; // segurança da propriedade
  dTech: number; // difusão tecnológica internacional
  irr: number; // retorno da mecanização
  hurdle: number; // retorno mínimo exigido
  funding: number; // parte do ritmo que o capital disponível sustenta, 0–1
  dTheta: number; // Δθ por ano
}

/** Retorno das máquinas contra a barreira. A mesma conta serve ao motor, à IA e à aba Indústria. */
export function takeoff(s: Ctx, c: Country): Takeoff {
  const e = c.econ, a = c.axes;
  const omega = clip(c.wageRatio / (1.3 - 0.75 * coalAccess(c)), 0.2, 10);
  const prot = (a.leg + a.lib + c.cest) / 3;
  const dTech = s.world.global.mach * Math.min(2.5, outlet(s.world.global)) * (0.5 * Math.min(1, 2 * reach(c)) + 0.5 * c.uknow);
  // Trabalho forçado barato tira o motivo de mecanizar (doc 9 B4)
  const irr = (0.06 * omega ** 0.75 * (0.4 + 0.6 * 0.8 * c.wageRatio) * (1 - 0.45 * c.gguild) * (0.5 + 0.5 * prot) + 0.08 * dTech) * (1 - 0.45 * c.forcedLabor) + skillMods(c).irr;
  const hurdle = interest(c) + 0.1 - (nascent(c) ? 0.02 : 0) + (e.way ? 0.015 : 0); // quem teme a estatização, ou vai se aposentar da fábrica, não investe longe
  // Terra cercada libera braços para a fábrica; proibir cercamentos os prende no campo (doc 9: bloqueia a decolagem), e a servidão também
  const hands = (e.enclosing === 'banned' ? 0.6 : 1 + 0.2 * e.enclosure) * (e.serfdom ? 0.75 : 1);
  // Limita o ritmo e não o retorno: quem decola já tem capital de sobra, e na barreira ele nunca pesava
  const funding = sovereign(c) ? Math.min(1, capital(c) / NEED) : 1; // a metrópole financia a colônia
  const dTheta = clip((tutored(c) ? 0.25 : 1) * primitive(c) * lateBoost(s.world.global, c) * PSI * hands * funding * Math.max(0, irr - hurdle) * c.uknow ** 0.6 * (1 + 0.35 * e.ga) * (1 - e.theta), -0.005, 0.025);
  return { omega, prot, dTech, irr, hurdle, funding, dTheta };
}

/** Acres fantasmas: terra das colônias que abastece a metrópole + carvão que poupa floresta. */
export function ghostAcres(w: World, c: Country): number {
  const colonies = w.countries.reduce((sum, o) => (o.metropole === c.id ? sum + o.econ.x : sum), 0);
  return Math.min(2.5, (0.25 * c.econ.open * colonies) / c.econ.x + coalAccess(c) * Math.min(1, c.econ.theta / ERA2.theta));
}

/** Depois de todos os países terem economia: as colônias de partida já estão no PIB, então GA nasce neutro (ga = ga0). */
export function initIndustry(w: World) {
  for (const c of w.countries) {
    c.econ.ga = c.econ.ga0 = ghostAcres(w, c);
    c.econ.hist = [0, 1, 2, 3].map(() => [c.econ.theta, wageBase(c)]);
  }
}

/** Trimestral, para todos os países e antes de quarterEconomy, que recalcula o produto. */
export function quarterIndustry(s: GameState) {
  const g = s.world.global, C = s.world.countries.filter((c) => c.alive);
  const topTheta = Math.max(...C.map((c) => c.econ.theta)), topKnow = Math.max(...C.map((c) => c.uknow));
  // As máquinas barateiam para os retardatários quando o 2º país entra na Era 2 (PLANO5 §7)
  // ou quando o mundo já inventou bastante; pela metade, quando o pioneiro solitário amadurece. Sem isso, em 1 de 6 mundos ninguém mais se industrializava
  if (g.perezEra >= 2 || g.ideas >= MACHINE_AGE) g.mach = Math.min(2, g.mach + 0.02 / 4);
  else if (g.front >= 2.6) g.mach = Math.min(2, g.mach + 0.01 / 4);
  updateFront(g, C);
  for (const c of C) {
    quarterEra(s, c);
    quarterWay(c, s.year);
    const e = c.econ, theta = e.plan ? quarterPlan(c) : clip(e.theta + takeoff(s, c).dTheta / 4, 0, THETA_MAX);
    e.theta = theta;
    const patents = e.patents ? (c.era < 1 ? 0.015 : 0.03) : 0;
    c.uknow = clip(c.uknow + ((0.006 * c.demo.literacy + patents) * (1 - c.uknow) + 0.02 * Math.min(1, 2 * reach(c)) * (topKnow - c.uknow)) / 4);
    e.canals = clip(e.canals + (0.015 * efficiency(c) * (1 + skillMods(c).infra) * c.policy.rates.canals * (c.era >= 2 ? 1.5 : 1) - 0.01 * e.canals) / 4);
    // Desindustrialização: a fábrica do líder quebra o artesão de quem abre o comércio sem se proteger
    const exposure = (e.plan ? 0 : reach(c)) * (1 - 0.7 * e.merc) * Math.max(0, topTheta - theta);
    e.kMerc *= 1 - (0.12 * exposure) / 4;
    e.aMan *= 1 - (0.03 * exposure) / 4;
    e.aInd *= 1 + 0.006 / 4;
    e.ga = ghostAcres(s.world, c);
    const era = tutored(c) ? c.era : theta >= ERA2.theta && coalAccess(c) >= ERA2.coal && c.uknow >= ERA2.know ? 2 : theta >= ERA1_THETA ? 1 : 0;
    if (era > c.era) {
      const first = !C.some((o) => o.era >= era);
      c.era = era;
      logEvent(s, { t: s.tickIndex, c: c.id, kind: 'era', era, ...(first && { first }) });
    }
  }
  g.perezEra = Math.max(g.perezEra, ([6, 5, 4, 3, 2, 1] as const).find((k) => C.filter((c) => c.era >= k).length >= 2) ?? 0); // um industrial anexado não faz o mundo desaprender
}

/** Janeiro, depois da economia: fronteira de renda e os 4 últimos janeiros de θ e salário (gatilho da agitação ludista). */
export function yearIndustry(w: World) {
  for (const c of w.countries) {
    if (!c.alive) continue;
    if (c.pol && c.pop > 5) w.global.yFrontier = Math.max(w.global.yFrontier, c.gdpPerCap);
    c.econ.hist = [...c.econ.hist.slice(1), [c.econ.theta, wageBase(c)]];
    yearPlan(c);
  }
}

/**
 * Quanto ainda faltaria de retorno (IRR − barreira, negativo) se o jogador usasse hoje tudo o que mexe na conta de uma vez: guildas abolidas, malha de canais
 * cheia, dívida consolidada e indústria nascente. O salário e as máquinas estrangeiras ficam de fora: eles vêm com os anos.
 */
export function bestToday(s: Ctx, c: Country): number {
  const x: Country = {
    ...c,
    gguild: Math.max(0, c.gguild - 0.5),
    axes: c.fiscal.consolidated ? c.axes : { ...c.axes, leg: Math.min(1, c.axes.leg + 0.2) },
    econ: { ...c.econ, canals: 1, infant: true },
    fiscal: { ...c.fiscal, rSov: c.fiscal.rSov - (c.fiscal.consolidated ? 0 : 0.02) },
  };
  const t = takeoff(s, x);
  return t.irr - t.hurdle;
}

/** Nível de cada fator num pioneiro de 1771 (a invariante industrial do gerador; propriedade e juros são design). */
const PIONEER = { wage: 3, coal: 0.75, guilds: 0.3, prot: 0.5, rate: 0.045, know: 0.55, capital: NEED };
export type Factor = keyof typeof PIONEER;

/**
 * O que segura a decolagem: quanto o retorno líquido das máquinas (IRR − barreira) subiria se só aquele fator chegasse
 * ao nível do pioneiro; 0 se já chegou. Em `know` e `capital` o ganho é no ritmo (fração de Δθ), porque eles não entram no retorno.
 * Do maior ganho ao menor.
 */
export function obstacles(s: Ctx, c: Country): { key: Factor; now: number; pioneer: number; gain: number }[] {
  const net = (x: Country) => { const t = takeoff(s, x); return t.irr - t.hurdle; };
  const now = net(c), P = PIONEER, prot = takeoff(s, c).prot;
  const row = (key: Factor, v: number, x: Country) => ({ key, now: v, pioneer: P[key], gain: Math.max(0, net(x) - now) });
  const rows = [
    row('wage', c.wageRatio, { ...c, wageRatio: P.wage }),
    row('coal', coalAccess(c), { ...c, coal: P.coal, econ: { ...c.econ, canals: 0 } }),
    row('guilds', c.gguild, { ...c, gguild: P.guilds }),
    row('prot', prot, { ...c, cest: P.prot, axes: { ...c.axes, leg: P.prot, lib: P.prot } }),
    row('rate', interest(c), { ...c, sfc: { ...c.sfc, stress: 0, res: Infinity }, fiscal: { ...c.fiscal, rSov: P.rate } }),
  ].sort((a, b) => b.gain - a.gain);
  return [
    ...rows,
    { key: 'know', now: c.uknow, pioneer: P.know, gain: Math.max(0, (P.know / Math.max(0.01, c.uknow)) ** 0.6 - 1) },
    { key: 'capital', now: capital(c), pioneer: P.capital, gain: Math.max(0, P.capital / Math.max(0.01, capital(c)) - 1) },
  ];
}
