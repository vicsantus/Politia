import { useState } from 'react';
import type { CommandBody } from '../engine/commands.ts';
import { COMECON_DECREES, DECREE, EMPIRE_DECREES, FISCAL_LEVERS, FUND_DECREES, ELECTION_DECREES, INDUSTRY_DECREES, MODERN_SPENDS, MODERN_TAXES, OIL_DECREES, POLITICAL_DECREES, RULES, SPENDS, TAXES, WAR_DECREES, WAY_DECREES, WORLD_DECREES } from '../engine/content/levers.ts';
import { oilShare } from '../engine/economy/oil.ts';
import { live, NEUTRAL, ownRate, TARGET } from '../engine/economy/money.ts';
import { moneyless } from '../engine/economy/planned.ts';
import { interest, pressure } from '../engine/economy/sfc.ts';
import { bankLimits, SUDDEN_STOP } from '../engine/systems/crises.ts';
import { CASH_MAX, forecast, rationed, rationEnd, saving, spending, stateSurplus, strain, treasury, warTax } from '../engine/systems/state.ts';
import type { Country, DecreeId, LeverId, ModernSpend, ModernTax } from '../engine/types.ts';
import { canOrder, COLONIAL_LEVERS } from '../engine/unlock.ts';
import { Indicator, type PlayerView } from './Indicator.tsx';
import { t } from './lang/index.ts';
import { Decrees, Levers, queued } from './Orders.tsx';
import { CURRENCY, fmt, n2, signed } from './text.ts';

const pct = (v: number) => `${fmt(v, 1)}%`;
const MONEY_DECREES: DecreeId[] = ['consolidateDebt', 'centralBank', 'lolr', 'adoptGold', 'leaveGold', 'issueFiat', 'joinBretton', 'floatCurrency', 'bankIndependence', 'endIndependence', 'restructure'];
const TAX_DECREES: DecreeId[] = ['taxPrivileged', 'abolishTaxFarming'];
const DECREES = (Object.keys(DECREE) as DecreeId[]).filter((id) => ![...MONEY_DECREES, ...TAX_DECREES, ...POLITICAL_DECREES, ...WORLD_DECREES, ...WAR_DECREES, ...EMPIRE_DECREES, ...INDUSTRY_DECREES, ...ELECTION_DECREES, ...OIL_DECREES, ...FUND_DECREES, ...WAY_DECREES, ...COMECON_DECREES].includes(id));
const TAX_ROW: Record<ModernTax, string> = { payroll: 'Encargos na folha', corp: 'Lucro das empresas', lvt: 'Valor da terra', wealth: 'Grandes fortunas', vat: 'IVA' };
const SPEND_ROW: Record<ModernSpend, string> = { health: 'Saúde', transfers: 'Aposentadorias e transferências', jobless: 'Seguro-desemprego', admin: 'Serviços públicos', subsidies: 'Subsídio à indústria', energy: 'Subsídio à energia', audit: 'Fiscalização digital' };
type Row = [string, (c: Country) => number, ('total' | 'rare')?];
const L = t.labour, DEBT = (c: Country) => c.fiscal.spending.debt;
/** Linhas do orçamento, em % do PIB por ano. `rare`: só aparece quando não é zero. */
const INCOME: Row[] = [
  ['Terra', (c) => c.fiscal.revenue.land],
  ['Alfândega', (c) => c.fiscal.revenue.customs],
  ['Excise', (c) => c.fiscal.revenue.excise],
  ['Imposto de renda', (c) => c.fiscal.revenue.income],
  ...MODERN_TAXES.map((k): Row => [TAX_ROW[k], (c) => c.fiscal.revenue[k], 'rare']),
  ['Excedente das estatais', stateSurplus, 'rare'],
  ['Imposto de guerra', warTax, 'rare'],
  ['Tributo das colônias', (c) => c.fiscal.colonialRev, 'rare'],
  ['Petróleo e fundo soberano', (c) => c.fiscal.oilRev, 'rare'],
];
const OUTLAY: Row[] = [
  ['Corte e administração', (c) => c.fiscal.spending.court],
  ['Exército', (c) => c.fiscal.spending.army],
  ['Cadastro', (c) => c.fiscal.spending.cadastre],
  ['Canais e ferrovias', (c) => c.fiscal.spending.canals],
  ['Escolas', (c) => c.fiscal.spending.schools],
  ...MODERN_SPENDS.map((k): Row => [SPEND_ROW[k], (c) => c.fiscal.spending[k], 'rare']),
  ['Subsídio do pão', (c) => c.fiscal.spending.subsidy],
  ['Propaganda externa', (c) => c.fiscal.spending.propaganda, 'rare'],
  ['Juros da dívida', DEBT],
  ['Guerra civil', (c) => c.fiscal.spending.war, 'rare'],
  ['Esforço de guerra', (c) => c.fiscal.spending.campaign, 'rare'],
  ['Programa e arsenal nuclear', (c) => c.fiscal.spending.nukes, 'rare'],
  ['Indenizações e ajuda externa (− é o que recebe)', (c) => c.fiscal.spending.reparations, 'rare'],
  ['Defesa e administração do império', (c) => c.fiscal.spending.empire, 'rare'],
  ['Investimento do plano', (c) => c.fiscal.spending.plan, 'rare'],
  ['Rede do plano', (c) => c.fiscal.spending.planNet, 'rare'],
];
const BUDGET: Row[] = [...INCOME, ['Receita', treasury, 'total'], ...OUTLAY, ['Gasto', spending, 'total'], ['Saldo', (c) => treasury(c) - spending(c), 'total']];
/** Sem dinheiro: para onde vai o trabalho do país. Soma 100. */
export const labourRows = (c: Country): [string, number][] => [
  [L.people, 100 - spending(c)],
  ...OUTLAY.map(([label, f]): [string, number] => [f === DEBT ? L.pay : label, f(c)]).filter(([, v]) => v !== 0),
];

interface Props { view: PlayerView; onOrder: (body: CommandBody) => void }

/** Aba Tesouro: orçamento, impostos, gastos ou moeda. */
export function Treasury({ view, onOrder }: Props) {
  const [open, setTab] = useState<'budget' | 'taxes' | 'spends' | 'money'>('budget'), { c } = view, cash = !moneyless(c);
  const tab = open === 'taxes' && !cash ? 'budget' : open; // a aba some quando o dinheiro acaba
  return (
    <>
      <nav className="subtabs" aria-label="Tesouro">
        <button aria-pressed={tab === 'budget'} onClick={() => setTab('budget')}>Orçamento</button>
        {cash && <button aria-pressed={tab === 'taxes'} onClick={() => setTab('taxes')}>Impostos</button>}
        <button aria-pressed={tab === 'spends'} onClick={() => setTab('spends')}>Gastos</button>
        <button aria-pressed={tab === 'money'} onClick={() => setTab('money')}>{cash ? 'Moeda' : L.tab}</button>
      </nav>
      {tab === 'budget' && (cash ? <Budget view={view} /> : <Labour view={view} />)}
      {tab === 'taxes' && (
        <Orders title="Impostos" ids={c.pol ? TAXES : TAXES.filter((k) => COLONIAL_LEVERS.includes(k))} view={view} onOrder={onOrder}>
          {c.pol && <>
            <h3>Decretos</h3>
            <Decrees ids={TAX_DECREES} view={view} onOrder={onOrder} />
            <Oil view={view} onOrder={onOrder} />
          </>}
        </Orders>
      )}
      {tab === 'spends' && (
        <Orders title="Gastos" ids={c.pol ? SPENDS : SPENDS.filter((k) => COLONIAL_LEVERS.includes(k))} view={view} onOrder={onOrder}>
          {c.pol && <>
            <h3>Decretos da economia</h3>
            <p className="muted">Serviço civil, anticorrupção, servidão e autonomia ficam na aba Política, com a censura. Portos, propaganda, conscrição e abolição ficam na aba Mundo. As leis de cada era e a transição socialista ficam na aba Indústria.</p>
            <Decrees ids={DECREES} view={view} onOrder={onOrder} />
          </>}
        </Orders>
      )}
      {tab === 'money' && (cash ? <MoneyTab view={view} onOrder={onOrder} /> : <Abroad view={view} onOrder={onOrder} />)}
    </>
  );
}

function Oil({ view, onOrder }: Props) {
  const { c } = view;
  if (c.econ.rent < 0.5 && c.econ.fund <= 0) return null;
  return (
    <>
      <h3>Petróleo</h3>
      <p className="muted">
        A renda do petróleo é de {pct(c.econ.rent)} do PIB, com o preço em {fmt(view.world.global.oil, 1)} vezes o normal, e você tem {fmt(100 * oilShare(view.world, c))}% das jazidas do mundo.
        {c.econ.fund > 0 && ` O fundo soberano guarda ${pct(c.econ.fund)} do PIB.`} Com integridade abaixo de 0,93, quanto maior a renda, menor o crescimento do resto; hoje a sua é {n2(c.fiscal.iq)}.
      </p>
      <Decrees ids={[c.econ.saving ? 'spendFund' : 'oilFund', 'oilEmbargo']} view={view} onOrder={onOrder} />
    </>
  );
}

/** Alavancas abertas primeiro; as modernas ainda travadas ficam recolhidas, para não encher a tela de quem está em 1771. */
function Split({ ids, view, onOrder }: Props & { ids: LeverId[] }) {
  const ctx = { year: view.clock.year, world: view.world }, late: LeverId[] = [...MODERN_TAXES, ...MODERN_SPENDS, ...RULES];
  const locked = ids.filter((k) => late.includes(k) && !canOrder(ctx, view.c, k).ok), open = ids.filter((k) => !locked.includes(k));
  return (
    <>
      <Levers ids={open} view={view} onOrder={onOrder} />
      {locked.length > 0 && (
        <details className="why">
          <summary className="ind-label">Ainda travadas ({locked.length}) e o que cada uma exige</summary>
          <Levers ids={locked} view={view} onOrder={onOrder} />
        </details>
      )}
    </>
  );
}

function Orders({ title, ids, view, onOrder, children }: Props & { title: string; ids: LeverId[]; children?: React.ReactNode }) {
  return (
    <section className="card" aria-label={title}>
      <Balance view={view} />
      <p className="muted">Mudanças valem no próximo trimestre{moneyless(view.c) ? '' : ', junto com a arrecadação'}.</p>
      <Split ids={ids} view={view} onOrder={onOrder} />
      {children}
    </section>
  );
}

/** Orçamento previsto com as ordens na fila; null se nenhuma muda a conta. */
function planned({ view }: { view: PlayerView }): Country | null {
  const { world, clock, c } = view, { rates, due } = queued(view), bread = due.breadSubsidy === undefined ? c.policy.subsidy : !c.policy.subsidy;
  const changed = bread !== c.policy.subsidy || [...FISCAL_LEVERS, 'propaganda' as const, 'planNet' as const].some((k) => due[k] !== undefined);
  return changed ? forecast({ year: clock.year, world }, c, rates, bread) : null;
}

/** Receita, gasto e saldo em uma linha, para quem mexe nas alavancas longe da tabela. */
function Balance({ view }: { view: PlayerView }) {
  const x = planned({ view }) ?? view.c, T = treasury(x), G = spending(x), { plan } = x.fiscal.spending;
  if (moneyless(x))
    return (
      <>
        <p aria-live="polite">{L.consumption} <strong>{pct(100 - G)}</strong> · {L.services} <strong>{pct(G - plan)}</strong> · {L.plan} <strong>{pct(plan)}</strong>{x !== view.c && ' (previsto)'}</p>
        {strain(x) > 0 && <p className="due">{L.strain(fmt(100 * strain(x), 1))}</p>}
      </>
    );
  return <p aria-live="polite">Receita <strong>{pct(T)}</strong> · gasto <strong>{pct(G)}</strong> · saldo <strong>{signed(T - G, 1)}%</strong> do PIB{x !== view.c && ' (previsto)'}</p>;
}

/** Sem dinheiro, no lugar do orçamento: como o trabalho do país se reparte. */
function Labour({ view }: { view: PlayerView }) {
  const { c } = view, next = planned({ view }), later = next && new Map(labourRows(next)), now = new Map(labourRows(c)), shown = next ?? c;
  return (
    <section className="card" aria-label="Orçamento">
      <table className="budget">
        <caption>{L.title}</caption>
        <thead>
          <tr>
            <th scope="col">Item</th>
            <th scope="col">Agora</th>
            {later && <th scope="col">Previsto</th>}
          </tr>
        </thead>
        <tbody>
          {[...new Set([...now.keys(), ...(later?.keys() ?? [])])].map((k) => {
            const a = pct(now.get(k) ?? 0), b = pct(later?.get(k) ?? 0);
            return (
              <tr key={k}>
                <th scope="row">{k}</th>
                <td>{a}</td>
                {later && <td className={a !== b ? 'changed' : ''}>{b}</td>}
              </tr>
            );
          })}
          <tr className="total">
            <th scope="row">{L.total}</th>
            <td>{pct(100)}</td>
            {later && <td>{pct(100)}</td>}
          </tr>
        </tbody>
      </table>
      <p className="muted">{L.about}</p>
      {strain(shown) > 0 && <p className="due">{L.strain(fmt(100 * strain(shown), 1))}</p>}
      {c.debtPct > 0 && <p className="muted">{L.owed(fmt(c.debtPct, 1))}</p>}
    </section>
  );
}

/** Sem dinheiro, no lugar da aba Moeda: o que ainda passa pela fronteira. */
function Abroad({ view, onOrder }: Props) {
  const { c } = view, f = c.sfc, ctx = { year: view.clock.year, world: view.world };
  const rows: [string, string][] = [
    ['Conta corrente', `${signed(f.ca, 1)}% do PIB`],
    [f.ext < 0 ? 'Crédito no exterior' : 'Dívida externa', `${pct(Math.abs(f.ext))} do PIB`],
    ...(c.debtPct > 0 ? [[L.debt + ', do Estado', `${pct(c.debtPct)} do PIB`] as [string, string]] : []),
    ...(c.mon.pfx > 0.05 ? [['Câmbio paralelo', `${fmt(100 * c.mon.pfx)}% acima do oficial`] as [string, string]] : []),
  ];
  return (
    <section className="card" aria-label={L.tab}>
      <h3>{L.tab}</h3>
      <p className="muted">{L.abroad}</p>
      <dl>
        {rows.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <Reserves view={view} />
      <Oil view={view} onOrder={onOrder} />
      <h3>{L.levers}</h3>
      <Levers ids={RULES.filter((k) => canOrder(ctx, c, k).ok)} view={view} onOrder={onOrder} />
    </section>
  );
}

function Reserves({ view }: { view: PlayerView }) {
  return (
    <>
      <Indicator k="reserves" view={view} />
      <p className="muted">
        Pressão cambial {fmt(100 * pressure(view.c))} de 100; acima de {SUDDEN_STOP}, o crédito externo pode parar. Déficit externo e falta de metal aumentam a pressão.
      </p>
    </>
  );
}

function Budget({ view }: { view: PlayerView }) {
  const { world, clock, c } = view, ctx = { year: clock.year, world }, next = planned({ view }), shown = next ?? c;
  const balance = treasury(shown) - spending(shown), service = treasury(shown) > 0 ? (100 * shown.fiscal.spending.debt) / treasury(shown) : 0;
  return (
    <section className="card" aria-label="Orçamento">
      <table className="budget">
        <caption>Orçamento (% do PIB por ano)</caption>
        <thead>
          <tr>
            <th scope="col">Item</th>
            <th scope="col">Agora</th>
            {next && <th scope="col">Previsto</th>}
          </tr>
        </thead>
        <tbody>
          {BUDGET.filter(([, f, kind]) => kind !== 'rare' || f(c) !== 0 || (next && f(next) !== 0)).map(([label, f, kind]) => (
            <tr key={label} className={kind === 'total' ? 'total' : ''}>
              <th scope="row">{label}</th>
              <td>{pct(f(c))}</td>
              {next && <td className={pct(f(next)) !== pct(f(c)) ? 'changed' : ''}>{pct(f(next))}</td>}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="muted">
        {balance < 0
          ? rationed(ctx, c)
            ? `Crédito racionado até ${rationEnd(c)}: metade do déficit vira dívida e a outra metade são soldos atrasados, que irritam o exército.`
            : `${c.sfc.cash > 0 ? `O déficit gasta primeiro o caixa, de ${pct(c.sfc.cash)} do PIB. Depois vira` : 'O déficit vira'} dívida nova, a ${pct(100 * shown.fiscal.rSov)} ao ano.`
          : c.debtPct > 0
            ? 'O superávit abate a dívida.'
            : `Sem dívida a abater, a sobra enche o caixa: ${pct(c.sfc.cash)} do PIB, até ${CASH_MAX}% no fechamento do trimestre. Acima disso, volta aos contribuintes.`}
      </p>
      <p className="muted">
        Os juros levam {fmt(service)}% da receita. {c.pol ? `A crise fiscal abre acima de 60%, ou de 45% com credibilidade abaixo de 0,40 (hoje ${n2(c.phiCred)}).` : 'Acima de 60%, a colônia dá calote. O tributo da metrópole é cobrado à parte e não passa por este Tesouro.'}
      </p>
      <Indicator k="debt" view={view} />
    </section>
  );
}

function MoneyTab({ view, onOrder }: Props) {
  const { c } = view, f = c.sfc, m = c.mon, creditGap = f.credit - f.trend, [boom, bust] = bankLimits(view.world.global), gov = saving(c), paper = live(c);
  const rows: [string, string][] = [
    ['Regime', CURRENCY[c.currency] + (f.lolr ? ' + última instância' : '') + (m.independent ? ' + banco autônomo' : '')],
    ...(ownRate(c) ? [['Juro básico', `${pct(c.policy.rates.policyRate)} ao ano`] as [string, string]] : []),
    ['Juro para empresas', `${pct(100 * interest(c))} ao ano`],
    [t.indices.banks, n2(c.econ.bFin)],
    ...(paper
      ? ([
          ['Credibilidade da moeda', `${n2(m.cred)} (1 = todos esperam a meta de ${fmt(100 * TARGET)}%)`],
          ['Câmbio real', `${n2(m.reer)} ${m.reer > 1.05 ? '(moeda cara: importa mais)' : m.reer < 0.95 ? '(moeda barata: exporta mais)' : '(equilíbrio)'}`],
          ...(m.pfx > 0.05 ? [['Câmbio paralelo', `${fmt(100 * m.pfx)}% acima do oficial`]] : []),
          ['Dívida em moeda estrangeira', `${fmt(100 * m.fx)}% do total`],
        ] as [string, string][])
      : []),
    ['Conta corrente', `${signed(f.ca, 1)}% do PIB`],
    [f.ext < 0 ? 'Crédito no exterior' : 'Dívida externa', `${pct(Math.abs(f.ext))} do PIB`],
    // Doc 1: o que um setor poupa, os outros tomam. O privado é o que sobra
    ['Saldos (somam zero)', `Estado ${signed(gov, 1)} · exterior ${signed(-f.ca, 1)} · privado ${signed(f.ca - gov, 1)}`],
  ];
  return (
    <section className="card" aria-label="Moeda e trabalho">
      <h3>Moeda e crédito</h3>
      <dl>
        {rows.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <Indicator k="inflation" view={view} />
      <p className="muted">
        {paper
          ? `O juro básico que nem freia nem empurra é a inflação esperada mais ${fmt(100 * NEUTRAL)} pontos. Acima de 5% por anos, os preços passam a se imitar.`
          : 'Com moeda metálica, os preços seguem a safra e o ciclo, e voltam sozinhos. Papel-moeda exige a Era 3 e um banco central.'}
      </p>
      <Indicator k="credit" view={view} />
      <p className="muted">
        {creditGap >= boom
          ? `Perigo: crédito ${fmt(creditGap, 1)} p.p. acima da tendência. Uma crise bancária é iminente.`
          : creditGap >= bust
            ? `Alerta: crédito ${fmt(creditGap, 1)} p.p. acima da tendência. Se o produto cair, os bancos quebram.`
            : `O crédito está perto da tendência. O alerta acende com ${bust} p.p. acima dela.`}
      </p>
      <Reserves view={view} />
      {c.pol && <>
        <h3>Decretos da moeda</h3>
        <Decrees ids={MONEY_DECREES} view={view} onOrder={onOrder} />
        <h3>Juro, capital e trabalho</h3>
        <Split ids={RULES} view={view} onOrder={onOrder} />
        {c.era >= 3 && <>
          <h3>Economia informal</h3>
          <p className="muted">{fmt(100 * m.informal)}% da economia não emite nota. Integridade, confiança, renda e fiscalização a encolhem; encargo na folha e salário mínimo alto a engordam. Agitação social: {n2(m.unrest)}.</p>
        </>}
      </>}
    </section>
  );
}
