import type { CommandBody } from '../engine/commands.ts';
import { DECREE, DECREE_SHOCK, LEVER, LEVERS } from '../engine/content/levers.ts';
import { forecast, RATION_YEARS, rationed, spending, treasury } from '../engine/systems/state.ts';
import { available, rateCap } from '../engine/unlock.ts';
import type { Country, DecreeId, GroupId, LeverId } from '../engine/types.ts';
import { Indicator, type PlayerView } from './Indicator.tsx';
import { DECREE_EFFECT, fmt, GROUP, LEVER_HINT, n2, signed, tickDate } from './text.ts';

const pct = (v: number) => `${fmt(v, 1)}%`;
/** Linhas do orçamento, em % do PIB por ano. */
const BUDGET: [string, (c: Country) => number, boolean?][] = [
  ['Terra', (c) => c.fiscal.revenue.land],
  ['Alfândega', (c) => c.fiscal.revenue.customs],
  ['Excise', (c) => c.fiscal.revenue.excise],
  ['Receita', treasury, true],
  ['Corte e administração', (c) => c.fiscal.spending.court],
  ['Exército', (c) => c.fiscal.spending.army],
  ['Cadastro', (c) => c.fiscal.spending.cadastre],
  ['Canais e ferrovias', (c) => c.fiscal.spending.canals],
  ['Escolas', (c) => c.fiscal.spending.schools],
  ['Subsídio do pão', (c) => c.fiscal.spending.subsidy],
  ['Juros da dívida', (c) => c.fiscal.spending.debt],
  ['Gasto', spending, true],
  ['Saldo', (c) => treasury(c) - spending(c), true],
];

export function Treasury({ view, onOrder }: { view: PlayerView; onOrder: (body: CommandBody) => void }) {
  const { world, clock, c, data } = view, ctx = { year: clock.year, world };
  // O que está na fila vale no próximo trimestre: a tela já mostra o valor pedido
  const rates = { ...c.policy.rates };
  const due: Partial<Record<LeverId | DecreeId, number>> = {};
  for (const q of data.queue) {
    if (q.kind === 'setLever') (rates[q.lever] = q.value), (due[q.lever] = q.tickIndex);
    if (q.kind === 'decree') due[q.id] = q.tickIndex;
  }
  const bread = due.breadSubsidy === undefined ? c.policy.subsidy : !c.policy.subsidy;
  const changed = bread !== c.policy.subsidy || LEVERS.some((k) => due[k] !== undefined);
  const next = changed ? forecast(ctx, c, rates, bread) : null;
  const shown = next ?? c;
  const balance = treasury(shown) - spending(shown);
  const service = treasury(shown) > 0 ? (100 * shown.fiscal.spending.debt) / treasury(shown) : 0;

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
          {BUDGET.map(([label, f, total]) => (
            <tr key={label} className={total ? 'total' : ''}>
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
            : `O déficit vira dívida nova, a ${pct(100 * shown.fiscal.rSov)} ao ano.`
          : c.debtPct > 0
            ? 'O superávit abate a dívida.'
            : 'Não há dívida a abater: a sobra não rende nada. Dá para baixar impostos ou gastar mais.'}
      </p>
      <p className="muted">
        Os juros levam {fmt(service)}% da receita. A crise fiscal da Coroa abre acima de 60%, ou de 45% com credibilidade abaixo de 0,40 (hoje {n2(c.phiCred)}).
      </p>
      <Indicator k="debt" view={view} />

      <h3>Impostos e gastos</h3>
      <p className="muted">Mudanças valem no próximo trimestre, junto com a arrecadação.</p>
      <ul className="orders">
        {LEVERS.map((k) => {
          const def = LEVER[k], cap = rateCap(c, k, def.max), { ok, falta } = available(ctx, c, k), v = rates[k];
          const digits = def.step < 1 ? 1 : 0;
          const set = (to: number) => onOrder({ kind: 'setLever', lever: k, value: +Math.min(cap, Math.max(0, to)).toFixed(2) });
          return (
            <li key={k}>
              <div className="lever">
                <span>{def.label}</span>
                <button aria-label={`Baixar: ${def.label}`} disabled={!ok || v <= 0} onClick={() => set(v - def.step)}>−</button>
                <strong aria-live="polite">{fmt(v, digits)}%</strong>
                <button aria-label={`Subir: ${def.label}`} disabled={!ok || v >= cap} onClick={() => set(v + def.step)}>+</button>
              </div>
              {due[k] !== undefined && <p className="due">Hoje {fmt(c.policy.rates[k], digits)}%. Vale em {tickDate(due[k]!)}.</p>}
              {ok ? <p className="muted">{LEVER_HINT[k]}</p> : <p className="muted">Travada: exige {falta.join(' e ')}.</p>}
              {ok && cap < def.max && v >= cap && <p className="muted">Acima de {cap}% exige cadastro &gt; 0,40 (hoje {n2(c.kcad)}).</p>}
            </li>
          );
        })}
      </ul>

      <h3>Decretos</h3>
      <ul className="orders">
        {(Object.keys(DECREE) as DecreeId[]).map((id) => {
          const { ok, falta } = available(ctx, c, id), pending = c.policy.pending.find((p) => p.id === id);
          const done =
            (id === 'consolidateDebt' && c.fiscal.consolidated) || (id === 'centralBank' && c.centralBank) ||
            (id === 'patents' && c.econ.patents) || (id === 'infantIndustry' && c.econ.infant) || (id === 'autonomy' && c.soc.autonomy) ||
            (id === 'promoteEnclosures' && c.econ.enclosing === 'promoted') || (id === 'banEnclosures' && c.econ.enclosing === 'banned');
          const isBread = id === 'breadSubsidy', queued = due[id] !== undefined;
          const shock = Object.entries(DECREE_SHOCK[id] ?? {}) as [GroupId, number][];
          return (
            <li key={id}>
              <div className="lever decree">
                <span>{isBread ? `Subsídio do pão: ${c.policy.subsidy ? 'ligado' : 'desligado'}` : DECREE[id].label}</span>
                {!done && !pending && (
                  <button disabled={!ok} onClick={() => onOrder({ kind: 'decree', id })}>
                    {queued ? 'Cancelar' : isBread ? (c.policy.subsidy ? 'Desligar' : 'Ligar') : 'Promulgar'}
                  </button>
                )}
              </div>
              {queued && <p className="due">Na fila: {DECREE[id].delay ? 'promulgado' : 'vale'} em {tickDate(due[id]!)}.</p>}
              {pending && <p className="due">Em andamento: vale em {tickDate(pending.due)}.</p>}
              <p className="muted">
                {DECREE_EFFECT[id]}
                {shock.length > 0 && ` Lealdade: ${shock.map(([g, v]) => `${GROUP[g]} ${signed(v, 2)}`).join(', ')}.`}
                {DECREE[id].delay > 0 && !done && ` Leva ${DECREE[id].delay} meses.`}
                {isBread && ` Custo ${c.policy.subsidy ? 'hoje' : 'se ligado agora'}: ${pct(c.policy.subsidy ? c.fiscal.spending.subsidy : forecast(ctx, c, {}, true).fiscal.spending.subsidy)} do PIB.`}
              </p>
              {done ? <p className="muted">Já em vigor.</p> : !ok && !pending && <p className="muted">Travado: exige {falta.join(' e ')}.</p>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
