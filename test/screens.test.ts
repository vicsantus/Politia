// Telas: nomes no mapa, busca, nomes nos acontecimentos, avisos que pausam, lista de saves, tensões e legado.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { newGame1771 } from '../src/engine/gen/world1771.ts';
import { generateGeography } from '../src/engine/gen/geography.ts';
import { emptyLegacy } from '../src/engine/systems/modern.ts';
import type { Country, GameEvent } from '../src/engine/types.ts';
import { EventText, eventParts } from '../src/ui/EventText.tsx';
import { countryLabels } from '../src/ui/labels.ts';
import { progress } from '../src/ui/Legacy.tsx';
import { alarms } from '../src/ui/news.ts';
import { byGame } from '../src/ui/Saves.tsx';
import { findCountries } from '../src/ui/Search.tsx';
import { Stress, stressRows } from '../src/ui/Stress.tsx';
import { asSeen, Transition } from '../src/ui/Transition.tsx';
import { Diplomacy } from '../src/ui/Diplomacy.tsx';
import { labourRows, Treasury } from '../src/ui/Treasury.tsx';
import { CountryCard } from '../src/ui/CountryCard.tsx';
import { WarsPanel } from '../src/ui/WarsPanel.tsx';
import { setPhase } from '../src/engine/economy/planned.ts';
import { ftaGain } from '../src/engine/systems/diplomacy.ts';
import { gravity } from '../src/engine/systems/trade.ts';
import { newGame1950 } from '../src/engine/gen/world1950.ts';
import { CRISES } from '../src/engine/content/crises.ts';
import { CRISIS } from '../src/ui/text.ts';
import { readiness } from '../src/engine/systems/ways.ts';
import type { PlayerView } from '../src/ui/Indicator.tsx';
import type { SaveMeta } from '../src/worker/protocol.ts';

describe('nomes no mapa', () => {
  /** Fila de províncias de oeste a leste; −1 é mar. Vizinhas se tocam. */
  const strip = (owners: number[], at = owners.map((_, i): [number, number] => [10 * i, 0])) => {
    const countries = ['Alfa', 'Beta'].map((name, id) => ({ id, name })) as Country[];
    const provinces = owners.map((owner) => ({ owner, land: owner >= 0 })) as never;
    return countryLabels({ countries, provinces }, { centroids: at, neighbors: owners.map((_, i) => [i - 1, i + 1].filter((j) => j >= 0 && j < owners.length)) });
  };

  it('país unido: um nome só, no centro', () => {
    expect(strip([0, 0, 0, 1])).toMatchObject([{ id: 0, x: 10, main: true, size: 3 }, { id: 1, x: 30 }]);
  });

  it('país partido por mar ou por outro país: um nome em cada parte, e a maior vale pelo país todo', () => {
    const alfa = strip([0, 0, 0, -1, 0, 1, 0, 0]).filter((l) => l.id === 0);
    expect(alfa.map(({ x, size, main }) => [x, size, main])).toEqual([[10, 6, true], [40, 1, false], [65, 2, false]]);
  });

  it('centro fora do país: o nome vai para a província dele mais próxima', () => {
    // Alfa faz um arco em volta de Beta, que ocupa o centro
    const [alfa] = countryLabels(
      { countries: [{ name: 'Alfa' }, { name: 'Beta' }] as Country[], provinces: [0, 0, 0, 1].map((owner) => ({ owner, land: true })) as never },
      { centroids: [[0, 0], [10, 12], [20, 0], [10, 4]], neighbors: [[1, 3], [0, 2, 3], [1, 3], [0, 1, 2]] },
    );
    expect([[0, 0], [10, 12], [20, 0]]).toContainEqual([alfa.x, alfa.y]);
  });

  it('no mundo gerado, todo país vivo tem exatamente um nome principal', () => {
    const s = newGame1771(224953100), labels = countryLabels(s.world, generateGeography(s.seed).geometry);
    expect(labels.filter((l) => l.main).map((l) => l.id).sort((a, b) => a - b)).toEqual(s.world.countries.filter((c) => c.alive).map((c) => c.id));
  });
});

describe('busca', () => {
  const C = [['Torvago', true], ['São Bento', true], ['Bentória', true], ['Lintor', false]].map(([name, alive], id) => ({ id, name, alive })) as Country[];
  const names = (q: string) => findCountries(C, q).map((c) => c.name);
  it('ignora acento e maiúscula, e põe antes quem começa com o texto', () => {
    expect(names('SAO')).toEqual(['São Bento']);
    expect(names('bento')).toEqual(['Bentória', 'São Bento']);
  });
  it('vazia não lista ninguém, e país extinto não aparece', () => {
    expect(names('  ')).toEqual([]);
    expect(names('tor')).toEqual(['Torvago', 'Bentória']);
  });
});

describe('acontecimentos', () => {
  const C = [{ id: 0, name: 'Lorgois', alive: true }, { id: 1, name: 'Torvago', alive: true }, { id: 2, name: 'Artor', alive: false }] as Country[];
  const pact = (c: number, other: number): GameEvent => ({ t: 0, c, other, kind: 'pact', pact: 'ally', ended: true });
  it('os nomes viram países, e o texto em volta não muda', () => {
    expect(eventParts(pact(1, 0), C)).toEqual([C[1], ' rompe aliança com ', C[0], '.']);
    expect(eventParts({ t: 0, c: 0, kind: 'plague' }, C)).toEqual(['Uma pandemia corre o mundo.']);
  });
  it('país extinto fica só como texto', () => {
    const html = renderToStaticMarkup(createElement(EventText, { e: pact(1, 2), countries: C, onSelect: () => {} }));
    expect(html).toBe('<button class="link">Torvago</button> rompe aliança com Artor.');
  });
  it('pausam: o que fazem contra você e a queda do seu governo, e não o que você mesmo fez', () => {
    const e = (x: Partial<GameEvent>) => alarms({ t: 0, c: 1, other: 0, kind: 'war', ...x }, 0);
    expect([e({}), e({ kind: 'rival' }), e({ kind: 'pact', ended: true }), e({ kind: 'coup', c: 0, other: undefined })]).toEqual([true, true, true, true]);
    expect([e({ c: 0, other: 1 }), e({ kind: 'rival', ended: true }), e({ kind: 'pact' }), e({ other: 2 }), e({ kind: 'coup' })]).toEqual([false, false, false, false, false]);
  });
});

it('a lista de saves junta cada partida, na ordem do último save', () => {
  const m = (id: string, game: string) => ({ id, game }) as SaveMeta;
  expect(byGame([m('c', 'x'), m('b', 'y'), m('a', 'x')]).map((g) => g.map((s) => s.id))).toEqual([['c', 'a'], ['b']]);
});

describe('painel do país', () => {
  const view = (): PlayerView => {
    const s = newGame1771(7), c = s.world.countries.find((c) => c.pol)!;
    c.policy.rates.censorship = 0;
    return { seed: s.seed, scenario: s.scenario, world: s.world, c, clock: { tickIndex: 0, year: 1771, month: 1, running: false, speed: 1 }, data: { queue: [], history: [], quarters: [], legacy: emptyLegacy() } };
  };

  it('tensões: a política com as três partes, bancos, câmbio e juros; agitação só na Era 3 e guerra só com cansaço', () => {
    const v = view(), keys = () => stressRows(v).map((r) => r.key);
    expect(keys()).toEqual(['psi', 'banks', 'currency', 'debt']);
    expect(stressRows(v)[0].parts!.map((r) => r.v)).toEqual([v.c.pol!.psi.mass, v.c.pol!.psi.elite, v.c.pol!.psi.state]);
    v.c.era = 3;
    v.c.mil.ww = 0.5;
    expect(keys()).toEqual(['psi', 'banks', 'currency', 'debt', 'unrest', 'war']);
  });

  it('sob censura alta, a tela não entrega o stress real nem as partes', () => {
    const v = view();
    Object.assign(v.c.pol!.psi, { v: 0.61234, mass: 0.71234, elite: 0.81234, state: 0.51234 });
    v.c.policy.rates.censorship = 90;
    const [psi] = stressRows(v), html = renderToStaticMarkup(createElement(Stress, { view: v }));
    expect(psi.parts).toBeUndefined();
    expect(psi.v).not.toBe(0.61234);
    for (const real of ['0.61234', '0.71234', '0,71', '0,81', '0,51']) expect(html).not.toContain(real);
  });

  it('uma colônia não tem stress político nem câmbio próprios', () => {
    const v = view();
    v.c = v.world.countries.find((c) => c.col)!;
    expect(stressRows(v).map((r) => r.key)).toEqual(['banks', 'debt']);
  });

  it('legado: diz quanto falta, e o que outro país já levou', () => {
    const v = view(), rival = v.world.countries.find((o) => o !== v.c && o.pol)!;
    expect(progress('industry', v).lost).toBeUndefined();
    rival.era = 2;
    expect(progress('industry', v)).toEqual({ text: `${rival.name} já entrou na Era 2.`, lost: true });
    v.data.legacy.demSince = 1868;
    v.clock.year = 1900;
    expect(progress('democracy', v).text).toBe('Democracia desde 1868: 32 de 80 anos.');
  });
});

describe('transição socialista', () => {
  const at = (kind: string) => {
    const s = newGame1950(5), c = s.world.countries.find((o) => o.archetype === kind)!;
    const view = { seed: s.seed, scenario: '1950', world: s.world, clock: { tickIndex: s.tickIndex, year: s.year, month: s.month }, c, data: { queue: [], history: [], quarters: [], legacy: s.legacy } } as unknown as PlayerView;
    return { s, c, view, html: () => renderToStaticMarkup(createElement(Transition, { view, onOrder: () => {} })) };
  };

  it('avisa o preço do salto com o mesmo número que o motor cobra', () => {
    const { s, view, html } = at('superPlano'), { cut, missing } = readiness(s, asSeen(view), 'labourVouchers')!;
    expect(cut).toBeGreaterThan(0);
    expect(html()).toContain(`faltam ${missing.length} condições`);
    expect(html()).toContain(`A indústria perde ${Math.round(100 * cut)}%`);
  });

  it('quem está no mercado vê só a ruptura, e antes da Era 3 nem isso', () => {
    const { c, html } = at('ocidental');
    expect(html()).toContain('Estatizar bancos');
    expect(html()).not.toContain('vales-trabalho');
    c.era = 2;
    expect(html()).toBe('');
  });

  it('a tela mede com as estimativas do censo, e não com o valor real', () => {
    const { c, view } = at('superPlano'), x = asSeen(view);
    expect(x.demo.literacy).not.toBe(c.demo.literacy);
    expect(x.demo.e0).not.toBe(c.demo.e0);
  });

  it('sem dinheiro: o orçamento reparte o trabalho, e some tudo o que é imposto, déficit ou soldo atrasado', () => {
    const { s, c, view } = at('superPlano'), html = () => renderToStaticMarkup(createElement(Treasury, { view, onOrder: () => {} }));
    c.debtPct = 40;
    expect(html()).toContain('Impostos');
    setPhase(s, c, 3);
    const page = html();
    expect(page).toContain('Orçamento do trabalho');
    expect(page).toContain('Contas externas');
    for (const gone of ['Impostos', 'Receita', 'Saldo', 'Crédito racionado', 'soldos', 'crise fiscal']) expect(page, gone).not.toContain(gone);
    expect(labourRows(c).reduce((t, [, v]) => t + v, 0)).toBeCloseTo(100, 9);
    expect(labourRows(c)[0][1]).toBeGreaterThan(20);
    expect(stressRows(view).map((r) => r.key)).toEqual(['psi', 'currency', 'unrest']);
    const card = renderToStaticMarkup(createElement(CountryCard, { world: s.world, id: c.id, seed: s.seed, year: s.year }));
    expect(card).toContain('vales-trabalho');
    for (const gone of ['Receita do Tesouro', 'racionado', 'Dívida pública']) expect(card, gone).not.toContain(gone);
    c.mil.ws = -5;
    expect(renderToStaticMarkup(createElement(WarsPanel, { view, onOrder: () => {}, onSelect: () => {} }))).not.toContain('Como pagar a guerra');
  });

  it('o acordo de comércio mostra o ganho dos dois lados', () => {
    const { s, c, view } = at('superCapital'), g = gravity(s);
    const other = s.world.countries.filter((o) => o.pol && o !== c).reduce((a, b) => (ftaGain(g, b, c) > ftaGain(g, a, c) ? b : a));
    s.world.dip = { ...s.world.dip, pacts: [], sanctions: [] };
    const two = (v: number) => (100 * v).toFixed(2).replace('.', ',');
    const html = renderToStaticMarkup(createElement(Diplomacy, { view: view as never, other, onOrder: () => {} }));
    expect(html).toContain(`+${two(ftaGain(gravity(s), c, other))}%`);
    expect(html).toContain(`+${two(ftaGain(gravity(s), other, c))}%`);
  });

  it('toda crise tem um texto por opção', () => {
    for (const [id, { options }] of Object.entries(CRISES)) expect(CRISIS[id as keyof typeof CRISIS].options.length, id).toBe(options.length);
  });
});
