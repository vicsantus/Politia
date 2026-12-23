// Fase 2c: ordens do jogador, orçamento previsto, "Por quê?", histórico e saves.
import { describe, expect, it } from 'vitest';
import { dropStale, issue, takeDue, type Command } from '../src/engine/commands.ts';
import { CRISES } from '../src/engine/content/crises.ts';
import { noModern } from '../src/engine/content/levers.ts';
import { explain, SERIES, type Explained } from '../src/engine/explain.ts';
import { newGame1771 } from '../src/engine/gen/world1771.ts';
import { deserialize, migrate, serialize } from '../src/engine/save.ts';
import { stripIndustry, stripSociety } from './helpers.ts';
import { resolveCrisis } from '../src/engine/systems/crises.ts';
import { terms, target, GROUPS } from '../src/engine/systems/groups.ts';
import { psiShock } from '../src/engine/systems/psi.ts';
import { forecast, quarterFiscal, revenueOf, spending, treasury } from '../src/engine/systems/state.ts';
import { step } from '../src/engine/tick.ts';
import { SCHEMA_VERSION, type Country, type GameState } from '../src/engine/types.ts';
import { paint, politicalColors } from '../src/ui/lenses.ts';
import { generateGeography } from '../src/engine/gen/geography.ts';

/** Partida com o primeiro soberano que satisfaz a condição. */
function start(seed: number, ok: (c: Country) => boolean = () => true) {
  const s = newGame1771(seed);
  const c = s.world.countries.find((c) => c.pol && ok(c))!;
  s.playerId = c.id;
  return { s, c };
}
/** Roda meses resolvendo as crises do jogador com a primeira opção livre, como o Worker (entre dois ticks). */
function run(s: GameState, months: number, queue: Command[] = []) {
  for (let m = 0; m < months; m++) {
    const c = s.world.countries[s.playerId];
    if (c.pol!.crisis) for (let k = 0; !resolveCrisis(s, k); k++);
    step(s, takeDue(queue, s.tickIndex));
  }
}

describe('ordens do jogador', () => {
  const rates = { land: 5, tithe: 5, customs: 20, excise: 0, income: 0, army: 3, cadastre: 0, canals: 0, schools: 0, censorship: 0, propaganda: 0, ...noModern() };
  const customs = (value: number) => ({ kind: 'setLever', lever: 'customs', value }) as const;

  it('imposto e subsídio valem no trimestre (inclusive o atual); outros decretos, no mês', () => {
    const at = (tick: number, body: Parameters<typeof issue>[1]) => {
      const q: Command[] = [];
      issue(q, body, tick, rates);
      return q[0].tickIndex;
    };
    expect([0, 1, 2, 3, 4].map((t) => at(t, customs(21)))).toEqual([0, 3, 3, 3, 6]);
    expect(at(4, { kind: 'decree', id: 'breadSubsidy' })).toBe(6);
    expect(at(4, { kind: 'decree', id: 'abolishGuilds' })).toBe(4);
  });

  it('nova ordem substitui a da mesma alavanca; voltar ao valor ou repetir o decreto cancela', () => {
    const q: Command[] = [];
    issue(q, customs(21), 1, rates);
    issue(q, customs(22), 1, rates);
    issue(q, { kind: 'setLever', lever: 'army', value: 4 }, 1, rates);
    expect(q.filter((c) => c.kind === 'setLever' && c.lever === 'customs')).toEqual([{ ...customs(22), tickIndex: 3 }]);
    issue(q, customs(20), 1, rates);
    expect(q).toHaveLength(1);
    issue(q, { kind: 'decree', id: 'promoteEnclosures' }, 1, rates);
    issue(q, { kind: 'decree', id: 'banEnclosures' }, 1, rates);
    expect(q.filter((o) => o.kind === 'decree').map((o) => o.id)).toEqual(['banEnclosures']); // opostos se substituem
    issue(q, { kind: 'decree', id: 'banEnclosures' }, 1, rates);
    issue(q, { kind: 'decree', id: 'abolishGuilds' }, 1, rates);
    issue(q, { kind: 'decree', id: 'abolishGuilds' }, 1, rates);
    expect(q).toEqual([{ kind: 'setLever', lever: 'army', value: 4, tickIndex: 3 }]);
  });

  it('a escolha de crise não é desfeita pela fila, nem com o subsídio já ligado', () => {
    const { s, c } = start(5);
    c.policy.subsidy = true; // já ligado: antes = depois, e ainda assim o "desligar" da fila tem de sair
    c.policy.rates.excise = 6;
    c.pol!.crisis = { id: 'riot', opened: 0, trigger: {} };
    let q: Command[] = [];
    issue(q, { kind: 'setLever', lever: 'excise', value: 8 }, 1, c.policy.rates);
    issue(q, { kind: 'setLever', lever: 'customs', value: 1 }, 1, c.policy.rates);
    issue(q, { kind: 'decree', id: 'breadSubsidy' }, 1, c.policy.rates);
    const before = { ...c.policy.rates };
    expect(resolveCrisis(s, 1)).toBe(true); // concessões
    q = dropStale(q, before, c.policy.rates, !!CRISES.riot.options[1].bread);
    expect(q.map((o) => o.kind === 'setLever' && o.lever)).toEqual(['customs']);
    expect([c.policy.subsidy, c.policy.rates.excise]).toEqual([true, 4]);
  });

  it('subsídio do pão muda custo e salário no mesmo trimestre', () => {
    const { s, c } = start(3);
    run(s, 3);
    c.econ.harvest = 0.75;
    const off = deserialize(serialize(s));
    step(s, [{ kind: 'decree', id: 'breadSubsidy', tickIndex: 3 }]);
    step(off, []);
    const other = off.world.countries[c.id];
    expect(c.fiscal.spending.subsidy).toBeGreaterThan(0);
    expect(c.wageRatio).toBeGreaterThan(other.wageRatio * 1.1);
  });

  it('replay com alavancas, decretos e crises dá o mesmo save', () => {
    const play = () => {
      const { s, c } = start(8);
      const q: Command[] = [];
      for (let y = 0; y < 12; y++) {
        issue(q, { kind: 'setLever', lever: 'land', value: c.policy.rates.land - 1 }, s.tickIndex, c.policy.rates);
        issue(q, { kind: 'decree', id: y % 2 ? 'breadSubsidy' : 'protectGuilds' }, s.tickIndex, c.policy.rates);
        run(s, 12, q);
      }
      return s;
    };
    const a = play();
    expect(serialize(a)).toBe(serialize(play()));
    expect(a.world.countries[a.playerId].policy.rates.land).toBeLessThan(a.world.countries[a.playerId].policy.target.land);
  });

  it('decreto em vigor vira evento só no país do jogador', () => {
    const { s, c } = start(4, (c) => c.gguild > 0);
    const other = s.world.countries.find((o) => o.pol && o.id !== c.id && o.gguild > 0)!;
    step(s, [{ kind: 'decree', id: 'abolishGuilds', tickIndex: 0 }]);
    other.policy.pending.push({ id: 'abolishGuilds', due: s.tickIndex });
    step(s, []);
    expect(s.events.filter((e) => e.kind === 'decree')).toEqual([{ t: 0, c: c.id, kind: 'decree', decree: 'abolishGuilds' }]);
  });
});

describe('Tesouro', () => {
  it('orçamento previsto não muda o país e bate com o que o trimestre arrecada', () => {
    const { s, c } = start(6);
    run(s, 7);
    const before = serialize(s), rates = { ...c.policy.rates, customs: c.policy.rates.customs - 4, army: c.policy.rates.army + 1 };
    const x = forecast(s, c, rates, true);
    expect(serialize(s)).toBe(before);
    Object.assign(c.policy.rates, rates);
    c.policy.subsidy = true;
    quarterFiscal(s, c);
    expect([treasury(x), spending(x)]).toEqual([treasury(c), spending(c)]);
  });

  it('previsão respeita o teto da terra sem cadastro', () => {
    const { s, c } = start(6, (c) => c.kcad <= 0.4);
    expect(forecast(s, c, { land: 12 }, false).policy.rates.land).toBe(5);
  });

  it('contrabando: neutro na alíquota inicial, rende cada vez menos até 40%', () => {
    const { s, c } = start(2, (c) => c.policy.target.customs >= 15 && c.policy.target.customs <= 30);
    const t0 = c.policy.target.customs;
    const at = (v: number) => ((c.policy.rates.customs = v), revenueOf(s, c, 'customs'));
    const linear = at(t0);
    const real = c.policy.target;
    c.policy.target = null!; // gerador ainda calibrando
    expect(at(t0)).toBeCloseTo(linear, 10);
    c.policy.target = real;
    expect(at(40)).toBeLessThan((linear * 40) / t0);
    expect(at(40)).toBeGreaterThan(at(35));
    expect(at(40) - at(39)).toBeLessThan(at(t0 + 1) - at(t0));
    expect(at(10)).toBeGreaterThan((linear * 10) / t0); // baixar a tarifa traz comércio
  });
});

describe('"Por quê?" e histórico', () => {
  const INDS: Explained[] = ['gdp', 'wage', 'revenue', 'psi'];

  it('os drivers somam a variação e quase nada sobra em "outros", em várias partidas', () => {
    let leftover = 0, size = 0;
    for (let seed = 1; seed <= 6; seed++) {
      const { s, c } = start(seed);
      for (let q = 0; q < 60; q++) {
        run(s, 4); // cai em meses fora do fechamento
        for (const ind of INDS) {
          const e = explain(ind, s, s.quarters, c);
          if (!e) continue;
          expect(e.drivers.reduce((t, d) => t + d.delta, 0)).toBeCloseTo(e.total, 8);
          const scale = ind === 'gdp' ? 100 : 1;
          leftover += Math.abs(e.drivers.at(-1)!.delta) / scale;
          size += Math.abs(e.total) / scale;
        }
      }
    }
    expect(leftover / size).toBeLessThan(0.15);
  });

  it('subir a alfândega aparece como causa da receita', () => {
    const { s, c } = start(2, (c) => c.policy.rates.customs < 30 && c.econ.open > 0.2);
    run(s, 6);
    run(s, 12, [{ kind: 'setLever', lever: 'customs', value: c.policy.rates.customs + 8, tickIndex: 6 }]);
    const e = explain('revenue', s, s.quarters, c)!;
    expect(e.drivers[0].key).toBe('customs');
    expect(e.drivers[0].delta).toBeGreaterThan(0);
  });

  it('choque de Ψ no meio do trimestre entra como choque, não em "outros"', () => {
    const { s, c } = start(7);
    run(s, 14);
    const before = explain('psi', s, s.quarters, c)!;
    psiShock(c, 0.2);
    const after = explain('psi', s, s.quarters, c)!;
    expect(after.total - before.total).toBeCloseTo(0.2, 8);
    expect(after.drivers.find((d) => d.key === 'shock')!.delta).toBeGreaterThan(0.1);
  });

  it('a explicação não muda o estado; sem dois fechamentos, não explica', () => {
    const { s, c } = start(7);
    expect(explain('gdp', s, s.quarters, c)).toBeNull();
    run(s, 20);
    const before = serialize(s);
    INDS.forEach((i) => explain(i, s, s.quarters, c));
    expect(serialize(s)).toBe(before);
  });

  it('a meta de cada grupo é a soma dos termos', () => {
    const { s, c } = start(9);
    run(s, 30);
    for (const g of GROUPS) {
      const sum = terms(s, c, g).reduce((t, [, v]) => t + v, 0);
      expect(target(s, c, g)).toBeCloseTo(Math.min(0.95, Math.max(0.05, sum)), 10);
    }
  });

  it('histórico mensal por 10 anos, só janeiros antes disso; 5 fechamentos; save < 1 MB', () => {
    const { s } = start(3);
    run(s, 600);
    const t = s.history.map((r) => r[0]);
    expect(t.filter((x) => x > 599 - 120)).toHaveLength(120);
    expect(t.filter((x) => x <= 599 - 120)).toEqual(Array.from({ length: 40 }, (_, y) => 12 * y));
    expect(s.history[0]).toHaveLength(1 + SERIES.length);
    expect(s.quarters).toHaveLength(5);
    expect(serialize(s).length).toBeLessThan(1_000_000);
    expect(deserialize(serialize(s))).toEqual(s);
  });

  it('migração v4→v10 preserva a partida com o histórico vazio', () => {
    const { s } = start(11);
    run(s, 30);
    const { history, quarters, ...v4 } = stripSociety(stripIndustry(JSON.parse(serialize(s))));
    const m = migrate({ ...structuredClone(v4), schemaVersion: 4 });
    expect([m.history, m.quarters]).toEqual([[], []]);
    // Só a TFR e os pesos dos grupos (que abrem lugar para o GER) são recalculados
    const same = (x: any) => {
      for (const c of x.world.countries) {
        delete c.demo.tfr;
        for (const g of Object.values<any>(c.pol?.groups ?? {})) delete g.w;
      }
      return x;
    };
    expect(same(stripSociety(stripIndustry(structuredClone(m))))).toEqual(same({ ...v4, schemaVersion: SCHEMA_VERSION, history: [], quarters: [] }));
    step(m, []);
    expect(m.history).toHaveLength(1);
  });
});

describe('lente Indústria', () => {
  it('pinta toda a terra com a faixa de θ do dono', () => {
    const { world } = newGame1771(5), { geometry } = generateGeography(5);
    const c = world.countries[0];
    c.econ.theta = 0.22;
    const { fill, legend } = paint('industria', world, politicalColors(world, geometry), 5, 1771);
    world.provinces.forEach((p, i) => p.land && expect(fill[i]).toBe(legend[p.owner === c.id ? 4 : 0].color));
  });
});

describe('lente Agitação', () => {
  it('pinta soberanos por Ψ e deixa colônias e fronteiras neutras, com legenda', () => {
    const { world } = newGame1771(5), { geometry } = generateGeography(5);
    const { fill, legend } = paint('agitacao', world, politicalColors(world, geometry), 5, 1771);
    world.provinces.forEach((p, i) => p.land && expect(legend.map((l) => l.color)).toContain(fill[i]));
    const colony = world.provinces.findIndex((p) => p.land && !world.countries[p.owner].pol);
    expect(fill[colony]).toBe(legend.at(-1)!.color);
  });
});
