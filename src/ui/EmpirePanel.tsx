import type { CommandBody } from '../engine/commands.ts';
import { EMPIRE_DECREES } from '../engine/content/levers.ts';
import { gdp } from '../engine/economy/organic.ts';
import { canColonial, TRIBUTE_MAX, TRIBUTE_STEP } from '../engine/systems/colonies.ts';
import { canRetrench, empireShare } from '../engine/systems/hegemony.ts';
import { inWar, netEmpire, tributeUsd } from '../engine/systems/state.ts';
import type { Country } from '../engine/types.ts';
import { coloniesOf, slavesOf } from '../engine/unlock.ts';
import type { PlayerView } from './Indicator.tsx';
import { Decrees } from './Orders.tsx';
import { COLONIAL, COLONY, fmt, n2, PHASE, signed, tickDate } from './text.ts';

interface Props { view: PlayerView; onOrder: (body: CommandBody) => void; onSelect: (country: number) => void }

/** Sub-aba Império: colônias, fronteiras a colonizar, abolição e a corrida pela hegemonia. */
export function EmpirePanel({ view, onOrder, onSelect }: Props) {
  const { world, clock, c, seed } = view, s = { seed, tickIndex: clock.tickIndex, year: clock.year, world }, mine = coloniesOf(world, c.id);
  const free = c.pol ? world.countries.filter((f) => canColonial(s, c, 'colonize', f).ok) : [];
  return (
    <section className="card" aria-label="Império">
      {c.pol && (
        <>
          <h3>Império</h3>
          {mine.length > 0 && (
            <dl>
              <div>
                <dt>Saldo no Tesouro</dt>
                <dd>{signed(netEmpire(c), 2)}% do PIB: tributo {fmt(c.fiscal.colonialRev, 2)}%, defesa e administração {fmt(c.fiscal.spending.empire, 2)}%</dd>
              </div>
              <div>
                <dt>Parte do PIB mundial</dt>
                <dd>{fmt(100 * empireShare(world, c), 1)}%, com as colônias. Acima de 35%, uma guerra de conquista junta os outros contra você</dd>
              </div>
            </dl>
          )}
          {mine.length > 0 ? (
            <ul className="orders">
              {mine.map((o) => <Dependency key={o.id} o={o} view={view} onOrder={onOrder} onSelect={onSelect} />)}
            </ul>
          ) : (
            <p className="muted">Nenhuma colônia. Uma fronteira sem Estado pode virar uma, e um reino sem indústria pode virar protetorado: toque nele no mapa.</p>
          )}
          {free.length > 0 && (
            <>
              <h3>Fronteiras ao alcance</h3>
              <ul className="orders">
                {free.map((f) => (
                  <li key={f.id} className="lever decree">
                    <span>{f.name}</span>
                    <button onClick={() => onSelect(f.id)}>Abrir</button>
                  </li>
                ))}
              </ul>
            </>
          )}
          <h3>Escravidão</h3>
          <dl>
            <div>
              <dt>Pressão abolicionista</dt>
              <dd><meter min={0} max={1} high={0.45} value={world.global.abolitionPressure} aria-label="Pressão abolicionista" /> {n2(world.global.abolitionPressure)}</dd>
            </div>
          </dl>
          {slavesOf(world, c).length > 0 ? (
            <>
              <p className="muted">A partir de 0,45, quem já aboliu dificulta o comércio de quem mantém a escravidão, e os intelectuais se irritam.</p>
              <Decrees ids={EMPIRE_DECREES} view={view} onOrder={onOrder} />
            </>
          ) : (
            <p className="muted">Não há trabalho forçado no seu país nem nas suas colônias.</p>
          )}
        </>
      )}
      <Hegemony view={view} onOrder={onOrder} onSelect={onSelect} />
    </section>
  );
}

/** Uma dependência: como está, o tributo e o que a metrópole pode dar a ela. */
function Dependency({ o, view, onOrder, onSelect }: { o: Country } & Props) {
  const { world, clock, c, seed, data } = view, k = o.col!, s = { seed, tickIndex: clock.tickIndex, year: clock.year, world };
  const queued = (action: string) => data.queue.find((q) => q.kind === 'colonial' && q.target === o.id && q.action === action);
  const order = queued('setTax'), tax = order?.kind === 'colonial' ? order.value! : k.taxRate, war = inWar(o);
  const set = (value: number) => onOrder({ kind: 'colonial', action: 'setTax', target: o.id, value });
  return (
    <li>
      <div className="lever decree">
        <span>{o.name} <small className="muted">{o.colonyType ? COLONY[o.colonyType] : 'Protetorado'}{k.dominion && ', Domínio'}{war && ', em revolta'}</small></span>
        <button onClick={() => onSelect(o.id)}>Abrir</button>
      </div>
      <p className="muted">
        Desejo de independência <meter min={0} max={1} high={0.7} value={k.indep} aria-label={`Desejo de independência: ${o.name}`} /> {n2(k.indep)} · representação {n2(k.repImp)}
        {o.forcedLabor > 0 && ` · trabalho forçado ${fmt(100 * o.forcedLabor)}%`}
      </p>
      <div className="lever">
        <span>Tributo <small className="muted">rende {fmt((100 * tributeUsd(o)) / gdp(c), 2)}% do seu PIB</small></span>
        <button aria-label={`Baixar o tributo: ${o.name}`} disabled={war || tax <= 0} onClick={() => set(tax - TRIBUTE_STEP)}>−</button>
        <strong aria-live="polite">{fmt(tax, 2)}%</strong>
        <button aria-label={`Subir o tributo: ${o.name}`} disabled={war || tax >= TRIBUTE_MAX} onClick={() => set(tax + TRIBUTE_STEP)}>+</button>
      </div>
      {order && <p className="due">Hoje {fmt(k.taxRate, 2)}% do PIB dela. Vale em {tickDate(order.tickIndex)}.</p>}
      {(['dominion', 'release'] as const).filter((a) => a !== 'dominion' || !k.dominion).map((action) => {
        const lock = canColonial(s, c, action, o), when = queued(action)?.tickIndex;
        return (
          <div key={action}>
            <div className="lever decree">
              <span className="muted">{COLONIAL[action].effect}</span>
              <button disabled={when === undefined && !lock.ok} onClick={() => onOrder({ kind: 'colonial', action, target: o.id })}>{when !== undefined ? 'Cancelar' : COLONIAL[action].button}</button>
            </div>
            {when !== undefined && <p className="due">Na fila: vale em {tickDate(when)}.</p>}
          </div>
        );
      })}
    </li>
  );
}

const LEADS = ['Produção', 'Comércio', 'Finanças'];
/** Quem lidera o mundo, em que fase do ciclo está e quem vem atrás. */
function Hegemony({ view, onOrder, onSelect }: Props) {
  const { world, c, data } = view, h = world.hegemony, now = world.countries[h.id], mine = h.id === c.id;
  const score = ([a, b, d]: [number, number, number]) => 0.4 * a + 0.3 * b + 0.3 * d;
  const race = Object.entries(h.triad).map(([id, t]) => ({ o: world.countries[Number(id)], t })).sort((a, b) => score(b.t) - score(a.t)).slice(0, 3);
  const lock = canRetrench(world, c), waiting = data.queue.find((q) => q.kind === 'hegemony' && q.action === 'retrench');
  return (
    <>
      <h3>Hegemonia mundial</h3>
      <dl>
        <div>
          <dt>Hegêmona</dt>
          <dd>{now ? `${mine ? 'você' : now.name}, desde ${tickDate(h.since)}` : 'nenhum: o mundo tem vários polos'}</dd>
        </div>
        {now && (
          <>
            <div>
              <dt>Fase</dt>
              <dd>{PHASE[h.phase].label}</dd>
            </div>
            <div>
              <dt>Sobre-extensão</dt>
              <dd><meter min={0} max={1} low={0.45} high={0.6} optimum={0} value={h.overstretch} aria-label="Sobre-extensão" /> {n2(h.overstretch)}</dd>
            </div>
            <div>
              <dt>Desgaste por coerção</dt>
              <dd><meter min={0} max={1} low={0.3} high={0.6} optimum={0} value={h.weaponized} aria-label="Desgaste por coerção" /> {n2(h.weaponized)}</dd>
            </div>
            {h.unequal.length > 0 && (
              <div>
                <dt>Tratados desiguais</dt>
                <dd>{h.unequal.map((id) => world.countries[id].name).join(', ')}</dd>
              </div>
            )}
          </>
        )}
      </dl>
      {now && <p className="muted">{PHASE[h.phase].effect}</p>}
      {race.length > 0 ? (
        <table className="budget partners">
          <caption>As três lideranças, de 0 a 100. O hegêmona precisa de 45, 35 e 35</caption>
          <thead>
            <tr>
              <th scope="col">País</th>
              {LEADS.map((l) => <th key={l} scope="col">{l}</th>)}
            </tr>
          </thead>
          <tbody>
            {race.map(({ o, t }) => (
              <tr key={o.id}>
                <th scope="row"><button onClick={() => onSelect(o.id)}>{o.name}</button></th>
                {t.map((v, k) => <td key={LEADS[k]}>{fmt(100 * v)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="muted">Ninguém ainda lidera a produção, o comércio ou as finanças do mundo.</p>
      )}
      {mine && (
        <ul className="orders">
          <li>
            <div className="lever decree">
              <span>Retração gerida</span>
              <button disabled={!waiting && !lock.ok} onClick={() => onOrder({ kind: 'hegemony', action: 'retrench', target: c.id })}>{waiting ? 'Cancelar' : 'Ordenar'}</button>
            </div>
            {waiting && <p className="due">Na fila: vale em {tickDate(waiting.tickIndex)}.</p>}
            <p className="muted">Exército −1 p.p., fim dos tratados desiguais, sobre-extensão um terço menor e credibilidade +0,04. Irrita as Forças Armadas.</p>
            {!lock.ok && <p className="muted">Travada: exige {lock.falta.join(' e ')}.</p>}
          </li>
        </ul>
      )}
    </>
  );
}
