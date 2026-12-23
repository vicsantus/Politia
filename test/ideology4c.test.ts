// Fase 4c: difusão das 13 ideologias, árvores de habilidades, arrendamento fiscal, planificação e save v11.
import { afterEach, describe, expect, it } from 'vitest';
import { issue, type Command } from '../src/engine/commands.ts';
import { CRISES } from '../src/engine/content/crises.ts';
import { DECREE, LEVER } from '../src/engine/content/levers.ts';
import { COST, IDEOLOGIES, SKILL, SKILLS } from '../src/engine/content/skills.ts';
import { gdp } from '../src/engine/economy/organic.ts';
import { activatePlan, deactivatePlan, planKY, quarterPlan, stagnant } from '../src/engine/economy/plan.ts';
import { eventHook } from '../src/engine/events.ts';
import { explain } from '../src/engine/explain.ts';
import { newGame1771 } from '../src/engine/gen/world1771.ts';
import { mulberry32, type Rng } from '../src/engine/rng.ts';
import { deserialize, migrate, serialize } from '../src/engine/save.ts';
import { checkCrises, resolveCrisis } from '../src/engine/systems/crises.ts';
import { GROUPS, terms, weigh } from '../src/engine/systems/groups.ts';
import { banIdeology, canBan, culturalProx, ideoStatus, inPulse, pickIdeology, pulseRevolution, yearIdeologies } from '../src/engine/systems/ideology.ts';
import { peoplesOf } from '../src/engine/systems/geo.ts';
import { hazards, monthLeader } from '../src/engine/systems/leaders.ts';
import { decree, decreeDelay, enactDue, leverRange, setLever, vetoCheck } from '../src/engine/systems/policy.ts';
import { leaderTitle, pConst, regimeLabel, syncRegime } from '../src/engine/systems/regime.ts';
import { buySkill, canBuySkill, GOALS, skillMods, yearSkills } from '../src/engine/systems/skills.ts';
import { adultMean, secMean } from '../src/engine/systems/society.ts';
import { treasury } from '../src/engine/systems/state.ts';
import { trading } from '../src/engine/systems/trade.ts';
import { step } from '../src/engine/tick.ts';
import { SCHEMA_VERSION, type Country, type CrisisId, type Era, type GameEvent, type GameState, type IdeologyId } from '../src/engine/types.ts';
import { available, rateCap } from '../src/engine/unlock.ts';
import { keepPeace, stripIdeologies, stripIndustry, stripSociety } from './helpers.ts';

afterEach(() => (eventHook.on = undefined));

const finite = (v: unknown): boolean => (typeof v === 'number' ? Number.isFinite(v) : !v || typeof v !== 'object' || Object.values(v).every(finite));
const sovs = (s: GameState) => s.world.countries.filter((c) => c.pol);
const find = (s: GameState, ok: (c: Country) => boolean = () => true) => sovs(s).find(ok)!;
const only = (c: Country, id?: CrisisId) => (c.pol!.cooldown = Object.fromEntries(Object.keys(CRISES).filter((k) => k !== id).map((k) => [k, 1e9])));
const total = (c: Country) => IDEOLOGIES.reduce((t, m) => t + c.pol!.ideo.share[m], 0);
/** Põe uma família no poder, com força própria. */
const enthrone = (c: Country, m: IdeologyId, share = 0.5) => {
  const I = c.pol!.ideo;
  for (const k of IDEOLOGIES) I.share[k] = k === m ? share : (1 - share) / 12;
  I.active = IDEOLOGIES.filter((k) => k === m || I.share[k] >= 0.15);
  c.pol!.leader.ideology = m;
};
/** Rng que devolve os valores dados e depois um mulberry. */
const rig = (...first: number[]): Rng => {
  const r = mulberry32(7), next = r.next;
  r.next = () => first.shift() ?? next();
  return r;
};

describe('ideologias', () => {
  it('em 1771 todos são conservadores, o liberalismo só aparece onde há cidades e leitores, e nenhum sorteio é gasto', () => {
    let emergent = 0;
    for (let seed = 1; seed <= 10; seed++)
      for (const c of sovs(newGame1771(seed))) {
        const I = c.pol!.ideo, open = c.demo.urban >= 0.12 && c.demo.literacy >= 0.3;
        expect([c.pol!.leader.ideology, I.active, I.banned, I.owned]).toEqual(['conservatism', ['conservatism'], [], []]);
        expect(total(c)).toBeCloseTo(1, 12);
        expect(ideoStatus(c, 'liberalism')).toBe(open ? 'emergent' : 'latent');
        emergent += +open;
        const r = mulberry32(1);
        expect(pickIdeology(r, c, 'normal')).toBe('conservatism');
        expect(r.next()).toBe(mulberry32(1).next());
      }
    expect(emergent).toBeGreaterThan(0);
  });

  it('a proximidade lê os dois lados: povo em comum sozinho não basta, nem valores sozinhos sem serem parecidos', () => {
    const s = newGame1771(5), [a, b] = sovs(s), none = new Map([[a.id, new Set([1])], [b.id, new Set([2])]]), same = new Map([[a.id, new Set([1])], [b.id, new Set([1])]]);
    for (const k of ['sec', 'evi'] as const) b.soc[k] = [...a.soc[k]];
    expect(culturalProx(a, b, same)).toBeCloseTo(1, 12);
    expect(culturalProx(a, b, none)).toBeCloseTo(0.55, 12);
    b.soc.sec = a.soc.sec.map((v) => v + 0.6);
    expect(culturalProx(a, b, same)).toBeCloseTo(0.45, 12);
    expect(culturalProx(a, b, none)).toBe(0);
    expect(secMean(a)).toBe(adultMean(a, a.soc.sec));
  });

  it('as forças somam 1 e ficam entre 0 e 1 por 150 anos, e quem governa está sempre entre as ativas', () => {
    const s = newGame1771(1003), seen = new Set<IdeologyId>();
    for (let m = 0; m < 1800; m++) {
      step(s, []);
      if (s.month === 1)
        for (const c of sovs(s)) {
          const I = c.pol!.ideo;
          expect(total(c)).toBeCloseTo(1, 9);
          expect(IDEOLOGIES.every((k) => I.share[k] >= 0 && I.share[k] <= 1)).toBe(true);
          expect(I.active).toContain(c.pol!.leader.ideology);
          I.active.forEach((k) => seen.add(k));
        }
    }
    for (const m of ['liberalism', 'nationalism', 'socialism'] as const) expect(seen.has(m), m).toBe(true);
  }, 20_000);

  it('uma família entra com 15%, ou 12% numa onda, e só sai abaixo de 10%', () => {
    const active = (share: number, wave: number, was: boolean) => {
      const s = newGame1771(5), c = find(s), I = c.pol!.ideo;
      s.world.global.globalWaveRev = wave;
      enthrone(c, 'conservatism', 0.8);
      for (const k of IDEOLOGIES) I.share[k] = k === 'fascism' ? share : k === 'conservatism' ? 1 - share : 0;
      I.active = was ? ['conservatism', 'fascism'] : ['conservatism'];
      c.demo.literacy = 0; // sem leitura, imprensa nem comércio o ano quase não mexe nas forças
      c.policy.rates.censorship = 100;
      c.econ.open = 0;
      yearIdeologies(s);
      return I.active.includes('fascism');
    };
    expect([active(0.17, 0, false), active(0.135, 0, false), active(0.14, 1, false), active(0.135, 0, true), active(0.09, 0, true)]).toEqual([true, false, true, true, false]);
  });

  it('uma revolução de janeiro ainda serve de exemplo no janeiro seguinte, e vira a cabeça do vizinho parecido e agitado na hora', () => {
    const s = newGame1771(5), [c, o, calm] = sovs(s);
    s.tickIndex = 12;
    enthrone(c, 'liberalism');
    for (const x of [o, calm]) {
      for (const k of ['sec', 'evi'] as const) x.soc[k] = [...c.soc[k]];
      x.pol!.psi.v = x === o ? 0.6 : 0.3;
    }
    const before = [o, calm].map((x) => x.pol!.ideo.share.liberalism);
    expect(culturalProx(o, c, peoplesOf(s.world))).toBeGreaterThan(0.5);
    pulseRevolution(s, c);
    expect([inPulse(c, 12), inPulse(c, 24), inPulse(c, 25)]).toEqual([true, true, false]);
    expect(o.pol!.ideo.share.liberalism).toBeGreaterThan(before[0] + 0.02);
    expect(calm.pol!.ideo.share.liberalism).toBe(before[1]);
    expect(total(o)).toBeCloseTo(1, 12);
  });

  it('a revolução tira o conservadorismo do poder mesmo onde só ele disputa, e a rua pode eleger uma família proscrita', () => {
    const s = newGame1771(5), c = find(s), I = c.pol!.ideo;
    expect(pickIdeology(mulberry32(1), c, 'revolution')).toBe('liberalism');
    expect(I.active).toEqual(['liberalism', 'conservatism']);
    expect(I.share.liberalism).toBeGreaterThan(0.2);
    enthrone(c, 'conservatism', 0.1);
    I.share.leninism = 0.9;
    I.active = ['conservatism', 'leninism'];
    I.banned = ['leninism'];
    for (let k = 0; k < 20; k++) expect(pickIdeology(mulberry32(k), c, 'normal')).toBe('conservatism');
    expect(pickIdeology(rig(0.9), c, 'revolt')).toBe('leninism');
    expect(I.banned).toEqual([]);
  });

  it('a queda da monarquia em 1848 conta como revolução', () => {
    const s = newGame1771(5), c = find(s, (c) => c.regime === 'Monarquia Absoluta');
    s.playerId = c.id;
    s.tickIndex = 900;
    c.pol!.groups.FA.loy = 0.1; // sem tropa, o regime cai
    c.pol!.crisis = { id: 'wave1848', opened: 899, trigger: {} };
    expect(resolveCrisis(s, 2)).toBe(true);
    expect([c.pol!.ideo.pulse, c.pol!.leader.ideology]).toEqual([900, 'liberalism']);
  });

  it('proscrever: nunca quem governa, nem numa democracia liberal; legalizar sempre pode', () => {
    const s = newGame1771(5), c = find(s), events: GameEvent[] = [];
    eventHook.on = (e) => events.push(e);
    expect(canBan(c, 'conservatism').falta).toEqual(['família fora do poder']);
    const { SIN, IE, EA } = structuredClone(c.pol!.groups);
    expect(banIdeology(s, c, 'socialism')).toBe(true);
    expect(c.pol!.ideo.banned).toEqual(['socialism']);
    expect(c.pol!.groups.SIN.loy).toBeLessThan(SIN.loy);
    expect(c.pol!.groups.IE.loy).toBeLessThan(IE.loy);
    expect(c.pol!.groups.EA.loy).toBe(EA.loy);
    Object.assign(c.axes, { her: 0, pol: 0.6, lib: 0.85, leg: 0.6 });
    syncRegime(s, c);
    expect(canBan(c, 'anarchism').ok).toBe(false);
    expect(banIdeology(s, c, 'anarchism')).toBe(false);
    expect(banIdeology(s, c, 'socialism')).toBe(true);
    expect(c.pol!.ideo.banned).toEqual([]);
    expect(events.filter((e) => e.kind === 'ban').map((e) => e.banned)).toEqual([true, false]);
  });

  it('num país industrial sem voto, proscrever a esquerda legal alimenta a clandestina', () => {
    const run = (ban: boolean) => {
      const s = newGame1771(5), c = find(s, (c) => c.demo.literacy > 0.3), I = c.pol!.ideo;
      c.econ.theta = 0.25;
      Object.assign(c.axes, { pol: 0.1 });
      c.policy.rates.censorship = 50;
      I.share.socialism = 0.2;
      I.share.conservatism -= 0.2;
      if (ban) I.banned = ['socialism'];
      for (let k = 0; k < 10; k++) yearIdeologies(s);
      return I.share;
    };
    const free = run(false), banned = run(true);
    expect(banned.socialism).toBeLessThan(free.socialism);
    expect(banned.leninism + banned.anarchism).toBeGreaterThan(free.leninism + free.anarchism);
  });

  it('a força do liberalismo empurra a constituição, e a família no poder muda a lealdade', () => {
    const s = newGame1771(5), c = find(s), before = pConst(c);
    const sum = (g: 'GC' | 'SIN') => terms(s, c, g).reduce((t, [, v]) => t + v, 0), gc = sum('GC'), sin = sum('SIN');
    expect(Object.fromEntries(terms(s, c, 'GC')).ideology).toBe(0);
    enthrone(c, 'socialism');
    expect(sum('GC') - gc).toBeCloseTo(0.025 * -3, 12);
    expect(sum('SIN') - sin).toBeCloseTo(0.025 * 3, 12);
    c.pol!.ideo.share.liberalism = 0.3;
    expect(pConst(c)).toBeGreaterThan(before + 0.05);
  });

  it('a revolta leninista instaura o partido único, com Secretário-Geral', () => {
    const s = newGame1771(5), c = find(s, (c) => c.regime === 'Monarquia Absoluta'), p = c.pol!;
    enthrone(c, 'conservatism', 0.02);
    p.ideo.share.leninism = 0.98;
    p.ideo.active = ['conservatism', 'leninism'];
    p.psi.v = 0.9;
    p.leader.since = -600;
    const L = structuredClone(c);
    L.pol!.leader.age += 1 / 12;
    const h = hazards(L, s.tickIndex), order = ['death', 'abdication', 'coup', 'revolt', 'assassination'] as const;
    const all = order.reduce((t, k) => t + h[k], 0);
    const r = rig(0, (h.death + h.abdication + h.coup + h.revolt / 2) / all);
    const tail = r.next;
    let n = 0;
    r.next = () => (++n > 2 ? Math.max(0.9, tail()) : tail()); // o sorteio da família cai na última da lista
    monthLeader(s, c, r);
    expect([p.leader.ideology, c.regime, leaderTitle(c, s.world), c.privest, c.econ.serfdom]).toEqual(['leninism', 'Estado de Partido Único', 'Secretário-Geral', 0, false]);
    expect(regimeLabel(c)).toBe(c.regime);
    expect(p.ideo.pulse).toBe(s.tickIndex);
    p.leader.ideology = 'fascism';
    expect(leaderTitle(c, s.world)).not.toBe('Secretário-Geral');
  });
});

describe('habilidades', () => {
  it('são 104 nós únicos, 8 por família, e todo requisito é da mesma família e da camada de baixo', () => {
    expect([SKILLS.length, new Set(SKILLS.map((k) => k.id)).size, new Set(SKILLS.map((k) => k.label)).size > 95]).toEqual([104, 104, true]);
    for (const m of IDEOLOGIES) expect(SKILLS.filter((k) => k.ideology === m).map((k) => k.tier)).toEqual([0, 0, 0, 1, 1, 1, 2, 2]);
    for (const k of SKILLS) {
      expect(k.effects.length, k.id).toBeGreaterThan(0);
      for (const e of k.effects) if (e[0] === '>') expect(e.slice(1) in DECREE, e).toBe(true);
      for (const e of k.effects) if (e[0] === '+' || e[0] === '-') expect(GROUPS, e).toContain(e.slice(1));
      if (k.tier) expect([SKILL.get(k.req!)!.ideology, SKILL.get(k.req!)!.tier]).toEqual([k.ideology, k.tier - 1]);
    }
  });

  it('comprar pede pontos, requisito e a família no poder; fora do poder o bônus dorme e volta', () => {
    const s = newGame1771(5), c = find(s), I = c.pol!.ideo, before = treasury(c);
    expect(canBuySkill(c, 'con_altar').falta).toEqual(['mais 12,00 pontos']);
    I.pts = { conservatism: 40, liberalism: 40 };
    expect(canBuySkill(c, 'lib_press').falta).toEqual(['família no poder']);
    expect(canBuySkill(c, 'con_parish').falta).toEqual(['Trono e altar']);
    expect(canBuySkill(c, 'nada').ok).toBe(false);
    expect([buySkill(s, c, 'con_altar'), buySkill(s, c, 'con_altar'), buySkill(s, c, 'con_parish')]).toEqual([true, false, true]);
    expect([I.pts.conservatism, I.owned]).toEqual([40 - COST[0] - COST[1], ['con_altar', 'con_parish']]);
    expect([skillMods(c).mass, skillMods(c).trust, skillMods(c).loy]).toEqual([-0.05 - 0.08, 0.04, { IR: 0.03 }]);
    expect(Object.fromEntries(terms(s, c, 'IR')).skills).toBe(0.03);
    c.pol!.leader.ideology = 'liberalism';
    expect([skillMods(c).mass, skillMods(c).loy]).toEqual([0, {}]);
    c.pol!.leader.ideology = 'conservatism';
    expect(skillMods(c).trust).toBe(0.04);
    expect(treasury(c)).toBe(before);
  });

  it('todos os nós de uma família juntos não geram NaN, vazamento negativo nem juro abaixo de 1%', () => {
    for (const m of IDEOLOGIES) {
      const s = newGame1771(1002), c = find(s);
      enthrone(c, m, 0.9);
      c.pol!.ideo.owned = SKILLS.filter((k) => k.ideology === m).map((k) => k.id);
      for (let t = 0; t < 60; t++) (c.pol!.leader.ideology = m), step(s, []);
      expect(finite(s), m).toBe(true);
      expect(Math.min(...Object.values(c.fiscal.revenue)), m).toBeGreaterThanOrEqual(0);
      expect(c.fiscal.rSov, m).toBeGreaterThanOrEqual(0.005);
    }
  }, 20_000);

  it('o nó que facilita um decreto tira o veto e corta o prazo pela metade', () => {
    const s = newGame1771(5), c = find(s, (c) => c.econ.serfdom && available(s, c, 'abolishSerfdom').ok), { delay } = DECREE.abolishSerfdom;
    for (const g of GROUPS) c.pol!.groups[g].loy = 0.3;
    c.pol!.coalition = ['EA'];
    expect([vetoCheck(c, 'abolishSerfdom').by, decreeDelay(c, 'abolishSerfdom')]).toEqual([['EA'], delay]);
    c.pol!.ideo.owned = ['con_order', 'con_reform'];
    expect([vetoCheck(c, 'abolishSerfdom'), decreeDelay(c, 'abolishSerfdom')]).toEqual([{ by: [], debt: 0, iq: 0 }, delay / 2]);
    decree(s, c, 'abolishSerfdom');
    expect(c.policy.pending.map((p) => [p.id, p.due])).toEqual([['abolishSerfdom', s.tickIndex + delay / 2]]);
  });

  it('as 26 metas não mudam quando muda o que a tela só mostra como estimativa', () => {
    const s = newGame1771(5);
    for (const c of sovs(s)) {
      const met = () => IDEOLOGIES.map((m) => GOALS[m].map(([, done]) => done(c))), before = met();
      expect(before.flat().length).toBe(26);
      c.gdpPerCap *= 3;
      c.wageRatio *= 3;
      c.pop *= 3;
      for (const k of ['urban', 'literacy', 'tfr', 'e0', 'gini'] as const) c.demo[k] = 0.97;
      c.sfc.u = 0.3;
      c.fiscal.iq = 0.97;
      Object.assign(c.soc, { trustGen: 0.97, crime: 0.97, cc: 0.01 });
      Object.assign(c.pol!.psi, { v: 0.99, elite: 0.9, mass: 0.9 });
      for (const g of GROUPS) c.pol!.groups[g].loy = 0.01;
      expect(met()).toEqual(before);
    }
  });

  it('em janeiro a família no poder ganha 1 ponto e mais 0,75 por meta', () => {
    const s = newGame1771(5), c = find(s);
    c.axes.her = 0.9;
    c.debtPct = 300;
    yearSkills(c);
    expect(c.pol!.ideo.pts).toEqual({ conservatism: 1.75 });
  });

  it('comprar ou proscrever duas vezes na fila cancela a ordem', () => {
    const s = newGame1771(5), q: Command[] = [];
    const { rates } = find(s).policy;
    issue(q, { kind: 'buySkill', id: 'con_altar' }, 1, rates);
    issue(q, { kind: 'banIdeology', id: 'socialism' }, 1, rates);
    issue(q, { kind: 'buySkill', id: 'con_altar' }, 1, rates);
    expect(q.map((c) => c.kind)).toEqual(['banIdeology']);
  });
});

describe('arrendamento fiscal', () => {
  it('libera a terra acima de 5% sem cadastro, e abolir devolve o teto', () => {
    const s = newGame1771(5), c = find(s, (c) => c.fiscal.taxFarming && c.kcad <= 0.4);
    expect(c.policy.rates.land).toBeLessThanOrEqual(5);
    Object.assign(c, { kcad: 0.3, cest: 0.4 });
    expect(leverRange(c, 'land')[1]).toBeGreaterThan(5);
    expect(rateCap(c, 'land', LEVER.land.max)).toBe(20);
    c.policy.rates.land = 14;
    for (const g of GROUPS) c.pol!.groups[g].loy = 0.9;
    decree(s, c, 'abolishTaxFarming');
    s.tickIndex = c.policy.pending[0].due;
    enactDue(s, c);
    expect([c.fiscal.taxFarming, c.policy.rates.land]).toEqual([false, 5]);
    setLever(s, c, 'land', 14);
    expect([c.policy.rates.land, rateCap(c, 'land', LEVER.land.max), rateCap(Object.assign(c, { kcad: 0.41 }), 'land', LEVER.land.max)]).toEqual([5, 5, 20]);
  });
});

/** O motor ainda não chega à Era 4 (Fase 8), e o tipo não a conhece. */
const ERA4 = 4 as number as Era;
describe('planificação (estado forçado: o motor para na Era 2)', () => {
  /** País industrial leninista na Era 4, depois de alguns anos de mercado. */
  const soviet = (seed = 5) => {
    const s = keepPeace(newGame1771(seed)), c = find(s, (c) => c.regime === 'Monarquia Absoluta');
    for (let m = 0; m < 36; m++) (c.pol!.crisis = null), step(s, []);
    s.playerId = c.id;
    enthrone(c, 'leninism', 0.9);
    c.era = ERA4;
    c.cest = 0.6;
    Object.assign(c.econ, { theta: 0.15, aInd: 2 * c.econ.yAgr / (c.econ.agrLabor * c.pop) });
    only(c);
    for (let m = 0; m < 12; m++) step(s, []);
    return { s, c };
  };

  it('só abre na Era 4, com leninistas no poder e Estado capaz, e caduca se eles caírem no prazo', () => {
    const { s, c } = soviet();
    expect(available(s, c, 'centralPlanning')).toEqual({ ok: true, falta: [] });
    for (const era of [0, 1, 2] as const) expect(available(s, Object.assign(c, { era }), 'centralPlanning').ok).toBe(false);
    c.era = ERA4;
    expect(available(s, Object.assign(c, { cest: 0.45 }), 'centralPlanning').ok).toBe(false);
    c.cest = 0.6;
    expect(available(s, c, 'marketReform').ok).toBe(false);
    for (const g of GROUPS) c.pol!.groups[g].loy = 0.9;
    decree(s, c, 'centralPlanning');
    expect(c.policy.pending.map((p) => p.id)).toEqual(['centralPlanning']);
    c.pol!.leader.ideology = 'conservatism';
    s.tickIndex = c.policy.pending[0].due;
    enactDue(s, c);
    expect([c.econ.plan, c.policy.pending]).toEqual([null, []]);
  });

  it('entrar e sair preserva o PIB e o hiato, sem revolta fiscal nem uma burocracia com metade do poder', () => {
    // O salto de indústria que o teste força deixa o país em pleno ciclo: o hiato se compara com o de um gêmeo que não mudou de regime econômico
    const drift = (w: GameState) => {
      const k = w.world.countries[c.id], was = k.sfc.gap;
      for (let m = 0; m < 3; m++) step(w, []);
      return k.sfc.gap - was;
    };
    const { s, c } = soviet(), y = gdp(c), market = structuredClone(s);
    activatePlan(s, c);
    expect(gdp(c) / y).toBeCloseTo(1, 9);
    expect(treasury(c)).toBeGreaterThan(45);
    c.pol!.cooldown.fiscalRevolt = 0;
    expect(Math.abs(drift(s) - drift(market))).toBeLessThan(0.03);
    expect(c.pol!.crisis?.id).not.toBe('fiscalRevolt');
    weigh(s, c);
    expect(c.pol!.groups.BUR.w).toBeLessThan(0.35);
    const mid = gdp(c), planned = structuredClone(s);
    deactivatePlan(s, c);
    expect([c.econ.plan, +(gdp(c) / mid).toFixed(9)]).toEqual([null, 1]);
    expect(Math.abs(drift(s) - drift(planned))).toBeLessThan(0.03);
  });

  it('cresce com a reserva rural, estagna depois, e o mundo continua fechando', () => {
    const { s, c } = soviet();
    activatePlan(s, c);
    const theta = c.econ.theta, a = c.econ.plan!.a;
    let opened = -1;
    for (let y = 0; y < 120 && opened < 0; y++) {
      only(c, 'bankingCrisis');
      c.debtPct = Math.min(60, c.debtPct); // aqui ninguém resolve a crise da Coroa, que ignora a carência com o serviço acima de 80%
      for (let m = 0; m < 12; m++) {
        enthrone(c, 'leninism', 0.9);
        step(s, []);
        const all = s.world.countries.filter(trading), ca = all.map((x) => (x.sfc.ca * gdp(x)) / 100), scale = all.reduce((t, x) => t + gdp(x), 0);
        expect(Math.abs(ca.reduce((t, v) => t + v, 0)) / scale).toBeLessThan(1e-12);
        expect(c.pol!.crisis?.id).not.toBe('bankingCrisis'); // não existe na planificação, mesmo com a carência vencida
        c.pol!.crisis = null;
      }
      if (y === 9) expect([c.econ.theta > theta + 0.05, c.econ.plan!.a > a * 1.1]).toEqual([true, true]);
      if (stagnant(c)) opened = y;
    }
    expect(opened).toBeGreaterThan(15);
    expect(planKY(c)).toBeGreaterThan(2.2 * c.econ.plan!.ky0);
    expect(finite(s)).toBe(true);
    only(c, 'planStagnation');
    checkCrises(s, c, mulberry32(1));
    expect(c.pol!.crisis?.id).toBe('planStagnation');
    for (const k of ['revenue', 'gdp'] as const) {
      const now = structuredClone(c), was = structuredClone(c);
      was.econ.plan!.k *= 0.8;
      was.econ.plan!.a *= 0.9;
      const e = explain(k, s, [was, now], now)!;
      expect(e.drivers.map((d) => d.key), k).toContain(k === 'gdp' ? 'industry' : 'structure');
      expect(finite(e), k).toBe(true);
    }
    expect(resolveCrisis(s, 1)).toBe(true);
    expect(c.econ.plan).toBeNull();
  }, 20_000);

  it('a CES devolve o produto da entrada, e o capital sozinho rende cada vez menos', () => {
    const { s, c } = soviet();
    activatePlan(s, c);
    const p = c.econ.plan!, y0 = c.econ.yInd;
    expect(y0).toBeCloseTo(p.y0, 6);
    expect(quarterPlan(c)).toBeGreaterThan(c.econ.theta);
  });
});

describe('determinismo e save v11', () => {
  it('replay com compra de habilidade e proscrição é idêntico', () => {
    const run = () => {
      const s = newGame1771(1002), c = find(s);
      s.playerId = c.id;
      for (let m = 0; m < 240; m++) {
        c.pol!.crisis = null;
        step(s, [...(m === 150 ? [{ kind: 'buySkill', id: 'con_altar', tickIndex: 150 } as Command] : []), ...(m === 160 ? [{ kind: 'banIdeology', id: 'socialism', tickIndex: 160 } as Command] : [])]);
      }
      return { owned: c.pol!.ideo.owned, banned: c.pol!.ideo.banned, save: serialize(s) };
    };
    const a = run();
    expect([a.owned, a.banned]).toEqual([['con_altar'], ['socialism']]);
    expect(run().save).toBe(a.save);
    expect(a.save.length).toBeLessThan(1e6);
  });

  it('v10 → v11: mesma economia e mesmo líder, todos conservadores, carência da crise nova, com ou sem país escolhido', () => {
    for (const player of [true, false]) {
      const s = keepPeace(newGame1771(1002)), me = find(s);
      if (player) s.playerId = me.id;
      for (let m = 0; m < 240; m++) (me.pol!.crisis = null), step(s, []);
      const v10 = { ...stripIdeologies(JSON.parse(serialize(s))), schemaVersion: 10 }, m = migrate(structuredClone(v10));
      expect([m.schemaVersion, m.quarters, m.history.map((row) => row.slice(0, -1))]).toEqual([SCHEMA_VERSION, [], v10.history]); // a última coluna é a inflação (v16)
      m.world.countries.forEach((x, i) => {
        const { pol, econ, fiscal } = structuredClone(x), o = v10.world.countries[i];
        expect(stripIdeologies({ world: { countries: [{ ...structuredClone(x), pol, econ, fiscal }] } }).world.countries[0]).toEqual(o);
        if (x.pol) expect([x.pol.leader.ideology, total(x).toFixed(9), x.pol.cooldown.planStagnation]).toEqual(['conservatism', '1.000000000', m.tickIndex + 12]);
      });
      expect(migrate(structuredClone(v10))).toEqual(m);
      expect(deserialize(serialize(m))).toEqual(m);
      for (let t = 0; t < 60; t++) (m.world.countries[me.id].pol!.crisis = null), step(m, []);
      expect(finite(m)).toBe(true);
    }
  });

  it('um save antigo, sem política, chega à v11 sem NaN', () => {
    const s = newGame1771(1002);
    for (let m = 0; m < 24; m++) step(s, []);
    const v5: any = { ...stripSociety(stripIndustry(JSON.parse(serialize(s)))), schemaVersion: 5 }, m = migrate(v5);
    expect([m.schemaVersion, finite(m)]).toEqual([SCHEMA_VERSION, true]);
    for (const c of sovs(m)) expect(c.pol!.leader.ideology).toBe('conservatism');
    for (let t = 0; t < 60; t++) step(m, []);
    expect(finite(m)).toBe(true);
  });
});
