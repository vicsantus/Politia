// Fase 3c: contas do mundo e de cada país, hiato, desemprego, Gini, IR, Padrão-Ouro, crises financeiras e save v8.
import { afterEach, describe, expect, it } from 'vitest';
import { CRISES } from '../src/engine/content/crises.ts';
import { signals } from '../src/engine/economy/adapter.ts';
import { live } from '../src/engine/economy/money.ts';
import { obstacles, takeoff } from '../src/engine/economy/industry.ts';
import { gdp, output, potentialGdp } from '../src/engine/economy/organic.ts';
import { capital, interest, pressure, quarterSfc } from '../src/engine/economy/sfc.ts';
import { eventHook } from '../src/engine/events.ts';
import { explain, SERIES } from '../src/engine/explain.ts';
import { newGame1771 } from '../src/engine/gen/world1771.ts';
import { deserialize, migrate, serialize } from '../src/engine/save.ts';
import { aiChoose, aiYear } from '../src/engine/systems/ai.ts';
import { giniCap, initGini, yearClasses } from '../src/engine/systems/classes.ts';
import { checkCrises, optionOk, resolveCrisis } from '../src/engine/systems/crises.ts';
import { target } from '../src/engine/systems/groups.ts';
import { trading } from '../src/engine/systems/trade.ts';
import { decree, enactDue, setLever } from '../src/engine/systems/policy.ts';
import { psiParts, updatePsi } from '../src/engine/systems/psi.ts';
import { informal } from '../src/engine/systems/society.ts';
import { adjustDebt, CASH_MAX, emptyMil, quarterFiscal, rationed, revenueOf, rSov, saving, spending, treasury, warTax } from '../src/engine/systems/state.ts';
import { step } from '../src/engine/tick.ts';
import { SCHEMA_VERSION, type Country, type CrisisId, type GameEvent, type GameState } from '../src/engine/types.ts';
import { available } from '../src/engine/unlock.ts';
import { keepPeace, stripSfc } from './helpers.ts';
import { mulberry32 } from '../src/engine/rng.ts';

afterEach(() => (eventHook.on = undefined));

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const find = (s: GameState, ok: (c: Country) => boolean = () => true) => s.world.countries.find((c) => c.pol && ok(c))!;
const finite = (v: unknown): boolean => (typeof v === 'number' ? Number.isFinite(v) : !v || typeof v !== 'object' || Object.values(v).every(finite));
/** `expect` é lento demais para 200 mil conferências: só o erro passa por ele. */
const zero = (v: number, at: string) => Math.abs(v) < 1e-9 || expect.fail(`${at}: ${v}`);
/** Deixa o país pronto para o IR, o LOLR e o ouro. */
const modern = (c: Country) => {
  Object.assign(c, { era: 2, cest: 0.6, centralBank: true });
  c.demo.literacy = 0.5;
  Object.assign(c.econ, { bFin: 0.6, theta: 0.25 });
  c.fiscal.lastDefault = -1;
  c.sfc.res = 15;
  return c;
};

describe('contas', () => {
  it('o mundo fecha, e cada estoque anda exatamente o que o fluxo manda: 3 sementes × 100 anos, com calotes e crises', () => {
    const seen = { default: 0, rationed: 0, crisisDebt: 0, decreeDebt: 0, covertDebt: 0, war: 0, campaign: 0, warTax: 0, reparations: 0, overflow: 0, fleets: 0 };
    let checked = 0, skipped = 0;
    for (const seed of [41, 42, 43]) {
      const s = newGame1771(seed), sov = s.world.countries.filter((c) => c.pol);
      let crises: GameEvent[] = [], decrees: GameEvent[] = [], fleets: GameEvent[] = []; // `decrees`: o que o Estado gasta antes do fechamento, com as operações secretas; `fleets`: as expedições coloniais, depois dele
      const armed = new Set<number>(); // quem entrou em guerra no mês
      const moved = new Set<number>(); // quem ganhou, perdeu ou dividiu território no mês: as contas mudam de dono
      eventHook.on = (e) => {
        if (e.kind === 'crisis') crises.push(e);
        if (e.kind === 'decree' || e.kind === 'covert' || e.kind === 'abolition') decrees.push(e);
        if (e.kind === 'colonized') fleets.push(e);
        if (e.kind === 'war') armed.add(e.c).add(e.other!);
        if (e.kind === 'annexed' || e.kind === 'secession' || (e.kind === 'peace' && e.provs)) moved.add(e.c).add(e.other!);
        if (e.kind === 'protectorate') moved.add(e.other!);
        if (e.kind === 'independence') moved.add(e.c);
      };
      const halved = (c: Country) => crises.some((e) => e.c === c.id && (e.crisis === 'crownFiscal' || e.crisis === 'warDebtSpiral') && e.option === 0);
      // Quem mais paga juros é do jogador: a escolha dele cai entre dois ticks, então o calote se confere sem a conta do trimestre
      const burden = (c: Country) => c.fiscal.spending.debt / treasury(c);
      const me = sov.reduce((a, b) => (burden(b) > burden(a) ? b : a));
      s.playerId = me.id;
      for (let m = 0; m < 1200; m++) {
        if (me.pol?.crisis) {
          // As saídas de paz mudam território: aqui o jogador recusa todas
          const { id } = me.pol.crisis, net = me.debtPct - me.sfc.cash, k = ['peaceOffer', 'rearCollapse', 'protectorateDemand'].includes(id) ? 1 : CRISES[id].options.findIndex((_, i) => optionOk(s, me, id, i));
          const half = (id === 'crownFiscal' || id === 'warDebtSpiral') && k === 0 ? me.debtPct / 2 : 0;
          expect(resolveCrisis(s, k)).toBe(true);
          expect(me.debtPct - me.sfc.cash).toBeCloseTo(net - half + (CRISES[id].options[k].debt ?? 0), 9);
          seen.default += +(half > 0);
        }
        const quarter = s.tickIndex % 3 === 0;
        // Livro-caixa à parte, em valor: dívida menos caixa, e metal menos dívida externa
        const book = sov.map((c) => ({ gov: ((c.debtPct - c.sfc.cash) * gdp(c)) / 100, out: ((c.sfc.res - c.sfc.ext) * gdp(c)) / 100, gap: c.sfc.gap, merc: c.econ.merc + c.econ.comp, tight: rationed(s, c), pay: c.mil.finance, live: live(c) }));
        crises = [];
        decrees = [];
        fleets = [];
        moved.clear();
        armed.clear();
        step(s, []);
        sov.forEach((c, i) => {
          if (!c.pol || moved.has(c.id)) return; // o protetorado tem calote automático, fora desta conta
          const f = c.sfc, Y = gdp(c), b = book[i], at = `${seed} ${c.name} ${s.tickIndex}`, mine = crises.filter((e) => e.c === c.id);
          let gov = b.gov, out = b.out, spent = 0;
          // O custo do decreto e o fechamento do Tesouro vêm antes de a demanda do trimestre mexer no PIB
          const Yt = potentialGdp(c) * (1 + b.gap);
          for (const e of decrees) if (e.c === c.id && e.debt) (gov += (e.debt / 100) * Yt), seen[e.kind === 'covert' ? 'covertDebt' : 'decreeDebt']++;
          seen.war += +(c.fiscal.spending.war > 0);
          seen.campaign += +(c.fiscal.spending.campaign > 0);
          seen.warTax += +(warTax(c) > 0);
          seen.reparations += +(c.fiscal.spending.reparations !== 0);
          if (quarter) {
            const deficit = spending(c) - treasury(c);
            gov += (((deficit > 0 && b.tight ? 0.5 : 1) * deficit) / 400) * Yt;
            if (b.tight) seen.rationed++;
            out += (f.ca / 400) * Y + (f.res * (1 - 1 / 1.0025) * Y) / 100; // conta corrente e metal novo das minas
            zero((f.res - f.ext) / 100 - out / Y, `${at} reservas`);
          }
          for (const e of mine) {
            const o = CRISES[e.crisis!].options[e.option ?? -1];
            if (!o) continue; // crise aberta do jogador, ainda sem escolha
            if (o.debt) (gov += (o.debt / 100) * Y), (spent += o.debt), seen.crisisDebt++;
          }
          for (const e of fleets) if (e.c === c.id) (gov += (e.debt! / 100) * Y), (spent += e.debt!), seen.fleets++;
          if (halved(c)) gov -= (c.debtPct / 100) * Y; // a metade que sumiu
          const now = ((c.debtPct - f.cash) * Y) / 100;
          // Três casos em que o estado não guarda o que o trimestre pagou: calote no mês do fechamento, que refaz as contas
          // do ano, e decreto que muda o PIB mercantil entre o fechamento do Tesouro e o da demanda,
          // e guerra que muda de financiamento no mesmo mês, ou que começa nele e muda duas vezes. E quem emite: a inflação que ninguém esperava corrói a dívida (6b)
          if (quarter && (halved(c) || live(c) || b.live || armed.has(c.id) || b.pay !== c.mil.finance || b.merc !== c.econ.merc + c.econ.comp)) return void skipped++;
          checked++;
          // Só quem fechou o Tesouro no teto exato devolve a sobra ao setor privado
          const closed = ((f.cash - c.debtPct + spent) * Y) / (potentialGdp(c) * (1 + b.gap));
          if (quarter && Math.abs(closed - CASH_MAX) < 1e-6) zero(Math.min(0, now - gov) / Y, `${at} sobra`), seen.overflow++;
          else zero((now - gov) / Y, `${at} dívida`);
          zero(Math.min(0, f.res, f.cash, f.credit, f.stress, f.u, c.debtPct), `${at} negativo`);
        });
        if (!quarter) continue;
        const traders = s.world.countries.filter(trading), total = sum(traders.map(gdp));
        for (const k of ['ca', 'ext', 'remit'] as const) zero(sum(traders.map((c) => c.sfc[k] * gdp(c))) / total, `${seed} mundo ${k}`);
      }
    }
    expect(skipped / checked).toBeLessThan(0.01);
    for (const [k, n] of Object.entries(seen)) expect(n, k).toBeGreaterThan(0); // os casos difíceis aconteceram
  });

  it('o superávit quita a dívida e enche o caixa até o teto; o caixa paga antes de a dívida subir', () => {
    const s = newGame1771(5), c = find(s);
    c.debtPct = 1;
    Object.assign(c.policy.rates, { army: 0, land: 5, customs: 40 });
    for (let q = 0; q < 80; q++) quarterFiscal(s, c);
    expect([c.debtPct, c.sfc.cash]).toEqual([0, CASH_MAX]);
    adjustDebt(c, 5);
    expect([c.debtPct, c.sfc.cash]).toEqual([0, CASH_MAX - 5]);
    adjustDebt(c, 30);
    expect(c.debtPct).toBeCloseTo(30 - (CASH_MAX - 5), 9);
    expect(c.sfc.cash).toBe(0);
    // Uma queda do PIB infla o caixa em % dele; o fechamento seguinte traz de volta ao teto, até com déficit
    Object.assign(c, { debtPct: 0 });
    c.sfc.cash = 30;
    c.policy.rates.army = 8;
    Object.assign(c.policy.rates, { land: 0, customs: 0, excise: 0 });
    quarterFiscal(s, c);
    expect(spending(c)).toBeGreaterThan(treasury(c));
    expect([c.debtPct, c.sfc.cash]).toEqual([0, CASH_MAX]);
  });

  it('o saldo do Estado na tela é o que ele guarda: quitando a dívida, enchendo o caixa e no teto', () => {
    const s = newGame1771(5), c = find(s), phase = { debt: 0, cash: 0, full: 0 };
    c.debtPct = 3;
    Object.assign(c.policy.rates, { army: 0, land: 5, customs: 40 });
    expect(rationed(s, c)).toBe(false); // sob racionamento, metade do déficit são soldos atrasados, e não dívida
    for (let q = 0; q < 80; q++) {
      const { debtPct, sfc: { cash } } = c;
      quarterFiscal(s, c);
      const shown = saving({ ...c, debtPct, sfc: { ...c.sfc, cash } });
      expect(shown).toBeCloseTo(4 * (c.sfc.cash - c.debtPct - cash + debtPct), 9);
      phase[debtPct > 0 ? 'debt' : cash < CASH_MAX ? 'cash' : 'full']++;
    }
    expect(treasury(c) - spending(c)).toBeGreaterThan(1);
    expect(saving(c)).toBe(0);
    for (const [k, n] of Object.entries(phase)) expect(n, k).toBeGreaterThan(0);
  });
});

describe('hiato e desemprego', () => {
  it('os sinais da 3c ficam entre 0 e 100, e as parcelas somam 100% com qualquer hiato', () => {
    const s = newGame1771(6), c = find(s), coastal = s.world.provinces[c.capital].coastal;
    const read = () => {
      const m = signals(c), three = [m.unemployment, m.pressure, m.panic];
      expect(three.every((v) => v >= 0 && v <= 100), String(three)).toBe(true);
      expect(m.agr + m.merc + m.man + m.ind).toBeCloseTo(100, 9);
      return m;
    };
    read();
    Object.assign(c.sfc, { ca: -50, res: 0, stress: 3, u: 0.45 });
    output(c, coastal, -0.12);
    expect(read()).toMatchObject({ unemployment: 45, panic: 100 });
    Object.assign(c.sfc, { ca: 50, res: 90, stress: 0, u: 0 });
    output(c, coastal, 0.08);
    expect(read()).toMatchObject({ unemployment: 0, panic: 0 });
  });

  it('a partida nasce parada; as fronteiras ficam fora', () => {
    const s = newGame1771(6);
    for (let m = 0; m < 4; m++) step(s, []);
    for (const c of s.world.countries) {
      if (trading(c)) expect(Math.abs(c.sfc.gap), c.name).toBeLessThan(0.01);
      else expect([c.sfc.gap, c.sfc.credit, c.sfc.res, c.sfc.u, c.sfc.cash, c.sfc.ext], c.name).toEqual([0, 0, 0, 0, 0, 0]);
    }
  });

  it('em 100 anos a demanda faz ciclo, e não bônus: a média do hiato é zero no mundo, e de no máximo 1,2% em cada país', () => {
    const means: number[] = [];
    for (const seed of [51, 52, 53]) {
      const s = newGame1771(seed), gaps = new Map<number, number[]>();
      for (let m = 0; m < 1200; m++) {
        step(s, []);
        if (m % 3 === 0) for (const c of s.world.countries) if (c.pol && c.era >= 1) gaps.set(c.id, [...(gaps.get(c.id) ?? []), c.sfc.gap]);
        if (m % 12 === 0) for (const c of s.world.countries) zero(Math.max(0, informal(c) + c.sfc.u - 1), `${c.name} empregos`);
      }
      const long = [...gaps.values()].filter((g) => g.length >= 40);
      expect(long.length).toBeGreaterThan(0);
      for (const g of long) means.push(sum(g) / g.length), expect(Math.abs(means.at(-1)!)).toBeLessThan(0.012);
      expect(Math.max(...long.flat())).toBeGreaterThan(0.005);
      expect(Math.min(...long.flat())).toBeLessThan(-0.005);
    }
    expect(Math.abs(sum(means) / means.length)).toBeLessThan(0.004);
  });

  it('bancos quebrados derrubam o produto e sobem o desemprego, muito mais num país industrial', () => {
    const hit = (theta: number) => {
      const run = (stress: number) => {
        const s = newGame1771(7), c = find(s, (c) => c.archetype === 'maritimo');
        c.econ.theta = theta;
        for (let q = 0; q < 40; q++) quarterSfc(s); // acomoda
        c.sfc.stress = stress;
        for (let q = 0; q < 2; q++) quarterSfc(s);
        return [c.sfc.gap, c.sfc.u, interest(c)];
      };
      const calm = run(0), panic = run(0.5);
      return panic.map((v, i) => v - calm[i]);
    };
    const [gap, u, rate] = hit(0.3), [gap0] = hit(0);
    expect(gap).toBeLessThan(-0.02);
    expect(u).toBeGreaterThan(0.02);
    expect(rate).toBeGreaterThan(0.01);
    expect(gap).toBeLessThan(1.5 * gap0);
  });
});

describe('indústria, Gini e Ψ', () => {
  it('sem capital a indústria cresce mais devagar; o banco de fomento compensa parte; "o que segura" mostra', () => {
    const s = newGame1771(3), c = find(s);
    Object.assign(c, { wageRatio: 3.2, coal: 0.8, gguild: 0.25, uknow: 0.55, cest: 0.6 });
    Object.assign(c.axes, { leg: 0.5, lib: 0.45 });
    c.econ.kMerc = gdp(c);
    const rich = takeoff(s, c);
    expect(rich.funding).toBe(1);
    Object.assign(c.econ, { kMerc: 0.1 * gdp(c) });
    c.sfc.credit = 20;
    const poor = takeoff(s, c);
    expect(poor.funding).toBeCloseTo(0.3 / 0.8, 9);
    expect(poor.dTheta).toBeCloseTo(rich.dTheta * poor.funding, 12);
    expect(obstacles(s, c).find((o) => o.key === 'capital')!.gain).toBeCloseTo(0.8 / 0.3 - 1, 9);
    c.econ.infant = true;
    expect(takeoff(s, c).funding).toBeCloseTo(0.6 / 0.8, 9);
    expect(capital(c)).toBeCloseTo(0.6, 9);
  });

  it('o Gini nasce parado, sobe com a indústria e cai com o IR, sempre dentro da IPF', () => {
    const after = (f: (c: Country) => void) => {
      const s = newGame1771(8), c = find(s, (c) => c.demo.gini < giniCap(c.gdpPerCap) - 0.1), before = c.demo.gini;
      f(c);
      for (let y = 0; y < 30; y++) yearClasses(c, s.world.global.yFrontier);
      expect(c.demo.gini).toBeLessThanOrEqual(giniCap(c.gdpPerCap));
      return c.demo.gini - before;
    };
    expect(after(() => {})).toBeCloseTo(0, 9);
    expect(after((c) => (c.econ.theta = 0.4))).toBeGreaterThan(0.01);
    expect(after((c) => (c.policy.rates.income = 10))).toBeLessThan(-0.03);
    expect(after((c) => (c.wageRatio *= 0.7))).toBeGreaterThan(0.02);
  });

  it('recessão com desemprego sobe a meta do Gini; safra ruim não mexe nela', () => {
    const s = newGame1771(8), c = find(s, (c) => c.archetype === 'agrario'), coastal = s.world.provinces[c.capital].coastal;
    const pull = () => c.demo.gini - initGini(c), before = pull();
    output(c, coastal, -0.1);
    expect(pull()).toBeCloseTo(before, 12); // o hiato sozinho não é salário atrasado
    c.sfc.u += 0.05;
    expect(pull()).toBeCloseTo(before + 0.004, 12);
    c.sfc.u -= 0.05;
    c.econ.harvest = 0.7;
    output(c, coastal, 0);
    expect(pull()).toBeCloseTo(before, 12);
  });

  it('a metrópole financia a colônia: a falta de capital não freia a indústria dela', () => {
    const s = newGame1771(3), c = s.world.countries.find((c) => c.colonyType === 'povoamento')!;
    c.sfc.credit = 0;
    expect(capital(c)).toBeLessThan(0.8);
    expect(takeoff(s, c).funding).toBe(1);
  });

  it('quem quitou a dívida não fica imune: com salário baixo e grupos desleais, Ψ > 0,2', () => {
    const s = newGame1771(9), c = find(s, (c) => c.archetype === 'continental');
    Object.assign(c, { debtPct: 0, wageRatio: 1, cest: 0.35 });
    c.fiscal.spending.debt = 0;
    for (const g of Object.values(c.pol!.groups)) g.loy = 0.4;
    const p = psiParts(c);
    expect(p.state).toBeGreaterThan(0.05);
    expect(Math.cbrt(p.mass * p.elite * p.state)).toBeGreaterThan(0.2);
    c.sfc.stress = 1;
    expect(psiParts(c).state).toBeGreaterThan(p.state);
  });
});

describe('IR, última instância e Padrão-Ouro', () => {
  it('travam com o motivo e abrem com as instituições', () => {
    const s = newGame1771(10), c = find(s, (c) => !c.centralBank);
    expect(setLever(s, c, 'income', 5)).toBe(false);
    expect(available(s, c, 'income').falta).toContain('Era 1 (mecanização)');
    expect(available(s, c, 'lolr').falta).toContain('banco central');
    expect(available(s, c, 'adoptGold').falta).toContain('banco central');
    expect(available(s, c, 'leaveGold').ok).toBe(false);
    modern(c);
    expect((['income', 'lolr', 'adoptGold'] as const).map((k) => available(s, c, k).ok)).toEqual([true, true, true]);
    c.fiscal.lastDefault = s.year - 5;
    expect(available(s, c, 'adoptGold').falta).toEqual(['10 anos sem calote']);
  });

  it('a troca de Peel avança 1 p.p. por ano, e a regra do alvo não a desfaz nem sobe quem parte abaixo de 10%', () => {
    const peel = (t0: number) => {
      const s = newGame1771(10), c = modern(find(s));
      c.policy.rates.customs = c.policy.target.customs = t0;
      return Array.from({ length: 7 }, () => {
        Object.assign(c.fiscal.spending, { debt: 0, army: 0, court: 0 }); // folga fiscal
        for (const g of Object.values(c.pol!.groups)) g.loy = 0.6;
        aiYear(s, c, mulberry32(1));
        expect(c.policy.target.customs).toBe(t0);
        return [c.policy.rates.income, c.policy.rates.customs];
      });
    };
    expect(peel(20)).toEqual([[1, 19], [2, 18], [3, 17], [4, 16], [5, 15], [5, 15], [5, 15]]);
    expect(peel(8)).toEqual(Array(7).fill([0, 8]));
  });

  it('o IR arrecada e irrita o grande capital; o teto é 15%', () => {
    const s = newGame1771(10), c = modern(find(s)), gc = target(s, c, 'GC');
    expect(setLever(s, c, 'income', 99)).toBe(true);
    expect(c.policy.rates.income).toBe(15);
    const before = treasury(c);
    quarterFiscal(s, c);
    expect(c.fiscal.revenue.income).toBeGreaterThan(0.5);
    expect(treasury(c)).toBeGreaterThan(before);
    expect(target(s, c, 'GC')).toBeCloseTo(gc - 15 / 40, 9);
  });

  it('IR criado e cobrado no mesmo ano aparece como IR no "Por quê?", e não como instituições', () => {
    const s = newGame1771(12), b = modern(find(s)), a = structuredClone(b);
    a.era = 0;
    b.policy.rates.income = 5;
    const e = explain('revenue', s, [a, b], b)!;
    expect(e.drivers[0].key).toBe('income');
    expect(e.drivers[0].delta).toBeGreaterThan(0);
    expect(e.drivers.find((d) => d.key === 'institutions')).toBeUndefined();
  });

  it('o ciclo, o ouro e as finanças aparecem no "Por quê?", inclusive ao fundar o banco central com pouca reserva', () => {
    const s = newGame1771(12), base = modern(find(s, (c) => c.policy.rates.customs > 0)), coastal = s.world.provinces[base.capital].coastal;
    Object.assign(base, { centralBank: false, debtPct: 40 });
    base.sfc.res = 4;
    output(base, coastal); // `modern` muda a indústria sem refazer o PIB
    for (const g of Object.values(base.pol!.groups)) g.loy = 0.4;
    /** Maior causa entre o país e uma cópia mudada, os dois com as contas do trimestre fechadas. */
    const top = (ind: 'gdp' | 'revenue' | 'psi', change: (c: Country) => void) => {
      const [a, b] = [structuredClone(base), structuredClone(base)];
      change(b);
      for (const c of [a, b]) quarterFiscal(s, c), updatePsi(c);
      const e = explain(ind, s, [a, b], b)!;
      expect(Math.abs(e.drivers.at(-1)!.delta), ind).toBeLessThan(0.02 * Math.abs(e.total));
      return [e.drivers[0].key, Math.sign(e.drivers[0].delta)];
    };
    expect(top('gdp', (c) => output(c, coastal, c.sfc.gap - 0.05))).toEqual(['cycle', -1]);
    expect(top('revenue', (c) => (c.currency = 'GOLD'))).toEqual(['gold', 1]);
    expect(top('psi', (c) => (c.sfc.stress = 0.6))).toEqual(['finance', 1]);
    expect(top('psi', (c) => (c.centralBank = true))).toEqual(['finance', 1]);
  });

  it('o ouro baixa o juro 1,5 p.p. e sobe a alfândega 18%; sair tira a adoção da fila e custa credibilidade', () => {
    const s = newGame1771(10), c = modern(find(s, (c) => c.policy.rates.customs > 0));
    const r = rSov(c), customs = revenueOf(s, c, 'customs');
    expect(decree(s, c, 'adoptGold')).toBe(true);
    s.tickIndex += 12;
    enactDue(s, c);
    expect(c.currency).toBe('GOLD');
    expect(rSov(c)).toBeCloseTo(r - 0.015, 12);
    expect(revenueOf(s, c, 'customs')).toBeCloseTo(1.18 * customs, 9);
    c.policy.pending.push({ id: 'adoptGold', due: s.tickIndex + 12 });
    const phi = c.phiCred;
    expect(decree(s, c, 'leaveGold')).toBe(true);
    expect([c.currency, c.policy.pending.length]).toEqual(['MET', 0]);
    expect(c.phiCred).toBeCloseTo(phi - 0.1, 12);
  });

  it('sem metal, o juro sobe em dobro no Padrão-Ouro e a pressão cambial acende', () => {
    const c = modern(find(newGame1771(10)));
    expect(pressure(c)).toBeLessThan(0.1);
    c.sfc.res = 0;
    expect(pressure(c)).toBeGreaterThanOrEqual(0.35);
    expect(interest(c) - c.fiscal.rSov).toBeCloseTo(0.05, 9);
    c.currency = 'GOLD';
    expect(interest(c) - c.fiscal.rSov).toBeCloseTo(0.1, 9);
  });
});

describe('crises financeiras', () => {
  /** País do jogador num mês sem fechamento trimestral, já sem carência e sem outras crises à vista. */
  function ready(f: (c: Country) => void) {
    const s = newGame1771(11), c = modern(find(s, (c) => c.archetype === 'maritimo'));
    s.playerId = c.id;
    Object.assign(s, { tickIndex: 13, month: 2, year: 1772 });
    c.debtPct = 0;
    c.fiscal.spending.debt = 0;
    c.currency = 'MET';
    f(c);
    return { s, c };
  }
  const opened = (f: (c: Country) => void) => {
    const { s, c } = ready(f);
    step(s, []);
    return { s, c, id: c.pol!.crisis?.id };
  };

  it('abrem pelo tick, e só com o gatilho', () => {
    expect(opened(() => {}).id).toBeUndefined();
    const boom = (gap: number, up: number) => (c: Country) => Object.assign(c.sfc, { gap, credit: c.sfc.trend + up });
    expect(opened(boom(0, 11)).id).toBe('bankingCrisis');
    expect(opened(boom(0, 3)).id).toBeUndefined();
    expect(opened(boom(-0.04, 3)).id).toBe('bankingCrisis');
    expect(opened((c) => (c.sfc.res = 0)).id).toBe('suddenStop');
    expect(opened((c) => Object.assign(c.sfc, { ca: -1.5, res: 9, prev: [15, 12] })).id).toBe('suddenStop');
    const young = (u: number) => (c: Country) => {
      c.demo.urban = 0.3;
      c.sfc.u = u;
      c.soc.ages[1] = 0.4 * (c.soc.ages[2] + c.soc.ages[3] + c.soc.ages[4]);
    };
    expect(opened(young(0.2)).id).toBe('youthRevolt');
    expect(opened(young(0.1)).id).toBeUndefined();
  });

  it('a mesma crise não volta antes de 36 meses', () => {
    const { s, c } = opened((c) => (c.sfc.credit = c.sfc.trend + 15));
    expect(resolveCrisis(s, 2)).toBe(true);
    c.sfc.credit = c.sfc.trend + 15;
    const r = mulberry32(1), t = s.tickIndex;
    s.tickIndex = t + 35;
    checkCrises(s, c, r);
    expect(c.pol!.crisis).toBeNull();
    s.tickIndex = t + 36;
    checkCrises(s, c, r);
    expect(c.pol!.crisis!.id).toBe('bankingCrisis');
  });

  it('a parada súbita só reabre depois de a pressão ceder por 12 meses', () => {
    const { s, c } = opened((c) => (c.sfc.res = 0)), r = mulberry32(1), t = s.tickIndex;
    expect(resolveCrisis(s, 0)).toBe(true);
    const at = (dt: number, res: number) => {
      c.sfc.res = res;
      s.tickIndex = t + dt;
      checkCrises(s, c, r);
      return c.pol!.crisis?.id;
    };
    for (let dt = 1; dt <= 60; dt++) expect(at(dt, 0)).toBeUndefined(); // pressão alta o tempo todo: não é súbita
    for (let dt = 61; dt <= 72; dt++) at(dt, 15);
    expect(at(73, 0)).toBe('suddenStop');
  });

  it('emprestar aos bancos exige o decreto e é a saída mais barata', () => {
    const cost = (k: number) => {
      const { s, c } = opened((c) => ((c.sfc.credit = c.sfc.trend + 15), (c.sfc.lolr = k === 0)));
      const credit = c.sfc.credit;
      expect(resolveCrisis(s, k)).toBe(true);
      return { stress: c.sfc.stress, lost: 1 - c.sfc.credit / credit, debt: c.debtPct };
    };
    const { s, c } = opened((c) => (c.sfc.credit = c.sfc.trend + 15));
    expect(optionOk(s, c, 'bankingCrisis', 0)).toBe(false);
    expect(resolveCrisis(s, 0)).toBe(false);
    const [bagehot, bailout, letFail] = [0, 1, 2].map(cost);
    expect(bagehot.stress).toBeLessThan(bailout.stress);
    expect(bailout.stress).toBeLessThan(letFail.stress);
    expect(bagehot.lost).toBeLessThan(bailout.lost);
    expect(bagehot.debt).toBeLessThan(bailout.debt);
  });

  it('na parada súbita, suspender o ouro só existe para quem está nele; a tarifa trava perto do teto', () => {
    const at = (f: (c: Country) => void) => opened((c) => ((c.sfc.res = 0), f(c)));
    const off = at((c) => (c.policy.rates.customs = 38));
    expect([0, 1, 2].map((k) => optionOk(off.s, off.c, 'suddenStop', k))).toEqual([true, false, false]);
    const on = at((c) => ((c.currency = 'GOLD'), (c.policy.rates.customs = 20)));
    expect([0, 1, 2].map((k) => optionOk(on.s, on.c, 'suddenStop', k))).toEqual([true, true, true]);
    expect(resolveCrisis(on.s, 1)).toBe(true);
    expect(on.c.currency).toBe('MET');
  });

  it('a IA usa o emprestador de última instância e larga o ouro sob muita pressão, seja qual for o grupo mais forte', () => {
    const { s, c } = ready((c) => ((c.sfc.lolr = true), (c.currency = 'GOLD'), (c.sfc.res = 0))), r = mulberry32(1);
    expect(100 * pressure(c)).toBeGreaterThan(22);
    for (const g of ['GC', 'BUR', 'SIN'] as const) {
      c.pol!.coalition = [g];
      expect([aiChoose(s, c, 'bankingCrisis', r), aiChoose(s, c, 'suddenStop', r)], g).toEqual([0, 1]);
    }
    c.pol!.coalition = ['GC'];
    c.sfc.lolr = false;
    c.currency = 'MET';
    expect([aiChoose(s, c, 'bankingCrisis', r), aiChoose(s, c, 'suddenStop', r)]).toEqual([1, 0]);
  });

  it('reprimir a juventude com exército desleal custa mais Ψ e a lealdade dele', () => {
    const cost = (fa: number) => {
      const { s, c } = ready((c) => (c.pol!.groups.FA.loy = fa)), p = c.pol!, psi = p.psi.shock;
      p.crisis = { id: 'youthRevolt', opened: s.tickIndex, trigger: {} };
      expect(resolveCrisis(s, 0)).toBe(true);
      return [p.psi.shock - psi, p.groups.FA.loy - fa];
    };
    const loyal = cost(0.6), disloyal = cost(0.4);
    expect([loyal[0], disloyal[0]]).toEqual([expect.closeTo(0.05, 9), expect.closeTo(0.12, 9)]);
    expect(disloyal[1] - loyal[1]).toBeCloseTo(-0.1, 9);
  });

  it('em 100 anos a IA resolve as três, e quase nenhum soberano fica com Ψ = 0', () => {
    const n: Partial<Record<CrisisId, number>> = {};
    eventHook.on = (e) => e.kind === 'crisis' && (n[e.crisis!] = (n[e.crisis!] ?? 0) + 1);
    let calm = 0, sov = 0;
    for (let seed = 1000; seed < 1006; seed++) {
      const s = newGame1771(seed);
      for (let m = 0; m < 1200; m++) step(s, []);
      for (const c of s.world.countries) if (c.pol) sov++, (calm += +(c.pol.psi.v < 0.01));
    }
    for (const id of ['bankingCrisis', 'suddenStop', 'youthRevolt'] as const) expect(n[id] ?? 0, id).toBeGreaterThan(0);
    expect(calm / sov).toBeLessThan(0.03);
  });
});

describe('save v7 → v10', () => {
  it('v7 com indústria: mesma partida, 4 séries novas, carência das crises e nenhum NaN', () => {
    const s = keepPeace(newGame1771(1004));
    s.playerId = find(s, (c) => c.archetype === 'maritimo').id;
    for (let m = 0; m < 900; m++) {
      if (s.world.countries[s.playerId].pol!.crisis) for (let k = 0; !resolveCrisis(s, k); k++);
      step(s, []);
    }
    const v7: any = { ...stripSfc(JSON.parse(serialize(s))), schemaVersion: 7 }, m = migrate(structuredClone(v7));
    expect(m.schemaVersion).toBe(SCHEMA_VERSION);
    m.world.countries.forEach((c, i) => {
      const o = v7.world.countries[i];
      expect([c.gdpPerCap, c.wageRatio, c.debtPct, c.demo.gini, c.pol?.psi]).toEqual([o.gdpPerCap, o.wageRatio, o.debtPct, o.demo.gini, o.pol?.psi ?? undefined]);
      if (c.pol) expect((['bankingCrisis', 'suddenStop', 'youthRevolt'] as const).map((k) => c.pol!.cooldown[k])).toEqual([0, 1, 2].map(() => m.tickIndex + 12));
    });
    expect(m.history.every((row, i) => row.length === 1 + SERIES.length && row.slice(0, 12).every((v, k) => v === v7.history[i][k]))).toBe(true);
    expect(finite(m)).toBe(true);
    for (let t = 0; t < 60; t++) (m.world.countries[m.playerId].pol!.crisis = null), step(m, []);
    expect(finite(m)).toBe(true);
    expect(deserialize(serialize(m))).toEqual(m);
  });

  it('migrar num ano de safra ruim não enviesa a meta do Gini', () => {
    const base = newGame1771(1005), v7: any = { ...stripSfc(JSON.parse(serialize(base))), schemaVersion: 7 }, bad = structuredClone(v7);
    for (const c of bad.world.countries) (c.econ.harvest = 0.8), (c.mil = emptyMil()), output(c, base.world.provinces[c.capital].coastal);
    const [a, b] = [v7, bad].map((o) => migrate(structuredClone(o)).world.countries);
    a.forEach((c, i) => c.pol && expect(b[i].soc.g0, c.name).toBeCloseTo(c.soc.g0, 3));
  });
});
