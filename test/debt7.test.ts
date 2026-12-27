// Fase 7: empréstimo do FMI por decreto e calote negociado.
import { describe, expect, it } from 'vitest';
import { reserveGoal } from '../src/engine/economy/sfc.ts';
import { newGame1771 } from '../src/engine/gen/world1771.ts';
import { mulberry32 } from '../src/engine/rng.ts';
import { deserialize, serialize } from '../src/engine/save.ts';
import { aiChoose } from '../src/engine/systems/ai.ts';
import { crisisOf, openCrisis, optionOk, resolveCrisis } from '../src/engine/systems/crises.ts';
import { terms } from '../src/engine/systems/groups.ts';
import { decree, enactDue } from '../src/engine/systems/policy.ts';
import { collect, defaultDebt, haircut, rationed, rationEnd, restructureDebt, serviceShare, treasury } from '../src/engine/systems/state.ts';
import { startWar } from '../src/engine/systems/war.ts';
import { step } from '../src/engine/tick.ts';
import type { Country, GameState } from '../src/engine/types.ts';
import { available } from '../src/engine/unlock.ts';
import { keepPeace } from './helpers.ts';

/** Um soberano depois da conferência, com os juros levando `svc` da receita. */
function debtor(svc = 0.5, seed = 5): { s: GameState; c: Country } {
  const s = newGame1771(seed), c = s.world.countries.find((o) => o.pol && o.archetype === 'maritimo')!;
  Object.assign(s.world.global, { front: 4.6, ideas: 5000, conference: 1945, bretton: 1945, anchor: c.id });
  Object.assign(s, { year: 1950, tickIndex: (1950 - 1771) * 12, playerId: c.id });
  Object.assign(c, { era: 4, centralBank: true, debtPct: 100, phiCred: 0.5 });
  for (const g of Object.values(c.pol!.groups)) g.loy = 0.7;
  collect(s, c);
  c.fiscal.coupon = (svc * treasury(c)) / 100;
  collect(s, c);
  return { s, c };
}

describe('renegociar a dívida', () => {
  it('corta de 20% a 45%, mais quanto pior a conta, e barateia o que sobra', () => {
    expect(haircut(debtor(0.26).c)).toBeCloseTo(0.2 + (0.2 * 0.01) / 0.35, 6);
    expect(haircut(debtor(0.7).c)).toBeCloseTo(0.4, 9);
    const { s, c } = debtor(0.7), coupon = c.fiscal.coupon, phi = c.phiCred, before = serviceShare(c);
    c.mon.program = s.tickIndex + 12;
    restructureDebt(s, c);
    expect(c.debtPct).toBeCloseTo(55, 9);
    expect(c.fiscal.coupon).toBeCloseTo(0.85 * coupon, 12);
    expect(c.phiCred).toBeCloseTo(phi - 0.12, 9);
    expect(serviceShare(c)).toBeLessThan(0.5 * before); // o orçamento já mostra a conta nova
  });

  it('raciona o crédito por 3 anos exatos, sem a punição nem a trava do calote', () => {
    const { s, c } = debtor();
    restructureDebt(s, c);
    expect([1950, 1951, 1952, 1953].map((year) => rationed({ year, world: s.world }, c))).toEqual([true, true, true, false]);
    expect(c.fiscal.lastDefault).toBe(-1);
    expect(terms(s, c, 'GC').find(([k]) => k === 'default')![1]).toBe(0);
    expect(optionOk(s, c, 'crownFiscal', 0)).toBe(true); // o calote à força continua à mão
    // O calote ainda vale 10 anos, e o prazo maior manda
    defaultDebt(s, c);
    expect(rationEnd(c)).toBe(1960);
  });

  it('pede conferência, juros altos, paz e crédito livre', () => {
    const { s, c } = debtor(), ok = () => available(s, c, 'restructure');
    expect(ok()).toEqual({ ok: true, falta: [] });
    s.world.global.conference = -1;
    expect(ok().falta).toEqual(['a conferência mundial']);
    s.world.global.conference = 1945;
    expect(available(debtor(0.2).s, debtor(0.2).c, 'restructure').falta).toEqual(['juros acima de 25% da receita']);
    restructureDebt(s, c);
    c.fiscal.coupon *= 3, collect(s, c);
    expect(ok().falta).toEqual(['crédito sem racionamento']);
  });

  it('por decreto leva 12 meses, e caduca se a guerra chegar antes', () => {
    const { s, c } = debtor();
    expect(decree(s, c, 'restructure')).toBe(true);
    expect(c.policy.pending).toMatchObject([{ id: 'restructure', due: s.tickIndex + 12 }]);
    const foe = s.world.countries.find((o) => o.pol && o !== c)!;
    startWar(s, foe.id, c.id, 'conquest', mulberry32(1));
    s.tickIndex += 12;
    enactDue(s, c);
    expect(c.debtPct).toBe(100);
    expect(s.events.at(-1)).toMatchObject({ kind: 'veto', decree: 'restructure', by: [] });
  });

  it('na crise fiscal vale na hora, não desconta duas vezes e não reabre no mês seguinte', () => {
    const { s, c } = debtor(0.95);
    keepPeace(s);
    decree(s, c, 'restructure');
    openCrisis(s, c, 'crownFiscal', { svc: 95, phi: 0.5 }, mulberry32(1));
    const cut = haircut(c);
    expect(resolveCrisis(s, 5)).toBe(true);
    expect(c.debtPct).toBeCloseTo(100 * (1 - cut), 9);
    expect(c.policy.pending).toEqual([]);
    for (let i = 0; i < 3; i++) step(s, []);
    expect(crisisOf(c)?.id).not.toBe('crownFiscal');
  });

  it('a IA renegocia em metade das crises, e quase nunca com populistas no poder; antes da conferência nem sorteia', () => {
    const picks = (who: 'conservatism' | 'populism') => {
      const { s, c } = debtor(0.5);
      s.playerId = -1;
      c.pol!.leader.ideology = who;
      return Array.from({ length: 400 }, (_, i) => ((c.lessons = null), aiChoose(s, c, 'crownFiscal', mulberry32(i)))).filter((k) => k === 5).length / 400;
    };
    expect(picks('conservatism')).toBeCloseTo(0.55, 1);
    expect(picks('populism')).toBeLessThan(0.25);
    const { s, c } = debtor(0.5), draws = { n: 0 };
    s.world.global.conference = -1;
    for (let i = 0; i < 50; i++) expect(aiChoose(s, c, 'crownFiscal', { state: 0, next: () => (draws.n++, 0) })).not.toBe(5);
    expect(draws.n).toBe(0); // o 1771 segue idêntico até a conferência
  });
});

describe('pedir ao FMI por decreto', () => {
  it('exige ser membro e precisar, e troca subsídio por reservas e juro baixo', () => {
    const { s, c } = debtor(0.4);
    expect(available(s, c, 'askFund').falta).toEqual(['ser membro do FMI']);
    c.mon.fund = true;
    Object.assign(c.policy.rates, { subsidies: 2, energy: 1, transfers: 6 });
    collect(s, c);
    const psi = c.pol!.psi.v, sin = c.pol!.groups.SIN.loy;
    expect(decree(s, c, 'askFund')).toBe(true);
    expect(c.mon.program).toBe(s.tickIndex + 36);
    expect([c.fiscal.spending.subsidies, c.fiscal.spending.energy]).toEqual([0, 0]); // o orçamento muda na hora
    expect(c.pol!.psi.v).toBeCloseTo(psi + 0.05, 9);
    expect(c.pol!.groups.SIN.loy).toBeCloseTo(sin - 0.15, 9);
    expect(available(s, c, 'askFund').falta).toEqual(['nenhum empréstimo em curso']);
  });

  it('quem está com as contas em ordem não tem o que pedir', () => {
    const { s, c } = debtor(0.1);
    c.mon.fund = true;
    c.sfc.res = reserveGoal(c);
    expect(available(s, c, 'askFund').ok).toBe(false);
    c.sfc.res = 1;
    expect(available(s, c, 'askFund').ok).toBe(true);
  });

  it('a IA que recorre ao fundo na crise continua recorrendo ao fundo', () => {
    const { s, c } = debtor(0.5);
    s.playerId = -1;
    c.mon.fund = true;
    const all = Array.from({ length: 300 }, (_, i) => ((c.lessons = null), aiChoose(s, c, 'crownFiscal', mulberry32(i)))); // a primeira resposta: repetida, a lição a mudaria
    expect(all.filter((k) => k === 4).length / 300).toBeGreaterThan(0.55);
    expect(aiChoose(s, c, 'suddenStop', { ...mulberry32(1), next: () => 0 })).toBe(3);
  });
});

it('um save sem o campo da renegociação abre igual, e com ele vai e volta', () => {
  const { s, c } = debtor();
  expect('rationUntil' in c.fiscal).toBe(false);
  expect(deserialize(serialize(s))).toEqual(s);
  restructureDebt(s, c);
  expect(deserialize(serialize(s)).world.countries[c.id].fiscal.rationUntil).toBe(1953);
});
