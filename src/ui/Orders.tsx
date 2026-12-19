import type { CommandBody } from '../engine/commands.ts';
import { DECREE, DECREE_DEBT, DECREE_SHOCK, LEVER } from '../engine/content/levers.ts';
import { leverRange } from '../engine/systems/policy.ts';
import { forecast } from '../engine/systems/state.ts';
import { available, rateCap } from '../engine/unlock.ts';
import type { Country, DecreeId, GroupId, LeverId, Policy } from '../engine/types.ts';
import type { PlayerView } from './Indicator.tsx';
import { DECREE_EFFECT, fmt, GROUP, LEVER_HINT, n2, signed, tickDate } from './text.ts';

type OnOrder = (body: CommandBody) => void;

/** Ordens na fila: alíquotas pedidas (a tela já mostra o valor do próximo trimestre) e o tick em que cada uma vale. */
export function queued({ c, data }: PlayerView): { rates: Policy['rates']; due: Partial<Record<LeverId | DecreeId, number>> } {
  const rates = { ...c.policy.rates }, due: Partial<Record<LeverId | DecreeId, number>> = {};
  for (const q of data.queue) {
    if (q.kind === 'setLever') (rates[q.lever] = q.value), (due[q.lever] = q.tickIndex);
    if (q.kind === 'decree') due[q.id] = q.tickIndex;
  }
  return { rates, due };
}

export function Levers({ ids, view, onOrder }: { ids: LeverId[]; view: PlayerView; onOrder: OnOrder }) {
  const { world, clock, c } = view, ctx = { year: clock.year, world }, { rates, due } = queued(view);
  return (
    <ul className="orders">
      {ids.map((k) => {
        const def = LEVER[k], [lo, hi] = leverRange(c, k), cap = rateCap(c, k, def.max), { ok, falta } = available(ctx, c, k), v = rates[k];
        const digits = def.step < 1 ? 1 : 0;
        const set = (to: number) => onOrder({ kind: 'setLever', lever: k, value: +Math.min(hi, Math.max(lo, to)).toFixed(2) });
        return (
          <li key={k}>
            <div className="lever">
              <span>{def.label}</span>
              <button aria-label={`Baixar: ${def.label}`} disabled={!ok || v <= lo} onClick={() => set(v - def.step)}>−</button>
              <strong aria-live="polite">{fmt(v, digits)}%</strong>
              <button aria-label={`Subir: ${def.label}`} disabled={!ok || v >= hi} onClick={() => set(v + def.step)}>+</button>
            </div>
            {due[k] !== undefined && <p className="due">Hoje {fmt(c.policy.rates[k], digits)}%. Vale em {tickDate(due[k]!)}.</p>}
            {ok ? <p className="muted">{LEVER_HINT[k]}</p> : <p className="muted">Travada: exige {falta.join(' e ')}.</p>}
            {ok && cap < def.max && v >= cap && <p className="muted">Acima de {cap}% exige cadastro &gt; 0,40 (hoje {n2(c.kcad)}).</p>}
          </li>
        );
      })}
    </ul>
  );
}

/** Decretos que valem de uma vez: depois de em vigor, não há o que promulgar. */
const DONE: Partial<Record<DecreeId, (c: Country) => boolean>> = {
  consolidateDebt: (c) => c.fiscal.consolidated,
  centralBank: (c) => c.centralBank,
  patents: (c) => c.econ.patents,
  infantIndustry: (c) => c.econ.infant,
  autonomy: (c) => c.soc.autonomy,
  lolr: (c) => c.sfc.lolr,
  adoptGold: (c) => c.currency === 'GOLD',
  promoteEnclosures: (c) => c.econ.enclosing === 'promoted',
  banEnclosures: (c) => c.econ.enclosing === 'banned',
  civilService: (c) => c.fiscal.civilService,
  bigBangReform: (c) => c.fiscal.bigBangUntil >= 0,
};

export function Decrees({ ids, view, onOrder }: { ids: DecreeId[]; view: PlayerView; onOrder: OnOrder }) {
  const { world, clock, c } = view, ctx = { year: clock.year, world }, { due } = queued(view);
  return (
    <ul className="orders">
      {ids.map((id) => {
        const { ok, falta } = available(ctx, c, id), pending = c.policy.pending.find((p) => p.id === id), done = !!DONE[id]?.(c);
        const isBread = id === 'breadSubsidy', waiting = due[id] !== undefined, debt = DECREE_DEBT[id];
        const shock = Object.entries(DECREE_SHOCK[id] ?? {}) as [GroupId, number][];
        return (
          <li key={id}>
            <div className="lever decree">
              <span>{isBread ? `Subsídio do pão: ${c.policy.subsidy ? 'ligado' : 'desligado'}` : DECREE[id].label}</span>
              {!done && !pending && (
                <button disabled={!ok} onClick={() => onOrder({ kind: 'decree', id })}>
                  {waiting ? 'Cancelar' : isBread ? (c.policy.subsidy ? 'Desligar' : 'Ligar') : 'Promulgar'}
                </button>
              )}
            </div>
            {waiting && <p className="due">Na fila: {DECREE[id].delay ? 'promulgado' : 'vale'} em {tickDate(due[id]!)}.</p>}
            {pending && <p className="due">Em andamento: vale em {tickDate(pending.due)}.</p>}
            <p className="muted">
              {DECREE_EFFECT[id]}
              {shock.length > 0 && ` Lealdade: ${shock.map(([g, v]) => `${GROUP[g]} ${signed(v, 2)}`).join(', ')}.`}
              {debt && ` Dívida ${signed(debt)} p.p. do PIB quando valer.`}
              {DECREE[id].delay > 0 && !done && ` Leva ${DECREE[id].delay} meses.`}
              {isBread && ` Custo ${c.policy.subsidy ? 'hoje' : 'se ligado agora'}: ${fmt(c.policy.subsidy ? c.fiscal.spending.subsidy : forecast(ctx, c, {}, true).fiscal.spending.subsidy, 1)}% do PIB.`}
            </p>
            {done ? (
              <p className="muted">{id === 'bigBangReform' ? `Em vigor até ${tickDate(c.fiscal.bigBangUntil)}.` : 'Já em vigor.'}</p>
            ) : (
              !ok && !pending && <p className="muted">Travado: exige {falta.join(' e ')}.</p>
            )}
          </li>
        );
      })}
    </ul>
  );
}
