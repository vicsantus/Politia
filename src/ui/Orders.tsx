import type { CommandBody } from '../engine/commands.ts';
import { DECREE, LEVER } from '../engine/content/levers.ts';
import { inForce } from '../engine/economy/eras.ts';
import { isAdapt } from '../engine/content/eras.ts';
import { censored, seenPol } from '../engine/observed.ts';
import { agencyOf, decreeDebt, decreeDelay, decreeShock, leverRange, VETO_DELAY, vetoCheck, type Read } from '../engine/systems/policy.ts';
import { forecast } from '../engine/systems/state.ts';
import { available, canOrder, rateCap } from '../engine/unlock.ts';
import type { Country, DecreeId, GroupId, LeverId, Policy } from '../engine/types.ts';
import type { PlayerView } from './Indicator.tsx';
import { DECREE_EFFECT, fmt, GROUP, LEVER_HINT, n2, signed, tickDate, VETO } from './text.ts';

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
        const def = LEVER[k], [lo, hi] = leverRange(c, k), cap = rateCap(c, k, def.max), { ok, falta } = canOrder(ctx, c, k), v = rates[k];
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
            {ok && k === 'land' && cap < def.max && v >= cap && <p className="muted">Acima de {cap}% exige cadastro &gt; 0,40 (hoje {n2(c.kcad)}) ou arrendamento fiscal.</p>}
            {ok && k === 'income' && cap < def.max && v >= cap && <p className="muted">Acima de {cap}% o imposto vira progressivo: exige Era 3, alfabetização &gt; 50% e menos da metade da economia na informalidade.</p>}
            {ok && k === 'schools' && cap < def.max && v >= cap && <p className="muted">Acima de {cap}% do PIB exige a Era 3.</p>}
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
  groomSuccessor: (c) => c.pol!.groomed,
  closePorts: (c) => c.econ.closedPorts,
  conscription: (c) => c.mil.conscription,
};

/** `quiet`: outra lista da mesma tela já avisou que os relatórios podem mentir. */
export function Decrees({ ids, view, onOrder, quiet }: { ids: DecreeId[]; view: PlayerView; onOrder: OnOrder; quiet?: boolean }) {
  const { world, clock, c } = view, ctx = { year: clock.year, world }, { due } = queued(view);
  const read: Read = (k) => seenPol(view.seed, clock.year, c, k).value; // o que o governo sabe: sob censura, o aviso pode errar
  return (
    <ul className="orders">
      {censored(c) && !quiet && <li className="muted">Os avisos de veto e recusa usam os relatórios do governo. Com esta censura, podem estar errados.</li>}
      {ids.map((id) => {
        const { ok, falta } = available(ctx, c, id), pending = c.policy.pending.find((p) => p.id === id), done = !!DONE[id]?.(c);
        const isBread = id === 'breadSubsidy', waiting = due[id] !== undefined, debt = decreeDebt(c, id), active = isAdapt(id) && inForce(c, id); // uma adaptação em vigor pode ser revogada
        const shock = Object.entries(decreeShock(c, id, read)) as [GroupId, number][];
        const order = view.data.queue.find((q) => q.kind === 'decree' && q.id === id), negotiating = order?.kind === 'decree' && !!order.negotiate;
        const open = ok && !done && !pending && !isBread, will = open ? agencyOf(c, id, read) : 'aligned', veto = open ? vetoCheck(c, id, read) : null;
        const vetoed = !!veto?.by.length, send = (negotiate: boolean) => onOrder({ kind: 'decree', id, ...(negotiate && { negotiate }) });
        return (
          <li key={id}>
            <div className="lever decree">
              <span>{isBread ? `Subsídio do pão: ${c.policy.subsidy ? 'ligado' : 'desligado'}` : DECREE[id].label}</span>
              {!done && !pending && (
                <button disabled={!ok} onClick={() => send(negotiating)}>
                  {waiting ? 'Cancelar' : isBread ? (c.policy.subsidy ? 'Desligar' : 'Ligar') : active ? 'Revogar' : 'Promulgar'}
                </button>
              )}
            </div>
            {waiting && <p className="due">Na fila{negotiating && ', com negociação'}: {DECREE[id].delay ? 'promulgado' : 'vale'} em {tickDate(due[id]!)}.</p>}
            {will === 'blocked' && <p className="due">Bloqueado: o governante não divide o poder sem pressão. Ajudam stress político ou dívida altos, pressão por constituição a partir de 0,50 ou outro governante.</p>}
            {will === 'friction' && <p className="due">Atrito: contra a vontade do governante, o prazo e as perdas de lealdade crescem 50%, a confiança cai 0,04 e a integridade, 0,03.</p>}
            {vetoed && will !== 'blocked' && (
              <div className="veto">
                <p className="due">
                  Veto: {veto!.by.map((g) => VETO[g]).join(', ')}. Negociar custa dívida {signed(veto!.debt, 1)} p.p. do PIB, integridade {signed(-veto!.iq, 2)} e {VETO_DELAY} meses a mais.
                </p>
                <button aria-pressed={negotiating} onClick={() => send(!negotiating)}>Negociar</button>
              </div>
            )}
            {active && <p className="due">Em vigor desde {c.econ.adapt[id]}.</p>}
            {pending && <p className="due">Em andamento: {active ? 'será revogada' : 'vale'} em {tickDate(pending.due)}.</p>}
            <p className="muted">
              {DECREE_EFFECT[id]}
              {shock.length > 0 && ` ${active ? 'Revogar muda a lealdade' : 'Lealdade'}: ${shock.map(([g, v]) => `${GROUP[g]} ${signed(v, 2)}`).join(', ')}.`}
              {debt > 0 && ` Dívida ${signed(debt)} p.p. do PIB quando valer.`}
              {DECREE[id].delay > 0 && !done && ` Leva ${Math.round(decreeDelay(c, id))} meses.`}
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
