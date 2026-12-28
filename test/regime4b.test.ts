// Fase 4b: rótulos que emergem dos eixos, líderes A6, golpes e junta, vontade do governante, veto, onda de 1848 e save v10.
import { afterEach, describe, expect, it } from 'vitest';
import { issue, type Command } from '../src/engine/commands.ts';
import { CRISES } from '../src/engine/content/crises.ts';
import { gdp } from '../src/engine/economy/organic.ts';
import { eventHook } from '../src/engine/events.ts';
import { noModern } from '../src/engine/content/levers.ts';
import { newGame1771 } from '../src/engine/gen/world1771.ts';
import { mulberry32, type Rng } from '../src/engine/rng.ts';
import { deserialize, migrate, serialize } from '../src/engine/save.ts';
import { checkCrises, optionOk, resolveCrisis } from '../src/engine/systems/crises.ts';
import { COALITION, GROUPS } from '../src/engine/systems/groups.ts';
import { A61, hazards, hereditary, hNat, monthLeader, newLeader, pCoup, personalize, rowOf, succession } from '../src/engine/systems/leaders.ts';
import { agencyOf, decree, enactDue, leverRange, setLever, vetoCheck, vetoPlayers } from '../src/engine/systems/policy.ts';
import { checkRegime, coalitionOf, igniteWave, leaderTitle, pConst, regimeLabel, syncRegime, TITLE } from '../src/engine/systems/regime.ts';
import { treasury } from '../src/engine/systems/state.ts';
import { step } from '../src/engine/tick.ts';
import { SCHEMA_VERSION, type Axes, type Country, type CrisisId, type GameEvent, type GameState } from '../src/engine/types.ts';
import { available, isDemocracy } from '../src/engine/unlock.ts';
import { paint } from '../src/ui/lenses.ts';
import { keepPeace, stripRegimes } from './helpers.ts';

afterEach(() => (eventHook.on = undefined));

const finite = (v: unknown): boolean => (typeof v === 'number' ? Number.isFinite(v) : !v || typeof v !== 'object' || Object.values(v).every(finite));
const find = (s: GameState, ok: (c: Country) => boolean = () => true) => s.world.countries.find((c) => c.pol && ok(c))!;
const king = (c: Country) => c.regime === 'Monarquia Absoluta' && c.archetype === 'agrario';
const setLoy = (c: Country, v: number) => GROUPS.forEach((g) => (c.pol!.groups[g].loy = v));
/** Todas as crises travadas, menos uma. */
const only = (c: Country, id: CrisisId) => (c.pol!.cooldown = Object.fromEntries(Object.keys(CRISES).filter((k) => k !== id).map((k) => [k, 1e9])));
/** Rng que devolve os valores dados e depois um mulberry. */
const rig = (...first: number[]): Rng => {
  const r = mulberry32(7), next = r.next;
  r.next = () => first.shift() ?? next();
  return r;
};
/** Sorteios que fazem monthLeader escolher uma saída. */
const exit = (c: Country, t: number, kind: 'death' | 'coup' | 'revolt'): [number, number] => {
  const L = structuredClone(c);
  L.pol!.leader.age += 1 / 12;
  const h = hazards(L, t), order = ['death', 'abdication', 'coup', 'revolt', 'assassination'] as const;
  const total = order.reduce((a, k) => a + h[k], 0), before = order.slice(0, order.indexOf(kind)).reduce((a, k) => a + h[k], 0);
  return [0, (before + h[kind] / 2) / total];
};
const ZERO: Axes = { pol: 0, lib: 0, leg: 0, pers: 0, mil: 0, part: 0, cler: 0, olig: 0, her: 0 };

describe('rótulos, títulos e coalizões', () => {
  it('em 1771 os eixos dão o rótulo sorteado, e 25% a 55% dos reis hereditários são imperadores', () => {
    let kings = 0, emperors = 0;
    for (let seed = 1000; seed < 1020; seed++) {
      const { world } = newGame1771(seed);
      for (const c of world.countries) {
        expect(regimeLabel(c), `${seed} ${c.name}`).toBe(c.regime);
        if (c.pol && hereditary(c)) kings++, (emperors += +(leaderTitle(c, world) === 'Imperador'));
      }
    }
    expect(emperors / kings).toBeGreaterThan(0.25);
    expect(emperors / kings).toBeLessThan(0.55);
  }, 20_000);

  // [rótulo, eixos, rótulo de antes (quando importa), linha A6.1]
  const CASES: [string, Partial<Axes>, string, string][] = [
    ['Monarquia Absoluta', { her: 0.9 }, '', 'primo'],
    ['Monarquia Absoluta Mercantil', { her: 0.9 }, 'Monarquia Absoluta Mercantil', 'primo'],
    ['Império Patrimonial', { her: 0.9 }, 'Império Patrimonial', 'primo'],
    ['Monarquia Limitada', { her: 0.9, leg: 0.5 }, 'Império Patrimonial', 'primo'],
    ['Monarquia Eletiva', { olig: 0.8, pers: 0.7 }, 'Monarquia Eletiva', 'eletiva'], // um rei eleito forte não vira ditador
    ['Monarquia Constitucional', { her: 0.9, pol: 0.5, lib: 0.4 }, '', 'demParl'],
    ['Democracia Parlamentar', { pol: 0.5, lib: 0.4, leg: 0.6 }, '', 'demParl'],
    ['República Presidencial', { pol: 0.5, lib: 0.4, leg: 0.38 }, '', 'demPres'],
    ['Império Bonapartista', { pers: 0.75, mil: 0.9, pol: 0.2 }, 'Império Bonapartista', 'personal'], // nem o general vira junta
    ['Ditadura Militar', { pers: 0.75, mil: 0.9, pol: 0.2 }, '', 'junta'],
    ['Teocracia', { cler: 0.8 }, '', 'partido'],
    ['Estado de Partido Único', { part: 0.9 }, '', 'partido'],
    ['Autocracia Eleitoral', { pol: 0.3, pers: 0.5 }, '', 'personal'],
    ['Ditadura Personalista', { pers: 0.6 }, '', 'personal'],
    ['República Oligárquica', { olig: 0.8 }, '', 'republica'],
    ['República Censitária', { leg: 0.4 }, '', 'republica'],
    ['República Revolucionária', { pol: 0.5, lib: 0.4, leg: 0.6 }, '', 'republica'],
  ];

  it('os 17 rótulos têm eixos que levam a eles, título, linha da A6.1, coalizão própria e cor na lente', () => {
    const s = newGame1771(5), c = find(s), before = structuredClone(COALITION);
    expect(CASES.map(([r]) => r).sort()).toEqual(Object.keys(TITLE).sort());
    for (const [regime, axes, was, row] of CASES) {
      Object.assign(c, { axes: { ...ZERO, ...axes }, regime: was || 'República Oligárquica' });
      c.pol!.revSince = regime === 'República Revolucionária' ? 0 : -1;
      expect(regimeLabel(c)).toBe(regime);
      c.regime = regime;
      expect(rowOf(regime), regime).toBe(row);
      expect(A61[rowOf(regime)]).toBeDefined();
      const list = coalitionOf(c);
      expect(list.length, regime).toBeGreaterThan(1);
      list.push('IR');
      expect(coalitionOf(c)).not.toEqual(list);
      const { fill, legend } = paint('regime', s.world, [], 5, 1771);
      expect(fill[c.capital], regime).not.toBe(legend.at(-1)!.color);
    }
    expect(COALITION).toEqual(before);
  });

  it('tirar a Igreja do poder não transforma o rei eleito em doge', () => {
    const s = newGame1771(5), c = find(s, (c) => c.regime === 'Monarquia Eletiva');
    c.axes.cler = 0;
    syncRegime(s, c);
    expect([c.regime, leaderTitle(c, s.world)]).toEqual(['Monarquia Eletiva', 'Rei Eleito']);
  });

  it('entrar na Monarquia Constitucional traz um primeiro-ministro, e sair dela traz um rei', () => {
    const s = newGame1771(5), c = find(s, king), old = c.pol!.leader, seen: GameEvent[] = [];
    eventHook.on = (e) => e.kind === 'regime' && seen.push(e);
    s.tickIndex = 24;
    Object.assign(c.axes, { pol: 0.6, lib: 0.5, leg: 0.6 });
    syncRegime(s, c);
    expect([c.regime, leaderTitle(c, s.world), hereditary(c), rowOf(c.regime)]).toEqual(['Monarquia Constitucional', 'Primeiro-Ministro', false, 'demParl']);
    const pm = c.pol!.leader;
    expect(pm).not.toBe(old);
    expect(seen[0]).toMatchObject({ regime: 'Monarquia Constitucional', leader: pm.name, old: old.name, reign: 24 });
    syncRegime(s, c); // nada mudou: o mesmo governo
    expect(c.pol!.leader).toBe(pm);
    c.axes.pol = 0.3;
    syncRegime(s, c);
    expect(c.regime).toBe('Monarquia Limitada');
    expect(c.pol!.leader).not.toBe(pm);
    expect(hereditary(c)).toBe(true);
  });

  it('a coalizão troca com o regime; o pacto com as regiões sobrevive, menos sob generais', () => {
    const s = newGame1771(5), c = find(s, (c) => king(c) && c.soc.minority > 0);
    c.soc.autonomy = true;
    c.pol!.coalition = [...c.pol!.coalition, 'GER'];
    Object.assign(c.axes, { leg: 0.5, pers: 0.6 });
    syncRegime(s, c);
    expect(c.pol!.coalition).toEqual(['EA', 'GC', 'GER']);
    Object.assign(c.axes, { her: 0, mil: 0.9 });
    syncRegime(s, c);
    expect(c.regime).toBe('Ditadura Militar');
    expect(c.pol!.coalition).not.toContain('GER');
    expect(c.pol!.juntaSince).toBe(s.tickIndex);
  });
});

describe('líderes e golpes', () => {
  it('a mortalidade de 1771 não mudou, e com e0 de 70 anos a mediana de óbito sobe para perto de 73', () => {
    expect(hNat(50, 1)).toBeCloseTo((0.0035 / 12) * Math.exp(0.065 * 30), 15);
    const median = (e0: number) => {
      let cum = 0, age = 20;
      while (cum < Math.LN2) cum += hNat((age += 1 / 12), 1, e0);
      return age;
    };
    expect(median(32)).toBeGreaterThan(58);
    expect(median(32)).toBeLessThan(63);
    expect(median(70)).toBeGreaterThan(71); // o doc fala em 79, mas os parâmetros dele dão 72,7 (lideres-a6.md)
    expect(median(70)).toBeLessThan(75);
  });

  it('personalismo alto corta o golpe e multiplica o atentado; populista fica mais e corre mais risco', () => {
    const s = newGame1771(5), c = find(s, king);
    setLoy(c, 0.6);
    c.pol!.leader.heir = 2;
    c.axes.pers = 0.25;
    const weak = hazards(c, 0);
    c.axes.pers = 1;
    const strong = hazards(c, 0);
    expect(strong.coup / weak.coup).toBeCloseTo(0.4, 2);
    expect(strong.assassination / weak.assassination).toBeGreaterThan(3);
    Object.assign(c.axes, { her: 0, pol: 0.3, pers: 0.5 });
    c.regime = 'Autocracia Eleitoral';
    Object.assign(c.soc, { cc: 0, trustGen: 0.05 });
    c.pol!.psi.elite = 1;
    Object.assign(c.pol!.leader, { tPers: 0.7, tChar: 0.4 });
    const plain = hazards(c, 0);
    c.pol!.leader.tChar = 0.46;
    const populist = hazards(c, 0);
    expect(populist.abdication).toBeLessThan(0.5 * plain.abdication);
    expect(populist.coup).toBeGreaterThan(1.7 * plain.coup);
  });

  it('golpe frustrado fortalece o governante, e a personalização sai com ele', () => {
    const s = newGame1771(5), c = find(s, king), before = c.axes.pers, seen: string[] = [];
    eventHook.on = (e) => seen.push(e.kind);
    for (let k = 1; k <= 2; k++) {
      monthLeader(s, c, rig(...exit(c, s.tickIndex, 'coup'), 0.999));
      expect(c.axes.pers).toBeCloseTo(before + 0.1 * k, 12);
    }
    expect(seen).toEqual(['coupFailed', 'coupFailed']);
    expect(c.pol!.cooldown.militaryCoup).toBe(s.tickIndex + 36);
    expect(c.pol!.lastCoup).toBe(-1);
    c.axes.pers = 0.95;
    personalize(c, 0.15); // bate no teto: só conta o que subiu
    expect(c.pol!.leader.gain).toBeCloseTo(0.25, 12);
    succession(c, 0.99, mulberry32(1), 10);
    expect(c.axes.pers).toBeCloseTo(0.75, 12);
    expect(c.pol!.leader.gain).toBe(0);
  });

  it('numa dinastia o golpe só troca o rei; na república com exército politizado instala a junta, e um contragolpe mantém a data', () => {
    const s = newGame1771(5), c = find(s, king), d = find(s, (c) => c.regime === 'República Oligárquica');
    monthLeader(s, c, rig(...exit(c, 0, 'coup'), 0));
    expect([c.regime, c.pol!.lastCoup, c.pol!.juntaSince]).toEqual(['Monarquia Absoluta', 0, -1]);
    expect(c.pol!.leader.tMil).toBeGreaterThanOrEqual(0.65);
    d.axes.mil = 0.6;
    d.axes.pers = 0.6;
    d.pol!.leader.gain = 0.1;
    d.pol!.revSince = 0; // o golpe também encerra a república revolucionária
    s.tickIndex = 12;
    monthLeader(s, d, rig(...exit(d, 12, 'coup'), 0));
    expect([d.regime, leaderTitle(d, s.world), d.pol!.juntaSince, d.pol!.revSince]).toEqual(['Ditadura Militar', 'General', 12, -1]);
    expect([d.axes.leg, d.axes.her, d.axes.pers]).toEqual([0, 0, 0.35]);
    expect(d.policy.rates.censorship).toBeGreaterThanOrEqual(70);
    const general = d.pol!.leader;
    s.tickIndex = 40;
    expect(hazards(d, 40).abdication).toBe(0); // a saída regular é o juntaExit
    monthLeader(s, d, rig(...exit(d, 40, 'coup'), 0));
    expect(d.pol!.leader).not.toBe(general);
    expect([d.pol!.juntaSince, d.pol!.lastCoup]).toEqual([12, 40]);
    d.axes.mil = 0.2;
    syncRegime(s, d);
    expect(d.pol!.juntaSince).toBe(-1);
  });

  it('democracia rica resiste ao golpe, e general no poder também', () => {
    const c = find(newGame1771(5), king), base = pCoup(c);
    c.pol!.leader.tMil = 1;
    expect(pCoup(c)).toBeLessThan(base);
    Object.assign(c.axes, { pol: 0.6, lib: 0.6 });
    c.gdpPerCap = 9400;
    const poor = pCoup(c);
    c.gdpPerCap = 9600;
    expect(pCoup(c)).toBeLessThan(poor);
  });

  it('a morte do autocrata abre 36 meses de reforma; o sucessor preparado corta a disputa a um quarto e se gasta', () => {
    const s = newGame1771(5), c = find(s, king), p = c.pol!;
    s.tickIndex = 6;
    s.month = 7;
    monthLeader(s, c, rig(...exit(c, 6, 'death'), 0.99));
    expect(p.reformWindowUntil).toBe(42);
    Object.assign(p, { groomed: true });
    Object.assign(p.leader, { heir: 0, tDyn: 1 });
    c.axes.olig = 0.5;
    setLoy(c, 0.5);
    expect(succession(c, 0.2, mulberry32(1), 6)).toBe(false); // 0,2 > 0,49 ÷ 4
    expect(p.groomed).toBe(false);
    expect([p.groups.BUR.loy, p.groups.FA.loy]).toEqual([0.6, 0.6]);
    Object.assign(p.leader, { heir: 0, tDyn: 1 });
    expect(succession(c, 0.2, mulberry32(1), 6)).toBe(true);
    p.groomed = true;
    newLeader(mulberry32(1), 40, c, 6); // um golpe ou uma eleição também tiram a vez dele
    expect(p.groomed).toBe(false);
    s.tickIndex = 42;
    step(s, []);
    expect(p.reformWindowUntil).toBeLessThan(0);
  });
});

describe('vontade do governante e veto', () => {
  /** Monarca forte, sem pressão nenhuma. */
  const strongman = () => {
    const s = newGame1771(5), c = find(s, king), p = c.pol!;
    s.playerId = c.id;
    setLoy(c, 0.6);
    Object.assign(c.axes, { pers: 0.8, leg: 0.1 });
    Object.assign(p.leader, { tEdu: 0, tWest: 0.2 });
    Object.assign(p.groups.GC, { w: 0.05 });
    Object.assign(p.groups.IE, { w: 0.05 });
    p.psi.v = 0.3;
    c.fiscal.spending.debt = 0;
    return { s, c, p };
  };

  it('autocrata sem pressão recusa a constituição; com pressão cede contra a vontade, com prazo e perdas maiores', () => {
    const { s, c, p } = strongman();
    expect(pConst(c)).toBeLessThan(0.5);
    expect(agencyOf(c, 'grantConstitution')).toBe('blocked');
    expect(decree(s, c, 'grantConstitution', true)).toBe(false);
    expect(s.events).toMatchObject([{ kind: 'veto', decree: 'grantConstitution' }]);
    expect(s.events[0].by).toBeUndefined();
    p.groups.GC.w = p.groups.IE.w = 0.3;
    c.demo.literacy = 0.7;
    expect(pConst(c)).toBeGreaterThanOrEqual(0.5);
    expect(agencyOf(c, 'grantConstitution')).toBe('friction');
    expect(decree(s, c, 'grantConstitution')).toBe(true);
    expect(c.policy.pending).toMatchObject([{ due: 18, friction: true }]);
    const { trustGen } = c.soc, { iq } = c.fiscal;
    s.tickIndex = 18;
    enactDue(s, c);
    expect(p.groups.EA.loy).toBeCloseTo(0.6 - 0.3, 12);
    expect(p.groups.GC.loy).toBeCloseTo(0.6 + 0.15, 12);
    expect([c.soc.trustGen, c.fiscal.iq]).toEqual([expect.closeTo(trustGen - 0.04, 12), expect.closeTo(iq - 0.03, 12)]);
    p.leader.tEdu = 0.4; // um governante competente não precisa ser forçado
    expect(agencyOf(c, 'expandSuffrage')).toBe('aligned');
  });

  it('quem perde e está insatisfeito veta; negociar passa, com dívida declarada, integridade e 6 meses', () => {
    const s = newGame1771(5), c = find(s, (c) => king(c) && c.econ.serfdom && c.cest > 0.25), p = c.pol!;
    s.playerId = c.id;
    setLoy(c, 0.6);
    expect(vetoCheck(c, 'abolishSerfdom').by).toEqual([]);
    p.groups.EA.loy = 0.4;
    expect(decree(s, c, 'abolishSerfdom')).toBe(false);
    expect(s.events).toMatchObject([{ kind: 'veto', decree: 'abolishSerfdom', by: ['EA'] }]);
    const { debt, iq } = vetoCheck(c, 'abolishSerfdom');
    expect(debt).toBeCloseTo(0.65, 12);
    expect(decree(s, c, 'abolishSerfdom', true)).toBe(true);
    const net = c.debtPct - c.sfc.cash, was = c.fiscal.iq;
    s.tickIndex = 18;
    enactDue(s, c);
    expect(c.econ.serfdom).toBe(false);
    expect(s.events.at(-1)).toMatchObject({ kind: 'decree', debt });
    expect(c.debtPct - c.sfc.cash).toBeCloseTo(net + debt, 9);
    expect(c.fiscal.iq).toBeCloseTo(was - iq, 12);
  });

  it('um Legislativo forte dá veto ao maior grupo fora do governo', () => {
    const { c } = strongman(), p = c.pol!;
    c.axes.leg = 0.49;
    expect(vetoPlayers(c)).not.toContain('SIN');
    p.groups.SIN.w = 0.9;
    c.axes.leg = 0.5;
    expect(vetoPlayers(c)).toContain('SIN');
  });

  it('na República Presidencial um Congresso fragmentado veta decretos políticos, e só eles', () => {
    const s = newGame1771(5), c = find(s);
    Object.assign(c.axes, { her: 0, pol: 0.6, lib: 0.6, leg: 0.38, mil: 0.2, cler: 0.2, part: 0 });
    syncRegime(s, c);
    expect(c.regime).toBe('República Presidencial');
    c.soc.cc = 0.1;
    setLoy(c, 0.48); // acima de 0,45: nenhum grupo veta sozinho
    expect(vetoCheck(c, 'civilService').by).toEqual(['LEG']);
    expect(vetoCheck(c, 'patents').by).toEqual([]);
    setLoy(c, 0.6);
    expect(vetoCheck(c, 'civilService').by).toEqual([]);
  });

  it('a tela calcula veto e recusa pelo que o governo sabe, não pela lealdade real', () => {
    const { c, p } = strongman(), read = () => 0.6;
    const screen = () => [agencyOf(c, 'grantConstitution', read), vetoCheck(c, 'grantConstitution', read).by, vetoCheck(c, 'purgeCircle', read).by];
    const before = screen();
    setLoy(c, 0.1);
    p.psi.v = 0.1;
    expect(vetoCheck(c, 'grantConstitution').by).not.toEqual([]);
    expect(screen()).toEqual(before);
  });

  it('opção de crise promulga por cima do veto; subsídio do pão nunca é vetado', () => {
    const s = newGame1771(5), c = find(s, king);
    s.playerId = c.id;
    setLoy(c, 0.2);
    c.privest = 0.7;
    expect(decree(s, c, 'taxPrivileged')).toBe(false);
    c.pol!.crisis = { id: 'crownFiscal', opened: 0, trigger: { svc: 50, phi: 0.3 } };
    expect(resolveCrisis(s, 1)).toBe(true);
    expect(c.privest).toBeCloseTo(0.3, 12);
    expect(decree(s, c, 'breadSubsidy')).toBe(true);
  });

  it('passar a negociar troca a ordem na fila em vez de cancelar', () => {
    const c = find(newGame1771(5)), q: Command[] = [], { rates } = c.policy;
    issue(q, { kind: 'decree', id: 'abolishSerfdom' }, 1, rates);
    issue(q, { kind: 'decree', id: 'abolishSerfdom', negotiate: true }, 1, rates);
    expect(q).toEqual([{ kind: 'decree', id: 'abolishSerfdom', negotiate: true, tickIndex: 1 }]);
    issue(q, { kind: 'decree', id: 'abolishSerfdom', negotiate: true }, 1, rates);
    expect(q).toEqual([]);
  });

  it('democracia plena não passa de 20% de censura; nas outras, cada passo acima custa confiança', () => {
    const s = newGame1771(5), c = find(s);
    Object.assign(c.axes, { pol: 0.6, lib: 0.85 });
    c.policy.rates.censorship = 20;
    expect(leverRange(c, 'censorship')).toEqual([10, 20]);
    c.policy.rates.censorship = 50;
    expect(leverRange(c, 'censorship')).toEqual([40, 50]);
    c.axes.lib = 0.6;
    const { trustGen } = c.soc;
    setLever(s, c, 'censorship', 60);
    expect(c.soc.trustGen).toBeCloseTo(trustGen - 0.02, 12);
    setLever(s, c, 'censorship', 50);
    expect(c.soc.trustGen).toBeCloseTo(trustGen - 0.02, 12);
  });
});

describe('decretos de regime', () => {
  const ready = () => {
    const s = newGame1771(5), c = find(s, king);
    setLoy(c, 0.6);
    c.axes.pers = 0.5;
    return { s, c, p: c.pol! };
  };
  const run = (s: GameState, c: Country, id: Parameters<typeof decree>[2]) => {
    expect(decree(s, c, id), id).toBe(true);
    s.tickIndex += 12;
    enactDue(s, c);
  };

  it('constituição e sufrágio levam a Coroa à Monarquia Constitucional; o voto só cresce de novo em 15 anos', () => {
    const { s, c, p } = ready(), a = c.axes;
    Object.assign(a, { pol: 0.4, lib: 0.2, leg: 0.3, olig: 0.5 });
    Object.assign(c, { privest: 0.7 });
    c.policy.rates.censorship = 80;
    run(s, c, 'grantConstitution');
    expect([a.lib, a.leg, a.pers, c.privest, c.policy.rates.censorship].map((v) => +v.toFixed(9))).toEqual([0.4, 0.55, 0.25, 0.3, 50]);
    expect(a.pol).toBe(0.4);
    expect(c.regime).toBe('Monarquia Limitada');
    setLoy(c, 0.6); // a elite agrária, ferida pela constituição, vetaria o voto
    run(s, c, 'expandSuffrage');
    expect([a.pol, a.lib, a.olig].map((v) => +v.toFixed(9))).toEqual([0.53, 0.44, 0.42]);
    expect([c.regime, isDemocracy(c), p.suffrageUntil]).toEqual(['Monarquia Constitucional', true, 24 + 180]);
    const ctx = { year: s.year, world: s.world };
    expect(available(ctx, c, 'expandSuffrage').falta).toEqual(['15 anos desde a última ampliação do voto']);
    s.tickIndex = 203;
    step(s, []);
    expect(available(ctx, c, 'expandSuffrage').ok).toBe(false);
    c.pol!.crisis = null;
    step(s, []);
    expect(p.suffrageUntil).toBe(-1);
  });

  it('a coroa hereditária só serve à monarquia eletiva, e o decreto caduca se ela cair antes', () => {
    const s = newGame1771(5), c = find(s, (c) => c.regime === 'Monarquia Eletiva');
    expect(available(s, find(s, king), 'formalizeSuccession').ok).toBe(false);
    setLoy(c, 0.6);
    c.axes.leg = 0.3;
    const twin = structuredClone(s), d = twin.world.countries[c.id];
    run(s, c, 'formalizeSuccession');
    expect([c.axes.her, hereditary(c), c.regime]).toEqual([0.75, true, 'Monarquia Absoluta']);
    decree(twin, d, 'formalizeSuccession');
    d.regime = 'República Revolucionária';
    d.axes.her = 0;
    d.pol!.revSince = 0;
    twin.tickIndex = 12;
    enactDue(twin, d);
    expect([d.axes.her, d.policy.pending]).toEqual([0, []]);
  });

  it('preparar o sucessor não cria herdeiro; a purga concentra poder, custa Estado e nunca devolve capacidade', () => {
    const { s, c, p } = ready();
    Object.assign(p.leader, { age: 50, heir: 0 });
    run(s, c, 'groomSuccessor');
    expect([p.groomed, p.leader.heir]).toEqual([true, 0]);
    expect(available(s, c, 'groomSuccessor').falta).toEqual(['sucessor ainda não preparado']);
    Object.assign(c, { cest: 0.18 });
    p.vacuumUntil = 99;
    const fa = p.groups.FA.loy;
    expect(decree(s, c, 'purgeCircle')).toBe(true);
    expect([c.axes.pers, p.leader.gain, c.cest, p.vacuumUntil].map((v) => +v.toFixed(9))).toEqual([0.65, 0.15, 0.18, -1]);
    expect(p.groups.FA.loy).toBeCloseTo(fa + 0.1, 12);
    setLoy(c, 0.44);
    expect(vetoCheck(c, 'purgeCircle').by).toContain('FA'); // exército desleal perde com a purga
  });
});

describe('onda de 1848, saída da junta e rupturas da democracia', () => {
  it('só um dos 5 maiores PIB acende a onda, e ela some em 24 meses', () => {
    const s = newGame1771(5), g = s.world.global, sov = s.world.countries.filter((c) => c.pol).sort((a, b) => gdp(b) - gdp(a));
    igniteWave(s, sov[5]);
    expect(g.globalWaveRev).toBe(0);
    igniteWave(s, sov[4]);
    expect(g.globalWaveRev).toBe(1);
    for (const c of sov) c.pol!.cooldown.wave1848 = 1e9;
    for (let m = 0; m < 24; m++) step(s, []);
    expect(g.globalWaveRev).toBeCloseTo(0, 9);
  });

  const agitated = () => {
    const s = newGame1771(5), c = find(s, king);
    s.playerId = c.id;
    s.world.global.globalWaveRev = 0.9;
    c.pol!.psi.v = 0.55;
    only(c, 'wave1848');
    return { s, c, p: c.pol! };
  };

  it('a onda atinge a autocracia agitada e pula quem já está em revolução; sem tropa, reprimir derruba o regime', () => {
    const { s, c, p } = agitated();
    p.revSince = 0;
    checkCrises(s, c, rig(0));
    expect(p.crisis).toBeNull();
    p.revSince = -1;
    checkCrises(s, c, rig(0));
    expect(p.crisis?.id).toBe('wave1848');
    p.groups.FA.loy = 0.5;
    expect(optionOk(s, c, 'wave1848', 0)).toBe(false);
    const old = p.leader;
    old.gain = 0.4;
    expect(resolveCrisis(s, 2)).toBe(true);
    expect([c.axes.her, c.axes.pers, c.axes.pol]).toEqual([0, 0.2, 0.52]);
    expect(p.leader).not.toBe(old);
    expect(rowOf(c.regime)).not.toBe('primo');
    expect(p.cooldown.riot).toBeGreaterThanOrEqual(s.tickIndex + 12);
  });

  it('conceder abre o regime sem derrubar o rei', () => {
    const { s, c, p } = agitated(), old = p.leader, { pol, lib, leg } = c.axes;
    checkCrises(s, c, rig(0));
    expect(resolveCrisis(s, 1)).toBe(true);
    expect([c.axes.pol - pol, c.axes.lib - lib, c.axes.leg - leg]).toEqual([0.12, 0.15, 0.2].map((v) => expect.closeTo(v, 9)));
    expect([p.leader, c.econ.serfdom]).toEqual([old, false]);
  });

  it('depois de 48 meses a junta pode sair, e volta um governo civil', () => {
    const s = newGame1771(5), c = find(s), p = c.pol!;
    s.playerId = c.id;
    Object.assign(c.axes, { mil: 0.9, her: 0, pers: 0.3, pol: 0.1, lib: 0.1, leg: 0 });
    syncRegime(s, c);
    only(c, 'juntaExit');
    s.tickIndex = 47;
    checkCrises(s, c, rig(0)); // janeiro no calendário do teste
    expect(p.crisis).toBeNull();
    s.tickIndex = 48;
    checkCrises(s, c, rig(0));
    expect(p.crisis?.trigger.years).toBe(4);
    expect(resolveCrisis(s, 0)).toBe(true);
    expect(c.regime).not.toBe('Ditadura Militar');
    expect([p.juntaSince, c.axes.mil, p.leader.since]).toEqual([-1, 0.28, 48]);
  });

  it('o autogolpe desce um degrau por vez: Legislativo, liberdades e voto', () => {
    const s = newGame1771(5), c = find(s), a = c.axes;
    s.playerId = c.id;
    Object.assign(a, { her: 0, pol: 0.6, lib: 0.6, leg: 0.6, pers: 0.2, mil: 0.2, cler: 0.2 });
    syncRegime(s, c);
    const steps = [];
    for (let k = 0; k < 3; k++) {
      c.pol!.crisis = { id: 'autogolpe', opened: 0, trigger: {} };
      expect(resolveCrisis(s, 0)).toBe(true);
      steps.push([a.leg, a.lib, a.pol].map((v) => +v.toFixed(9)));
    }
    expect(steps).toEqual([[0.35, 0.6, 0.6], [0.35, 0.35, 0.6], [0.35, 0.35, 0.4]]);
    expect(isDemocracy(c)).toBe(false);
  });

  it('o impeachment pede República Presidencial, base quebrada, polarização e um estopim', () => {
    const s = newGame1771(5), c = find(s), p = c.pol!;
    s.playerId = c.id;
    Object.assign(c.axes, { her: 0, pol: 0.6, lib: 0.6, leg: 0.38, mil: 0.2, cler: 0.2 });
    syncRegime(s, c);
    Object.assign(c.soc, { cc: 0.1 });
    Object.assign(p.psi, { v: 0.3, elite: 0.8 });
    c.sfc.gap = 0;
    p.leader.tChar = 0;
    setLoy(c, 0.45);
    only(c, 'impeachment');
    checkCrises(s, c, mulberry32(1));
    expect(p.crisis?.id).toBe('impeachment'); // escândalo recente: o cooldown dele está no futuro
    p.crisis = null;
    p.cooldown.corruptionScandal = s.tickIndex + 36; // há mais de 12 meses
    checkCrises(s, c, mulberry32(1));
    expect(p.crisis).toBeNull();
  });

  it('consolidar a 1789 tira o rótulo revolucionário', () => {
    const s = newGame1771(5), c = find(s, king);
    Object.assign(c.axes, { her: 0, pol: 0.55, lib: 0.5, leg: 0.6, pers: 0.2 });
    c.pol!.revSince = 0;
    syncRegime(s, c);
    expect(c.regime).toBe('República Revolucionária');
    Object.assign(c.pol!.psi, { mass: 0.3, state: 0.3 });
    s.tickIndex = 36;
    expect(checkRegime(s, c, rig(0.9))).toBe(false);
    expect(c.regime).toBe('Democracia Parlamentar');
  });
});

describe('determinismo e save v10', () => {
  it('a escolha entre dois ticks dá a mesma partida que a ordem no tick seguinte, em todas as opções das crises novas', () => {
    for (const id of ['wave1848', 'impeachment', 'autogolpe', 'juntaExit'] as const)
      CRISES[id].options.forEach((_, k) => {
        for (const fa of [0.5, 0.7]) {
          const s = newGame1771(5), c = find(s);
          s.playerId = c.id;
          for (let m = 0; m < 14; m++) (c.pol!.crisis = null), step(s, []);
          if (id !== 'wave1848') Object.assign(c.axes, { her: 0, pol: 0.6, lib: 0.6, leg: 0.38, mil: id === 'juntaExit' ? 0.9 : 0.2 });
          syncRegime(s, c);
          c.pol!.groups.FA.loy = fa;
          c.soc.civilWarUntil = s.tickIndex; // o prazo que vence neste mês ainda vale para quem escolhe antes do tick
          c.pol!.crisis = { id, opened: s.tickIndex - 1, trigger: {} };
          const live = structuredClone(s), replay = structuredClone(s);
          if (!resolveCrisis(live, k)) continue;
          step(live, []);
          step(replay, [{ kind: 'crisisChoice', option: k, tickIndex: replay.tickIndex }]);
          expect(serialize(live), `${id} ${k} ${fa}`).toBe(serialize(replay));
        }
      });
  });

  it('v9 → v10: mesma economia e mesmos eixos, traços novos, carência, sem NaN; sem país escolhido também migra', () => {
    for (const player of [true, false]) {
      const s = keepPeace(newGame1771(1002)), me = find(s);
      if (player) s.playerId = me.id;
      for (let m = 0; m < 240; m++) (me.pol!.crisis = null), step(s, []);
      const v9 = { ...stripRegimes(JSON.parse(serialize(s))), schemaVersion: 9 }, m = migrate(structuredClone(v9));
      expect([m.schemaVersion, m.quarters, m.history.map((row) => row.slice(0, -1))]).toEqual([SCHEMA_VERSION, [], v9.history]); // a última coluna é a inflação (v16)
      m.world.countries.forEach((x, i) => {
        const o = v9.world.countries[i];
        expect([x.gdpPerCap, x.debtPct, x.axes, x.regime, treasury(x)]).toEqual([o.gdpPerCap, o.debtPct, o.axes, o.regime, treasury({ ...o, mil: x.mil, fiscal: { ...o.fiscal, revenue: { ...noModern(), ...o.fiscal.revenue }, colonialRev: x.fiscal.colonialRev, oilRev: x.fiscal.oilRev } })]);
        if (!x.pol) return;
        expect([x.pol.leader.name, x.pol.leader.gain, x.pol.lastCoup, x.pol.groomed]).toEqual([o.pol.leader.name, 0, -1, false]);
        expect((['wave1848', 'impeachment', 'autogolpe', 'juntaExit'] as const).map((k) => x.pol!.cooldown[k])).toEqual([0, 1, 2, 3].map(() => m.tickIndex + 12));
      });
      expect(migrate(structuredClone(v9))).toEqual(m);
      expect(deserialize(serialize(m))).toEqual(m);
      for (let t = 0; t < 60; t++) (m.world.countries[me.id].pol!.crisis = null), step(m, []);
      expect(finite(m)).toBe(true);
      for (const c of m.world.countries) expect(regimeLabel(c)).toBe(c.regime);
    }
  });
});
