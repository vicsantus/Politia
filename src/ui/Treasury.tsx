import type { CommandBody } from '../engine/commands.ts';
import { DECREE, EMPIRE_DECREES, FISCAL_LEVERS, POLITICAL_DECREES, WAR_DECREES, WORLD_DECREES } from '../engine/content/levers.ts';
import { interest, pressure } from '../engine/economy/sfc.ts';
import { SUDDEN_STOP } from '../engine/systems/crises.ts';
import { CASH_MAX, forecast, RATION_YEARS, rationed, saving, spending, stateSurplus, treasury, warTax } from '../engine/systems/state.ts';
import type { Country, DecreeId } from '../engine/types.ts';
import { COLONIAL_LEVERS } from '../engine/unlock.ts';
import { Indicator, type PlayerView } from './Indicator.tsx';
import { Decrees, Levers, queued } from './Orders.tsx';
import { CURRENCY, fmt, n2, signed } from './text.ts';

const pct = (v: number) => `${fmt(v, 1)}%`;
const DECREES = (Object.keys(DECREE) as DecreeId[]).filter((id) => ![...POLITICAL_DECREES, ...WORLD_DECREES, ...WAR_DECREES, ...EMPIRE_DECREES].includes(id));
/** Linhas do orçamento, em % do PIB por ano. `rare`: só aparece quando não é zero. */
const BUDGET: [string, (c: Country) => number, ('total' | 'rare')?][] = [
  ['Terra', (c) => c.fiscal.revenue.land],
  ['Alfândega', (c) => c.fiscal.revenue.customs],
  ['Excise', (c) => c.fiscal.revenue.excise],
  ['IR cedular', (c) => c.fiscal.revenue.income],
  ['Excedente das estatais', stateSurplus, 'rare'],
  ['Imposto de guerra', warTax, 'rare'],
  ['Tributo das colônias', (c) => c.fiscal.colonialRev, 'rare'],
  ['Receita', treasury, 'total'],
  ['Corte e administração', (c) => c.fiscal.spending.court],
  ['Exército', (c) => c.fiscal.spending.army],
  ['Cadastro', (c) => c.fiscal.spending.cadastre],
  ['Canais e ferrovias', (c) => c.fiscal.spending.canals],
  ['Escolas', (c) => c.fiscal.spending.schools],
  ['Subsídio do pão', (c) => c.fiscal.spending.subsidy],
  ['Propaganda externa', (c) => c.fiscal.spending.propaganda, 'rare'],
  ['Juros da dívida', (c) => c.fiscal.spending.debt],
  ['Guerra civil', (c) => c.fiscal.spending.war, 'rare'],
  ['Esforço de guerra', (c) => c.fiscal.spending.campaign, 'rare'],
  ['Indenizações (− é o que recebe)', (c) => c.fiscal.spending.reparations, 'rare'],
  ['Defesa e administração do império', (c) => c.fiscal.spending.empire, 'rare'],
  ['Investimento do plano', (c) => c.fiscal.spending.plan, 'rare'],
  ['Gasto', spending, 'total'],
  ['Saldo', (c) => treasury(c) - spending(c), 'total'],
];

export function Treasury({ view, onOrder }: { view: PlayerView; onOrder: (body: CommandBody) => void }) {
  const { world, clock, c } = view, ctx = { year: clock.year, world };
  const { rates, due } = queued(view);
  const bread = due.breadSubsidy === undefined ? c.policy.subsidy : !c.policy.subsidy;
  const changed = bread !== c.policy.subsidy || [...FISCAL_LEVERS, 'propaganda' as const].some((k) => due[k] !== undefined);
  const next = changed ? forecast(ctx, c, rates, bread) : null;
  const shown = next ?? c;
  const balance = treasury(shown) - spending(shown);
  const service = treasury(shown) > 0 ? (100 * shown.fiscal.spending.debt) / treasury(shown) : 0;

  const f = c.sfc, creditGap = f.credit - f.trend, gov = saving(c);
  const money: [string, string][] = [
    ['Regime', CURRENCY[c.currency] + (f.lolr ? ' + última instância' : '')],
    ['Juro para empresas', `${pct(100 * interest(c))} ao ano`],
    ['Conta corrente', `${signed(f.ca, 1)}% do PIB`],
    [f.ext < 0 ? 'Crédito no exterior' : 'Dívida externa', `${pct(Math.abs(f.ext))} do PIB`],
    // Doc 1: o que um setor poupa, os outros tomam. O privado é o que sobra
    ['Saldos (somam zero)', `Estado ${signed(gov, 1)} · exterior ${signed(-f.ca, 1)} · privado ${signed(f.ca - gov, 1)}`],
  ];

  return (
    <section className="card" aria-label="Tesouro">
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
            ? `Crédito racionado até ${c.fiscal.lastDefault + RATION_YEARS}: metade do déficit vira dívida e a outra metade são soldos atrasados, que irritam o exército.`
            : `${c.sfc.cash > 0 ? `O déficit gasta primeiro o caixa, de ${pct(c.sfc.cash)} do PIB. Depois vira` : 'O déficit vira'} dívida nova, a ${pct(100 * shown.fiscal.rSov)} ao ano.`
          : c.debtPct > 0
            ? 'O superávit abate a dívida.'
            : `Sem dívida a abater, a sobra enche o caixa: ${pct(c.sfc.cash)} do PIB, até ${CASH_MAX}% no fechamento do trimestre. Acima disso, volta aos contribuintes.`}
      </p>
      <p className="muted">
        Os juros levam {fmt(service)}% da receita. {c.pol ? `A crise fiscal da Coroa abre acima de 60%, ou de 45% com credibilidade abaixo de 0,40 (hoje ${n2(c.phiCred)}).` : 'Acima de 60%, a colônia dá calote. O tributo da metrópole é cobrado à parte e não passa por este Tesouro.'}
      </p>
      <Indicator k="debt" view={view} />

      <h3>Moeda e crédito</h3>
      <dl>
        {money.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <Indicator k="credit" view={view} />
      <p className="muted">
        {creditGap >= 10
          ? `Perigo: crédito ${fmt(creditGap, 1)} p.p. acima da tendência. Uma crise bancária é iminente.`
          : creditGap >= 2
            ? `Alerta: crédito ${fmt(creditGap, 1)} p.p. acima da tendência. Se o produto cair, os bancos quebram.`
            : 'O crédito está perto da tendência. O alerta acende com 2 p.p. acima dela.'}
      </p>
      <Indicator k="reserves" view={view} />
      <p className="muted">
        Pressão cambial {fmt(100 * pressure(c))} de 100; acima de {SUDDEN_STOP}, o crédito externo pode parar. Déficit externo e falta de metal aumentam a pressão.
      </p>

      <h3>Impostos e gastos</h3>
      <p className="muted">Mudanças valem no próximo trimestre, junto com a arrecadação.</p>
      <Levers ids={c.pol ? FISCAL_LEVERS : COLONIAL_LEVERS} view={view} onOrder={onOrder} />

      {c.pol && <>
      <h3>Decretos</h3>
      <p className="muted">Serviço civil, anticorrupção, servidão e autonomia ficam na aba Política, com a censura. Portos, propaganda, conscrição e abolição ficam na aba Mundo.</p>
      <Decrees ids={DECREES} view={view} onOrder={onOrder} />
      </>}
    </section>
  );
}
