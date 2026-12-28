// Fatia 5a: topologia, comércio gravitacional, SFC das colônias, portos, propaganda, diplomacia, migração e save v12.
import { afterEach, describe, expect, it } from 'vitest';
import { issue, takeDue, type Command, type CommandBody } from '../src/engine/commands.ts';
import { CRISES } from '../src/engine/content/crises.ts';
import { gdp, openness, output, reach } from '../src/engine/economy/organic.ts';
import { quarterIndustry } from '../src/engine/economy/industry.ts';
import { quarterSfc, reserveGoal } from '../src/engine/economy/sfc.ts';
import { eventHook } from '../src/engine/events.ts';
import { explain } from '../src/engine/explain.ts';
import { newGame1771 } from '../src/engine/gen/world1771.ts';
import { mulberry32, type Rng } from '../src/engine/rng.ts';
import { deserialize, migrate, serialize } from '../src/engine/save.ts';
import { aiYear } from '../src/engine/systems/ai.ts';
import { checkCrises, openCrisis, resolveCrisis } from '../src/engine/systems/crises.ts';
import { accepts, addHostility, canDip, cinc, doDip, ftaGain, ftaNeed, hostilityOf, ideoDistance, isRival, neighborWarDrag, pactCount, pactOf, sanctionOf, tariffSurge, threat, tradeWars, yearDiplomacy, type DipAction } from '../src/engine/systems/diplomacy.ts';
import { peoplesOf, topology, transitPenalty } from '../src/engine/systems/geo.ts';
import { yearIdeologies } from '../src/engine/systems/ideology.ts';
import { yearMigration } from '../src/engine/systems/migration.ts';
import { decree, enactDue, setLever } from '../src/engine/systems/policy.ts';
import { revenueOf, yearFiscal } from '../src/engine/systems/state.ts';
import { gravity, trading } from '../src/engine/systems/trade.ts';
import { step } from '../src/engine/tick.ts';
import { SCHEMA_VERSION, type Country, type CrisisId, type GameEvent, type GameState, type IdeologyId } from '../src/engine/types.ts';
import { available, sovereign } from '../src/engine/unlock.ts';
import { keepPeace, stripDiplomacy } from './helpers.ts';

afterEach(() => (eventHook.on = undefined));

const sum = (xs: Iterable<number>) => [...xs].reduce((a, b) => a + b, 0);
const finite = (v: unknown): boolean => (typeof v === 'number' ? Number.isFinite(v) : !v || typeof v !== 'object' || Object.values(v).every(finite));
const sovs = (s: GameState) => s.world.countries.filter(sovereign);
const find = (s: GameState, ok: (c: Country) => boolean = () => true) => sovs(s).find(ok)!;
const coast = (s: GameState, c: Country) => s.world.provinces[c.capital].coastal;
/** Rng que devolve os valores dados e depois um mulberry. */
const rig = (...first: number[]): Rng => {
  const r = mulberry32(7), next = r.next;
  r.next = () => first.shift() ?? next();
  return r;
};
const run = (s: GameState, months: number, queue: Command[] = []) => {
  for (let m = 0; m < months; m++) {
    const p = s.world.countries[s.playerId]?.pol;
    if (p?.crisis) for (let k = +(p.crisis.id === 'pactOffer'); !resolveCrisis(s, k); k++); // recusa os pactos que a IA propõe
    step(s, takeDue(queue, s.tickIndex));
  }
  return s;
};
/** Só a crise dada pode abrir. */
const only = (c: Country, id?: CrisisId) => (c.pol!.cooldown = Object.fromEntries(Object.keys(CRISES).filter((k) => k !== id).map((k) => [k, 1e9])));
const dep = (s: GameState, a: Country, b: Country) => {
  const g = gravity(s);
  return g.dep[g.idx[a.id]][g.idx[b.id]];
};
/** O par de soberanos que mais comercia. */
const partners = (s: GameState): [Country, Country] => {
  const g = gravity(s), sov = sovs(s);
  let best: [Country, Country] = [sov[0], sov[1]], top = 0;
  for (const a of sov) for (const b of sov) if (a !== b && g.dep[g.idx[a.id]][g.idx[b.id]] > top) (top = g.dep[g.idx[a.id]][g.idx[b.id]]), (best = [a, b]);
  return best;
};
const worldSum = (s: GameState, k: 'ca' | 'ext' | 'remit') => {
  const T = s.world.countries.filter(trading);
  return Math.abs(sum(T.map((c) => c.sfc[k] * gdp(c)))) / sum(T.map(gdp));
};
/** Tira o litoral de um país. */
const landlock = (s: GameState, c: Country) => {
  for (const p of s.world.provinces) if (p.owner === c.id) p.coastal = false;
  s.world.global.borderVersion++;
};
const ruled = (c: Country, m: IdeologyId) => (c.pol!.leader.ideology = m);

describe('topologia', () => {
  it('é determinística, simétrica e segue as fronteiras quando borderVersion muda', () => {
    for (const seed of [1, 2, 3]) {
      const s = newGame1771(seed), t = structuredClone(topology(seed, s.world)), n = s.world.countries.length;
      topology(99, newGame1771(99).world); // outro mundo ocupa o cache
      expect(topology(seed, s.world)).toEqual(t);
      for (let i = 0; i < n; i++)
        for (let j = 0; j < n; j++) {
          expect(t.adj[i].has(j)).toBe(t.adj[j].has(i));
          expect(t.dist[i][j]).toBeCloseTo(t.dist[j][i], 12);
          if (i !== j) expect(t.dist[i][j]).toBeGreaterThan(0);
        }
    }
    const s = newGame1771(1), a = find(s), old = topology(1, s.world), nb = [...old.adj[a.id]][0];
    for (const p of s.world.provinces) if (p.owner === nb) p.owner = a.id;
    expect(topology(1, s.world)).toBe(old);
    s.world.global.borderVersion++;
    expect(topology(1, s.world).adj[a.id].has(nb)).toBe(false);
    expect([...peoplesOf(s.world).keys()]).not.toContain(nb);
  });

  it('sem litoral o frete depende dos vizinhos com porto, e vizinho rival não dá passagem', () => {
    const s = newGame1771(4), w = s.world, c = find(s, (c) => [...topology(4, w).adj[c.id]].filter((nb) => topology(4, w).coastal[nb] && w.countries[nb].pol).length >= 2);
    expect(transitPenalty(w, topology(4, w), c.id, true)).toBe(0);
    landlock(s, c);
    const topo = topology(4, w), ports = [...topo.adj[c.id]].filter((nb) => topo.coastal[nb]), free = transitPenalty(w, topo, c.id, false);
    expect(free).toBeCloseTo((ports.length > 1 ? 0.22 : 0.45) * (1 - 0.5 * c.fiscal.iq), 12);
    for (const nb of ports) w.dip.rivals.push([Math.min(nb, c.id), Math.max(nb, c.id)]);
    expect(transitPenalty(w, topo, c.id, true)).toBe(0.75);
    expect(transitPenalty(w, topo, c.id, false)).toBe(free);
    const g = gravity(s), i = g.idx[c.id];
    expect(finite([...g.X.map((r) => [...r]), [...g.access], [...g.hhi]])).toBe(true);
    expect(g.sanctionLoss[i]).toBeGreaterThan(0);
  });
});

describe('gravidade', () => {
  it('fluxos finitos, acesso entre 0,35 e 1,08, e o vínculo colonial pesa', () => {
    for (const seed of [1, 2, 3, 4, 5]) {
      const s = newGame1771(seed), g = gravity(s);
      expect(g.X.every((r) => r.every((x) => Number.isFinite(x) && x >= 0))).toBe(true);
      expect(g.access.every((x) => x >= 0.35 && x <= 1.08)).toBe(true);
      expect(g.ids.map((id) => s.world.countries[id]).every(trading)).toBe(true);
      const colony = s.world.countries.find((c) => c.colonyType)!, home = s.world.countries[colony.metropole], tied = dep(s, colony, home);
      colony.metropole = -1;
      expect(dep(s, colony, home)).toBeLessThan(tied);
    }
  });

  it('um acordo de comércio amadurece em 8 anos, e o comércio do par cresce entre 30% e 100%', () => {
    const s = newGame1771(6), [a, b] = partners(s), before = dep(s, a, b);
    s.world.dip.pacts.push({ a: Math.min(a.id, b.id), b: Math.max(a.id, b.id), kind: 'fta', since: 0 });
    const young = dep(s, a, b) / before;
    s.tickIndex = 96;
    const ripe = dep(s, a, b) / before;
    expect(young).toBeGreaterThan(1.1);
    expect(ripe).toBeGreaterThan(young);
    expect(ripe).toBeGreaterThan(1.25);
    expect(ripe).toBeLessThan(2.02);
  });

  it('sanção corta o par, três juntas cortam mais, e um terceiro ganha o comércio desviado', () => {
    const s = newGame1771(6), [a, b] = partners(s), w = s.world, others = sovs(s).filter((c) => c !== a && c !== b);
    const g0 = gravity(s), i = g0.idx[b.id], pair = dep(s, a, b), third = others.map((o) => dep(s, b, o));
    w.dip.sanctions.push({ from: a.id, to: b.id, since: 0, reason: 'rival' });
    const alone = dep(s, a, b), g1 = gravity(s);
    expect(alone).toBeLessThan(0.5 * pair);
    expect(others.some((o, k) => dep(s, b, o) > third[k])).toBe(true); // o doc chama de cavaleiro negro
    for (const o of others.slice(0, 2)) w.dip.sanctions.push({ from: o.id, to: b.id, since: 0, reason: 'rival' });
    const g3 = gravity(s);
    expect(dep(s, a, b)).toBeLessThan(alone);
    expect([g1.access[i] < g0.access[i], g3.access[i] < g1.access[i], g3.sanctionLoss[i] > g1.sanctionLoss[i], g1.sanctionLoss[i] > 0]).toEqual([true, true, true, true]);
  });

  it('a alfândega perdida por sanção aparece em "por que mudou" como acesso ao comércio', () => {
    const s = newGame1771(6), [a, b] = partners(s);
    quarterSfc(s);
    const before = structuredClone(b), old = revenueOf(s, b, 'customs');
    for (const o of sovs(s).filter((o) => o !== b).slice(0, 4).concat(a)) s.world.dip.sanctions.push({ from: o.id, to: b.id, since: 0, reason: 'rival' });
    quarterSfc(s);
    expect(revenueOf(s, b, 'customs')).toBeLessThan(old);
    const why = explain('revenue', s, [before, structuredClone(b)], b)!;
    expect(why.drivers.find((d) => d.key === 'tradeAccess')!.delta).toBeLessThan(0);
  });
});

describe('contas das colônias', () => {
  it('conta corrente, dívida externa e remessas do mundo somam zero todo mês, com colônias, pactos e sanções', () => {
    for (const seed of [11, 12]) {
      const s = newGame1771(seed), [a, b] = partners(s), c = find(s, (c) => c !== a && c !== b);
      s.world.dip.pacts.push({ a: Math.min(a.id, b.id), b: Math.max(a.id, b.id), kind: 'fta', since: 0 });
      s.world.dip.sanctions.push({ from: c.id, to: a.id, since: 0, reason: 'rival' });
      let wired = 0;
      for (let m = 0; m < 720; m++) {
        step(s, []);
        expect(worldSum(s, 'remit'), `${seed} ${m} remit`).toBeLessThan(1e-12);
        if (s.tickIndex % 3 === 1) for (const k of ['ca', 'ext'] as const) expect(worldSum(s, k), `${seed} ${m} ${k}`).toBeLessThan(1e-12);
        wired += +s.world.countries.some((c) => c.sfc.remit !== 0);
      }
      expect(wired).toBeGreaterThan(0);
    }
  });

  it('em 100 anos a colônia tem metal e crédito, e não se industrializa', () => {
    const s = run(newGame1771(13), 1200);
    const colonies = s.world.countries.filter((c) => c.colonyType);
    expect(colonies.length).toBeGreaterThan(0);
    for (const c of colonies) expect([c.era, c.sfc.res > 0, c.sfc.credit > 0], c.name).toEqual([0, true, true]);
    for (const c of s.world.countries) if (c.archetype === 'fronteira') expect([c.sfc.res, c.sfc.credit, c.sfc.remit]).toEqual([0, 0, 0]);
  });
});

describe('portos e propaganda', () => {
  /** Autocracia rural que pode fechar os portos. */
  const hermit = (s: GameState) => {
    const c = find(s, (c) => c.archetype === 'agrario');
    Object.assign(c.axes, { lib: 0.1, leg: 0.1 });
    c.cest = 0.4;
    c.demo.literacy = 0.4;
    return c;
  };

  it('fechar deixa 15% da abertura, encerra os acordos e zera a propaganda; abrir desfaz', () => {
    const s = newGame1771(21), c = hermit(s), o = find(s, (o) => o !== c), open = openness(c);
    s.world.dip.pacts.push({ a: Math.min(c.id, o.id), b: Math.max(c.id, o.id), kind: 'fta', since: 0 });
    c.policy.rates.propaganda = 0.4;
    expect(available(s, c, 'closePorts').ok).toBe(true);
    decree(s, c, 'closePorts', false, true);
    s.tickIndex += 6;
    enactDue(s, c);
    expect([c.econ.closedPorts, c.policy.rates.propaganda, !!pactOf(s.world, c.id, o.id, 'fta')]).toEqual([true, 0, false]);
    expect(openness(c)).toBeCloseTo(0.15 * open, 12);
    expect(available(s, c, 'propaganda')).toEqual({ ok: false, falta: ['portos abertos'] });
    expect(canDip(s, c, o, 'fta').falta).toContain('portos abertos nos dois países');
    expect(canDip(s, o, c, 'fta').falta).toContain('portos abertos nos dois países');
    expect(available(s, c, 'closePorts').falta).toContain('portos ainda abertos');
    decree(s, c, 'openPorts', false, true);
    s.tickIndex += 6;
    enactDue(s, c);
    expect(openness(c)).toBeCloseTo(open, 12);
  });

  it('protege os ofícios e o capital mercantil de 85% da concorrência das máquinas', () => {
    const lost = (closed: boolean) => {
      const s = newGame1771(22), c = hermit(s), before = [c.econ.aMan, c.econ.kMerc];
      const leader = find(s, (o) => o !== c);
      leader.econ.theta = 0.3;
      output(leader, coast(s, leader));
      c.econ.closedPorts = closed;
      for (let q = 0; q < 4; q++) quarterIndustry(s);
      return before.map((v, i) => 1 - [c.econ.aMan, c.econ.kMerc][i] / v);
    };
    const open = lost(false), closed = lost(true);
    open.forEach((v, i) => {
      expect(v).toBeGreaterThan(0);
      expect(closed[i] / v).toBeGreaterThan(0.12);
      expect(closed[i] / v).toBeLessThan(0.18);
    });
  });

  it('a propaganda custa o que a alavanca diz e leva a ideologia de quem governa mais longe', () => {
    const spread = (p: number) => {
      const s = newGame1771(23), [a, b] = partners(s);
      a.pol!.ideo.share = { ...a.pol!.ideo.share, liberalism: 0.6, conservatism: 0.3 };
      const flows = gravity(s); // os mesmos fluxos nos dois casos: a propaganda também aumenta o comércio
      a.policy.rates.propaganda = p;
      yearIdeologies(s, flows);
      return b.pol!.ideo.share.liberalism;
    };
    expect(spread(0.6)).toBeGreaterThan(spread(0));
    const s = newGame1771(23), c = hermit(s);
    expect(setLever(s, c, 'propaganda', 0.2)).toBe(true);
    quarterSfc(s);
    expect(c.fiscal.spending.propaganda).toBe(c.policy.rates.propaganda);
  });
});

describe('diplomacia', () => {
  it('o poder dos soberanos soma 1; a ameaça sobe com hostilidade e exército e cai entre democracias', () => {
    const s = newGame1771(31), power = cinc(s.world), [a, b] = sovs(s);
    expect(sum(power.values())).toBeCloseTo(1, 12);
    const calm = threat(s, a, b);
    addHostility(s.world, a.id, b.id, 0.8);
    const tense = threat(s, a, b);
    a.policy.rates.army += 4;
    expect([tense > calm, threat(s, a, b) > tense]).toEqual([true, true]);
    const before = threat(s, a, b);
    for (const c of [a, b]) Object.assign(c.axes, { pol: 0.9, lib: 0.9, leg: 0.8, her: 0, mil: 0 });
    expect(threat(s, a, b)).toBeLessThan(before);
    for (const x of sovs(s)) for (const y of sovs(s)) if (x !== y) expect(threat(s, x, y)).toBeLessThanOrEqual(1);
  });

  it('cada trava diz o motivo, e uma ação travada não muda nada', () => {
    const s = newGame1771(32), w = s.world, [a, b] = sovs(s), colony = w.countries.find((c) => c.colonyType)!;
    const locked = (action: DipAction, text: string, from = a, to = b) => {
      const lock = canDip(s, from, to, action);
      expect(lock.ok, action).toBe(false);
      expect(lock.falta.join('; ')).toContain(text);
      const before = structuredClone(w.dip);
      expect(doDip(s, from.id, to.id, action, rig())).toBe(false);
      expect(w.dip).toEqual(before);
    };
    locked('ally', 'dois países soberanos', a, a);
    locked('fta', 'dois países soberanos', a, colony);
    locked('breakAlly', 'aliança em vigor');
    locked('breakFta', 'acordo de comércio em vigor');
    locked('endRival', 'rivalidade em vigor');
    locked('liftSanction', 'sanção em vigor');
    locked('sanction', 'rivalidade, hostilidade');
    locked('covert', 'rivalidade ou hostilidade');
    expect(doDip(s, a.id, b.id, 'rival', null)).toBe(true);
    locked('rival', 'ainda não é rival');
    locked('ally', 'nenhuma rivalidade');
    expect(canDip(s, a, b, 'fta').ok).toBe(true); // rival também comercia
    a.cest = 0.2;
    locked('covert', 'capacidade estatal');
    expect(doDip(s, a.id, b.id, 'sanction', null)).toBe(true);
    locked('sanction', 'ainda sem sanção');
    locked('fta', 'nenhuma sanção');
    expect(doDip(s, a.id, b.id, 'liftSanction', null)).toBe(true);
    expect(doDip(s, a.id, b.id, 'endRival', null)).toBe(true);
    expect([isRival(w, a.id, b.id), !!sanctionOf(w, a.id, b.id)]).toEqual([false, false]);
    const more = sovs(s).slice(2, 5);
    for (const o of more) expect(doDip(s, a.id, o.id, 'rival', null)).toBe(true);
    locked('rival', 'menos de 3 rivais');
  });

  it('aliança pede inimigo comum e governo parecido; acordo pede comércio; a recusa não muda o mundo', () => {
    const s = newGame1771(33), w = s.world, [b, a] = partners(s);
    b.econ.merc = 60; // nenhum ganho paga tanta proteção
    expect(accepts(s, b, a, 'fta').falta).toMatchObject([expect.stringContaining('ganho')]);
    expect(doDip(s, a.id, b.id, 'fta', null)).toBe(false);
    b.econ.merc = 0.5;
    expect(accepts(s, b, a, 'fta').falta).toEqual([]);
    expect(doDip(s, a.id, b.id, 'fta', null)).toBe(true);
    ruled(b, 'socialism');
    expect(accepts(s, b, a, 'ally').falta).toContain('governos de ideologia próxima');
    ruled(b, ruledBy(a));
    // Sem ninguém assustador por perto, não há por que se aliar
    for (const o of sovs(s)) o.policy.rates.army = 0;
    const alone = accepts(s, b, a, 'ally'), before = structuredClone(w.dip);
    if (!alone.ok) {
      expect(alone.falta).toEqual(['uma ameaça comum aos dois']);
      expect(doDip(s, a.id, b.id, 'ally', null)).toBe(false);
      expect(w.dip).toEqual(before);
    }
    const foe = find(s, (o) => o !== a && o !== b && [a, b].every((c) => topology(33, w).adj[c.id].has(o.id))) ?? find(s, (o) => o !== a && o !== b);
    foe.policy.rates.army = 12;
    foe.econ.theta = 0.6;
    foe.era = 2;
    foe.pop *= 8;
    output(foe, coast(s, foe));
    for (const c of [a, b]) addHostility(w, foe.id, c.id, 1);
    expect(accepts(s, b, a, 'ally').falta).toEqual([]);
    expect(doDip(s, a.id, b.id, 'ally', null)).toBe(true);
  });

  it('acordo de comércio depende do ganho de quem assina, e não da ideologia', () => {
    const s = newGame1771(33), w = s.world, [b, a] = partners(s);
    b.econ.merc = 0.2;
    ruled(a, 'liberalism'), ruled(b, 'leninism');
    expect(ideoDistance(a, b)).toBeGreaterThan(0.12);
    expect(accepts(s, b, a, 'fta').ok).toBe(true);
    // Mercantilismo, rivalidade e hostilidade encarecem; simpatia não barateia abaixo do piso
    const calm = ftaNeed(w, b, a);
    w.dip.hostility = {};
    addHostility(w, b.id, a.id, -0.8);
    expect(ftaNeed(w, b, a)).toBeCloseTo(0.0012 * (1 + 8 * 0.2 ** 2), 12);
    // Porta fechada, como no século XVIII: o mesmo par pede 5,5 vezes o ganho mínimo
    b.econ.merc = 0.75;
    expect(ftaNeed(w, b, a) / 0.0012).toBeCloseTo(5.5, 9);
    b.econ.merc = 0.2;
    addHostility(w, b.id, a.id, 1.3);
    expect(ftaNeed(w, b, a)).toBeGreaterThan(calm);
    const cold = ftaNeed(w, b, a);
    w.dip.rivals.push([Math.min(a.id, b.id), Math.max(a.id, b.id)]);
    expect(ftaNeed(w, b, a) - cold).toBeCloseTo(0.0012 * 1.2, 12);
    // Quem propõe decide por si: só o ganho do outro lado é conferido
    a.econ.merc = 60;
    expect(accepts(s, b, a, 'fta').ok).toBe(ftaGain(gravity(s), b, a) >= ftaNeed(w, b, a));
  });

  it('rivalidade não rompe o acordo; sanção rompe; e não há limite de acordos', () => {
    const s = newGame1771(33), w = s.world, [b, a] = partners(s);
    a.econ.merc = b.econ.merc = 0;
    expect(doDip(s, a.id, b.id, 'fta', null)).toBe(true);
    expect(doDip(s, a.id, b.id, 'rival', null)).toBe(true);
    expect(!!pactOf(w, a.id, b.id, 'fta')).toBe(true);
    expect(doDip(s, a.id, b.id, 'sanction', null)).toBe(true);
    expect(!!pactOf(w, a.id, b.id, 'fta')).toBe(false);
    for (const o of sovs(s).filter((c) => c !== a && c !== b).slice(0, 6)) w.dip.pacts.push({ a: Math.min(a.id, o.id), b: Math.max(a.id, o.id), kind: 'fta', since: 0 });
    const next = sovs(s).filter((c) => c !== a && c !== b)[6];
    expect(pactCount(w, a.id, 'fta')).toBe(6);
    expect(canDip(s, a, next, 'fta').falta).toEqual([]);
  });

  it('assinar e romper em sequência não rende nada', () => {
    const s = newGame1771(33), w = s.world, [b, a] = partners(s);
    a.econ.merc = b.econ.merc = 0;
    const read = () => [a, b].flatMap((c) => [c.pol!.groups.GC.loy, c.pol!.groups.EA.loy]), before = read(), mood = hostilityOf(w, b.id, a.id);
    for (let k = 0; k < 5; k++) for (const act of ['fta', 'breakFta'] as const) expect(doDip(s, a.id, b.id, act, null)).toBe(true);
    read().forEach((v, i) => expect(v).toBeCloseTo(before[i], 9));
    expect(hostilityOf(w, b.id, a.id)).toBeGreaterThanOrEqual(mood);
    expect(hostilityOf(w, a.id, b.id)).toBeGreaterThanOrEqual(mood);
    // Com um rival o acordo é só negócio: a hostilidade fica onde estava
    doDip(s, a.id, b.id, 'rival', null);
    const cold = hostilityOf(w, b.id, a.id);
    expect(doDip(s, a.id, b.id, 'fta', null)).toBe(true);
    expect(hostilityOf(w, b.id, a.id)).toBe(cold);
  });

  it('romper aliança nova entre afins custa credibilidade; a velha ou entre opostos, não', () => {
    const phi = (age: number, theirs?: IdeologyId) => {
      const s = newGame1771(34), [a, b] = sovs(s), before = a.phiCred;
      s.tickIndex = age;
      s.world.dip.pacts.push({ a: Math.min(a.id, b.id), b: Math.max(a.id, b.id), kind: 'ally', since: 0 });
      if (theirs) ruled(b, theirs);
      expect(doDip(s, a.id, b.id, 'breakAlly', null)).toBe(true);
      expect(hostilityOf(s.world, b.id, a.id)).toBeGreaterThan(0);
      return a.phiCred - before;
    };
    expect(phi(24)).toBeCloseTo(-0.03, 9);
    expect(phi(150)).toBe(0);
    expect(ideoDistance({ ...find(newGame1771(34)) }, { ...find(newGame1771(34)) })).toBe(0);
    expect(phi(24, 'leninism')).toBe(0);
  });

  it('operação secreta: 39% de sucesso, 70% de exposição, custa dívida e só se repete em 3 anos', () => {
    const go = (...draws: number[]) => {
      const s = newGame1771(35), [a, b] = sovs(s), events: GameEvent[] = [];
      a.cest = 0.6;
      a.sfc.cash = 0;
      doDip(s, a.id, b.id, 'rival', null);
      const psi = b.pol!.psi.v, debt = a.debtPct, hostile = hostilityOf(s.world, b.id, a.id);
      eventHook.on = (e) => events.push(e);
      expect(doDip(s, a.id, b.id, 'covert', rig(...draws))).toBe(true);
      expect(a.debtPct - debt).toBeCloseTo(0.5, 9);
      expect(events).toMatchObject([{ kind: 'covert', c: a.id, other: b.id, debt: 0.5 }]);
      expect(canDip(s, a, b, 'covert').falta).toEqual(['3 anos desde a última operação']);
      s.tickIndex += 36;
      expect(canDip(s, a, b, 'covert').ok).toBe(true);
      return [b.pol!.psi.v > psi, hostilityOf(s.world, b.id, a.id) > hostile];
    };
    expect(go(0.38, 0.71)).toEqual([true, false]);
    expect(go(0.4, 0.69)).toEqual([false, true]);
  });

  it('a operação secreta que ninguém descobriu só aparece nos acontecimentos de quem a ordenou', () => {
    const seen = (player: 'actor' | 'target', exposed: boolean) => {
      const s = newGame1771(35), [a, b] = sovs(s);
      a.cest = 0.6;
      doDip(s, a.id, b.id, 'rival', null);
      s.playerId = player === 'actor' ? a.id : b.id;
      expect(doDip(s, a.id, b.id, 'covert', rig(0.38, exposed ? 0.69 : 0.71))).toBe(true);
      return s.events.some((e) => e.kind === 'covert');
    };
    expect([seen('actor', false), seen('actor', true), seen('target', true), seen('target', false)]).toEqual([true, true, true, false]);
  });

  it('a hostilidade esfria 10% ao ano, e a sanção de 3 anos corrói as instituições do alvo', () => {
    const s = newGame1771(36), [a, b] = sovs(s), iq = b.fiscal.iq;
    addHostility(s.world, a.id, b.id, 0.5);
    s.world.dip.sanctions.push({ from: a.id, to: b.id, since: 0, reason: 'rival' });
    yearDiplomacy(s);
    expect([hostilityOf(s.world, a.id, b.id), b.fiscal.iq]).toEqual([0.45, iq]);
    s.tickIndex = 36;
    for (let y = 0; y < 40; y++) yearDiplomacy(s);
    expect(s.world.dip.hostility).toEqual({});
    expect(b.fiscal.iq).toBeLessThan(iq);
    expect(b.fiscal.iq).toBeGreaterThanOrEqual(0.05);
  });

  it('em 100 anos nenhuma aliança nem acordo do jogador nasce sem ele pedir ou aceitar', () => {
    for (const seed of [37, 38]) {
      const s = newGame1771(seed), signed: GameEvent[] = [];
      let elsewhere = 0;
      s.playerId = partners(s)[0].id;
      eventHook.on = (e) => {
        if (e.kind !== 'pact' || e.ended) return;
        if (e.c === s.playerId || e.other === s.playerId) signed.push(e);
        else elsewhere++;
      };
      run(s, 1200);
      expect(signed).toEqual([]);
      expect(elsewhere).toBeGreaterThan(0);
    }
  });
});

function ruledBy(c: Country): IdeologyId {
  return c.pol!.leader.ideology;
}

describe('ordens do jogador', () => {
  const order = (s: GameState, body: CommandBody, queue: Command[] = []) => (issue(queue, body, s.tickIndex, s.world.countries[s.playerId].policy.rates), queue);

  it('clicar duas vezes cancela; ações diferentes convivem', () => {
    const s = newGame1771(41), [a, b, c] = sovs(s);
    s.playerId = a.id;
    const q = order(s, { kind: 'diplomacy', action: 'rival', target: b.id });
    order(s, { kind: 'diplomacy', action: 'rival', target: c.id }, q);
    expect(q.length).toBe(2);
    order(s, { kind: 'diplomacy', action: 'rival', target: b.id }, q);
    expect(q).toMatchObject([{ target: c.id }]);
  });

  it('sanção e acordo no mesmo mês: vale a primeira, a segunda é conferida de novo, e a recusa vira aviso', () => {
    const s = newGame1771(33), [a, b] = partners(s), events: GameEvent[] = [];
    s.playerId = a.id;
    s.world.dip.rivals.push([Math.min(a.id, b.id), Math.max(a.id, b.id)]);
    const q = order(s, { kind: 'diplomacy', action: 'sanction', target: b.id });
    order(s, { kind: 'diplomacy', action: 'fta', target: b.id }, q);
    eventHook.on = (e) => e.c === a.id && (e.kind === 'pact' || e.kind === 'sanction') && events.push(e);
    step(s, takeDue(q, s.tickIndex));
    expect(events).toMatchObject([{ kind: 'sanction', other: b.id }, { kind: 'pact', pact: 'fta', ok: false }]);
    expect([!!sanctionOf(s.world, a.id, b.id), !!pactOf(s.world, a.id, b.id, 'fta')]).toEqual([true, false]);
  });

  it('replay com diplomacia, propaganda e portos é idêntico', () => {
    const play = () => {
      const s = newGame1771(42), [a, b] = partners(s), q: Command[] = [];
      s.playerId = a.id;
      Object.assign(a.axes, { lib: 0.1, leg: 0.1 });
      a.demo.literacy = 0.4;
      const plan: [number, CommandBody][] = [
        [2, { kind: 'diplomacy', action: 'fta', target: b.id }],
        [5, { kind: 'setLever', lever: 'propaganda', value: 0.2 }],
        [20, { kind: 'diplomacy', action: 'rival', target: sovs(s).find((c) => c !== a && c !== b)!.id }],
        [21, { kind: 'diplomacy', action: 'covert', target: sovs(s).find((c) => c !== a && c !== b)!.id }],
        [30, { kind: 'decree', id: 'closePorts' }],
      ];
      for (let m = 0; m < 240; m++) {
        for (const [t, body] of plan) if (t === m) issue(q, body, s.tickIndex, a.policy.rates);
        run(s, 1, q);
      }
      return serialize(s);
    };
    expect(play()).toBe(play());
  });
});

describe('guerra comercial, refugiados e contágio', () => {
  /** Um parceiro importante sobe a tarifa contra o jogador. */
  const surge = () => {
    const s = newGame1771(51), [me, o] = partners(s);
    s.playerId = me.id;
    only(me, 'tradeWar');
    o.policy.rates.customs = o.policy.target.customs + 20;
    expect(tariffSurge(o)).toBe(true);
    return { s, me, o };
  };

  it('tarifa agressiva de um parceiro abre a carta para o jogador, e cada opção age sobre ele', () => {
    for (const [k, check] of [
      [0, ({ s, me, o }) => expect([sanctionOf(s.world, me.id, o.id)?.reason, hostilityOf(s.world, me.id, o.id) > 0]).toEqual(['tariff', true])],
      [1, ({ s, me, o }) => expect(hostilityOf(s.world, me.id, o.id)).toBeLessThan(0)],
      [2, ({ s, me, o }) => expect(sanctionOf(s.world, me.id, o.id)).toBeUndefined()],
    ] as [number, (x: ReturnType<typeof surge>) => void][]) {
      const x = surge(), { s, me, o } = x, wars = tradeWars(s, gravity(s)), before = me.policy.rates.customs;
      expect(wars.get(me.id)).toMatchObject({ other: o.id, own: false });
      checkCrises(s, me, rig(0.99), { refugees: [], tradeWars: wars, choke: new Map() });
      expect(me.pol!.crisis).toMatchObject({ id: 'tradeWar', trigger: { other: o.id, own: 0 } });
      expect(resolveCrisis(s, k)).toBe(true);
      expect(Math.sign(me.policy.rates.customs - before)).toBe([1, -1, 0][k]);
      check(x);
    }
  });

  it('a retaliação vale também contra um aliado, mas a sanção comum continua travada', () => {
    const { s, me, o } = surge();
    s.world.dip.pacts.push({ a: Math.min(me.id, o.id), b: Math.max(me.id, o.id), kind: 'ally', since: 0 });
    addHostility(s.world, me.id, o.id, 0.5);
    expect(canDip(s, me, o, 'sanction').falta).toEqual(['nenhuma aliança entre os dois']);
    checkCrises(s, me, rig(0.99), { refugees: [], tradeWars: tradeWars(s, gravity(s)), choke: new Map() });
    expect(resolveCrisis(s, 0)).toBe(true);
    expect(sanctionOf(s.world, me.id, o.id)?.reason).toBe('tariff');
  });

  it('a retaliação à tarifa do próprio jogador também abre a carta', () => {
    const s = newGame1771(51), [me, o] = partners(s);
    s.playerId = me.id;
    only(me, 'tradeWar');
    me.policy.rates.customs = me.policy.target.customs + 20;
    expect(tradeWars(s, gravity(s)).has(me.id)).toBe(false);
    const g = gravity(s);
    s.world.dip.sanctions.push({ from: o.id, to: me.id, since: 0, reason: 'tariff' });
    expect(tradeWars(s, g).get(me.id)).toMatchObject({ other: o.id, own: true });
  });

  it('a carta abre num janeiro de verdade, uma por mês no máximo', () => {
    const s = newGame1771(51), [me, o] = partners(s);
    s.playerId = me.id;
    run(s, 11);
    only(me, 'tradeWar');
    let opened = 0;
    eventHook.on = (e) => e.c === me.id && e.kind === 'crisis' && opened++;
    for (let m = 0; m < 3 && !me.pol!.crisis; m++) {
      o.policy.rates.customs = o.policy.target.customs + 25;
      step(s, []);
    }
    expect([me.pol!.crisis?.id, opened]).toEqual(['tradeWar', 1]);
  });

  it('refugiados de 0,5% da população abrem a crise, e as três saídas cabem no livro-caixa', () => {
    for (const k of [0, 1, 2]) {
      const s = newGame1771(52), c = find(s), { trust, crime } = { trust: c.soc.trustGen, crime: c.soc.crime };
      s.playerId = c.id;
      only(c, 'refugeeWave');
      const refugees = s.world.countries.map(() => 0);
      checkCrises(s, c, rig(), { refugees, tradeWars: new Map(), choke: new Map() });
      expect(c.pol!.crisis).toBeNull();
      refugees[c.id] = 0.006;
      checkCrises(s, c, rig(), { refugees, tradeWars: new Map(), choke: new Map() });
      expect(c.pol!.crisis).toMatchObject({ id: 'refugeeWave' });
      const net = c.debtPct - c.sfc.cash;
      expect(resolveCrisis(s, k)).toBe(true);
      expect(c.debtPct - c.sfc.cash).toBeCloseTo(net + (CRISES.refugeeWave.options[k].debt ?? 0), 9);
      expect([c.soc.trustGen > trust, c.soc.crime > crime]).toEqual([k === 0, k === 1]);
    }
  });

  it('a quebra dos bancos assusta quem depende do país, e as reservas protegem', () => {
    const stress = (rich: boolean) => {
      const s = newGame1771(53), [o, c] = partners(s);
      expect(dep(s, o, c)).toBeGreaterThan(0.1);
      o.sfc.res = rich ? 1.2 * reserveGoal(o) : 0;
      const before = o.sfc.stress;
      openCrisis(s, c, 'bankingCrisis', {}, rig());
      return o.sfc.stress - before;
    };
    expect(stress(true)).toBeGreaterThan(0);
    expect(stress(false)).toBeGreaterThan(stress(true));
  });
});

describe('migração', () => {
  /** Mundo com renda desigual, uma guerra e uma fome. */
  const uneven = (seed: number) => {
    const s = run(keepPeace(newGame1771(seed)), 600), poor = find(s, (c) => c.archetype === 'agrario');
    poor.soc.civilWarUntil = s.tickIndex + 24;
    const famines = s.world.countries.map((c) => (c.id === poor.id ? 0.05 : 0));
    return { s, poor, famines };
  };

  it('população, coortes, alfabetizados e províncias se conservam, até num país minúsculo', () => {
    for (const seed of [61, 62, 63]) {
      const { s, famines } = uneven(seed), w = s.world, tiny = w.countries.find((c) => c.archetype === 'cidade' && !c.econ.closedPorts)!;
      const k = 1e-4 / tiny.pop;
      tiny.pop *= k;
      tiny.soc.ages = tiny.soc.ages.map((a) => a * k) as Country['soc']['ages'];
      for (const p of w.provinces) if (p.owner === tiny.id) p.pop *= k;
      const total = () => sum(w.countries.map((c) => c.pop)), readers = () => sum(w.countries.map((c) => sum(c.soc.ages.map((a, k) => (k ? a * c.soc.lit[k] : 0)))));
      const [pop, lit] = [total(), readers()], school = w.countries.map((c) => c.soc.lit[0]);
      yearMigration(s, famines);
      expect(Math.abs(total() / pop - 1)).toBeLessThan(1e-12);
      // O mundo inteiro quer entrar na cidade minúscula: o teto anual segura (o saldo desconta quem saiu)
      const cap = tiny.era >= 1 ? 0.015 : 0.008;
      expect(tiny.soc.migRate).toBeLessThanOrEqual(cap + 1e-12);
      expect(tiny.soc.migRate).toBeGreaterThan(0.25 * cap);
      // Quem sai com 0 a 14 anos leva o ensino que tinha, mas no destino estuda na escola do país
      expect(Math.abs(readers() / lit - 1)).toBeLessThan(1e-12);
      expect(w.countries.map((c) => c.soc.lit[0])).toEqual(school);
      for (const c of w.countries.filter((c) => c.alive)) {
        expect(sum(c.soc.ages), c.name).toBeCloseTo(c.pop, 12);
        expect(Math.min(...c.soc.ages), c.name).toBeGreaterThan(0);
        expect(sum(w.provinces.filter((p) => p.owner === c.id).map((p) => p.pop)) / c.pop, c.name).toBeCloseTo(1, 6);
      }
      expect(worldSum(s, 'remit')).toBeLessThan(1e-12);
      expect(finite(s)).toBe(true);
    }
  });

  it('refugiados só cruzam fronteira de terra, ninguém passa do teto, e a guerra ao lado custa produtividade', () => {
    const { s, poor, famines } = uneven(64), w = s.world, near = topology(64, w).adj[poor.id], before = w.countries.map((c) => c.pop);
    const got = yearMigration(s, famines);
    expect(poor.soc.migRate).toBeLessThan(0);
    expect(got.some((x) => x > 0)).toBe(true);
    got.forEach((x, id) => x > 0 && expect(near.has(id), w.countries[id].name).toBe(true));
    w.countries.forEach((c, i) => c.alive && expect(c.pop / before[i] - 1, c.name).toBeLessThanOrEqual((c.colonyType === 'povoamento' ? 0.025 : c.era >= 1 ? 0.015 : 0.008) + 1e-12));
    const nb = w.countries[[...near][0]];
    expect(neighborWarDrag(s, nb)).toBeLessThanOrEqual(-0.007);
    expect(neighborWarDrag(s, nb)).toBeGreaterThanOrEqual(-0.022);
  });

  it('portos fechados não mandam nem recebem ninguém, e a colônia de povoamento ganha terra com quem chega', () => {
    const { s, poor } = uneven(65), settler = s.world.countries.find((c) => c.colonyType === 'povoamento')!, x = settler.econ.x;
    poor.soc.civilWarUntil = -1;
    poor.econ.closedPorts = true;
    yearMigration(s, s.world.countries.map(() => 0));
    expect(poor.soc.migRate).toBe(0);
    expect(settler.soc.migRate).toBeGreaterThan(0);
    expect(settler.econ.x).toBeGreaterThan(x);
  });
});

describe('bancos centrais modernos', () => {
  it('sem a segunda onda (mach = 0) a profundidade bancária é a de sempre; com ela, sobe só para quem não tem banco central nem vapor', () => {
    const after = (mach: number | undefined, f: (c: Country) => void = () => {}) => {
      const s = newGame1771(71), c = find(s);
      c.demo.literacy = 0.5;
      f(c);
      for (let y = 0; y < 20; y++) yearFiscal(c, mach);
      return c.econ.bFin;
    };
    expect(after(0)).toBe(after(undefined));
    expect(after(0.6)).toBeGreaterThan(after(0) + 0.05);
    const bank = (c: Country) => (c.centralBank = true), steam = (c: Country) => (c.era = 2);
    for (const f of [bank, steam]) expect(after(0.6, f)).toBe(after(0, f));
  });

  it('a IA não consolida por moda antes da segunda onda', () => {
    const go = (mach: number) => {
      const s = newGame1771(72), c = find(s);
      s.world.global.mach = mach;
      Object.assign(c.econ, { bFin: 0.35 });
      Object.assign(c.fiscal, { consolidated: false });
      c.axes.leg = 0.6;
      c.fiscal.spending.debt = 0.1; // sem aperto: só a moda decide
      const asked = Array.from({ length: 60 }, (_, k) => {
        const w = structuredClone(s), me = w.world.countries[c.id];
        aiYear(w, me, mulberry32(k));
        return me.policy.pending.some((p) => p.id === 'consolidateDebt');
      });
      return asked.filter(Boolean).length;
    };
    expect(go(0.1)).toBe(0);
    expect(go(0.6)).toBeGreaterThan(0);
  });
});

describe('save v11 → v12', () => {
  it('mesma economia dos soberanos, mundo sem pactos, colônias com crédito, e a crise aberta resolve', () => {
    const s = keepPeace(newGame1771(85));
    s.playerId = find(s, (c) => c.archetype === 'maritimo').id;
    run(s, 900);
    expect(s.world.countries.every((c) => c.alive)).toBe(true); // a v11 não conhecia Estados extintos: com um deles, o save não seria de verdade
    const me = s.world.countries[s.playerId];
    me.pol!.crisis = null;
    openCrisis(s, me, 'riot', { psi: 0.6, mass: 0.5, elite: 0.5, state: 0.5 }, rig());
    const v11: any = { ...stripDiplomacy(JSON.parse(serialize(s))), schemaVersion: 11 }, m = migrate(structuredClone(v11));
    expect(m.schemaVersion).toBe(SCHEMA_VERSION);
    expect(m.world.dip).toEqual({ pacts: [], sanctions: [], rivals: [], hostility: {}, diaspora: {}, covertCd: {} });
    m.world.countries.forEach((c, i) => {
      const o = v11.world.countries[i];
      expect([c.gdpPerCap, c.wageRatio, c.debtPct, c.pop, c.pol?.psi]).toEqual([o.gdpPerCap, o.wageRatio, o.debtPct, o.pop, o.pol?.psi]);
      expect([c.econ.closedPorts, c.policy.rates.propaganda, c.fiscal.spending.propaganda, c.soc.migRate, c.sfc.remit, c.sfc.access]).toEqual([false, 0, 0, 0, 0, 1]);
      if (c.pol) expect([c.pol.cooldown.tradeWar, c.pol.cooldown.refugeeWave]).toEqual([m.tickIndex + 12, m.tickIndex + 12]);
      if (c.colonyType) expect(c.sfc.res, c.name).toBeCloseTo(reserveGoal(c), 9);
    });
    expect(finite(m)).toBe(true);
    expect(deserialize(serialize(m))).toEqual(m);
    expect(resolveCrisis(m, 1)).toBe(true);
    run(m, 120);
    expect(finite(m)).toBe(true);
  });
});

describe('mundo sem indústria', () => {
  it('ninguém na Era 2: nenhuma difusão bancária nova', () => {
    const s = newGame1771(91);
    expect(s.world.global.mach).toBe(0);
    for (const c of s.world.countries) expect(reach(c)).toBe(c.econ.open);
  });
});
