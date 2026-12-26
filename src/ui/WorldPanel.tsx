import type { CommandBody } from '../engine/commands.ts';
import { WORLD_DECREES } from '../engine/content/levers.ts';
import { cinc } from '../engine/systems/diplomacy.ts';
import { topology, transitPenalty } from '../engine/systems/geo.ts';
import { gravity } from '../engine/systems/trade.ts';
import { warsOf } from '../engine/systems/war.ts';
import type { GameEvent } from '../engine/types.ts';
import { BlocPanel } from './BlocPanel.tsx';
import { EmpirePanel } from './EmpirePanel.tsx';
import { EventFeed } from './EventFeed.tsx';
import type { PlayerView } from './Indicator.tsx';
import { Decrees, Levers } from './Orders.tsx';
import { fmt, n2, PACT, signed, tickDate } from './text.ts';
import { WarsPanel } from './WarsPanel.tsx';

export type WorldTab = 'ties' | 'wars' | 'empire' | 'events';
interface Props { view: PlayerView; events: GameEvent[]; tab: WorldTab; onTab: (t: WorldTab) => void; onOrder: (body: CommandBody) => void; onSelect: (country: number) => void }

/** Aba Mundo: relações e comércio do país, guerras, a ordem mundial (blocos, FMI, império e hegemonia) ou acontecimentos. A dependência não tem relações próprias. */
export function WorldPanel(props: Props) {
  const { tab, onTab: setTab } = props, { world, c } = props.view, wars = warsOf(world, c.id).length, now = tab === 'ties' && !c.pol ? 'wars' : tab;
  return (
    <>
      <nav className="subtabs" aria-label="Mundo">
        {c.pol && <button aria-pressed={now === 'ties'} onClick={() => setTab('ties')}>Relações</button>}
        <button aria-pressed={now === 'wars'} onClick={() => setTab('wars')}>Guerras{wars > 0 && ` (${wars})`}</button>
        <button aria-pressed={now === 'empire'} onClick={() => setTab('empire')}>Ordem</button>
        <button aria-pressed={now === 'events'} onClick={() => setTab('events')}>Eventos</button>
      </nav>
      {now === 'ties' && <Relations {...props} />}
      {now === 'wars' && <WarsPanel view={props.view} onOrder={props.onOrder} onSelect={props.onSelect} />}
      {now === 'empire' && (
        <>
          <BlocPanel view={props.view} onOrder={props.onOrder} onSelect={props.onSelect} />
          <EmpirePanel view={props.view} onOrder={props.onOrder} onSelect={props.onSelect} />
        </>
      )}
      {now === 'events' && <EventFeed world={world} events={props.events} playerId={c.id} onSelect={props.onSelect} />}
    </>
  );
}

function Relations({ view, onOrder, onSelect }: Props) {
  const { seed, world, clock, c } = view, { dip } = world, id = c.id, name = (k: number) => world.countries[k].name;
  const power = cinc(world), rank = [...power.values()].filter((v) => v > power.get(id)!).length + 1;
  const g = gravity({ seed, tickIndex: clock.tickIndex, world }), me = g.idx[id];
  const topo = topology(seed, world), toll = transitPenalty(world, topo, id, true);
  const partners = g.ids.map((k, j) => ({ k, mine: g.dep[me][j], theirs: g.dep[j][me] })).filter((p) => p.k !== id).sort((a, b) => b.mine - a.mine).slice(0, 5);
  const rows: [string, string][] = [
    ['Poder mundial', `${fmt(100 * power.get(id)!, 1)}% · ${rank}º entre ${power.size} soberanos`],
    ['Saída para o mar', topo.coastal[id] ? 'litoral próprio' : toll >= 0.75 ? 'nenhuma' : 'pelos vizinhos'],
    ['Acesso ao comércio', `${fmt(100 * c.sfc.access)}% do possível sem atritos`],
    ['Concentração dos parceiros', `${n2(g.hhi[me])} (1 = um só parceiro)`],
    ['Remessas de emigrantes', `${signed(c.sfc.remit, 2)}% do PIB`],
  ];
  const ties: [other: number, label: string][] = [
    ...dip.pacts.filter((p) => p.a === id || p.b === id).map((p): [number, string] => [p.a === id ? p.b : p.a, `${PACT[p.kind]} desde ${tickDate(p.since)}`]),
    ...dip.rivals.filter((r) => r.includes(id)).map(([a, b]): [number, string] => [a === id ? b : a, 'rival']),
    ...dip.sanctions.filter((x) => x.from === id).map((x): [number, string] => [x.to, `sancionado por você desde ${tickDate(x.since)}`]),
    ...dip.sanctions.filter((x) => x.to === id).map((x): [number, string] => [x.from, `sanciona você desde ${tickDate(x.since)}`]),
  ];
  return (
    <section className="card" aria-label="Relações e comércio">
      <dl>
        {rows.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>

      <h3>Pactos, rivais e sanções</h3>
      {ties.length > 0 ? (
        <ul className="orders">
          {ties.map(([other, label]) => (
            <li key={`${other}-${label}`} className="lever decree">
              <span>{name(other)} <small className="muted">{label}</small></span>
              <button onClick={() => onSelect(other)}>Abrir</button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted">Nenhum. Toque num país do mapa ou da tabela abaixo para propor pactos, declarar rivalidade ou impor sanções.</p>
      )}

      <table className="budget partners">
        <caption>Maiores parceiros: comércio como parte do PIB</caption>
        <thead>
          <tr>
            <th scope="col">País</th>
            <th scope="col">Do seu</th>
            <th scope="col">Do dele</th>
          </tr>
        </thead>
        <tbody>
          {partners.map((p) => (
            <tr key={p.k}>
              <th scope="row"><button onClick={() => onSelect(p.k)}>{name(p.k)}</button></th>
              <td>{fmt(100 * p.mine, 1)}%</td>
              <td>{fmt(100 * p.theirs, 1)}%</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="muted">Quem depende mais do outro perde mais com sanção, tarifa ou crise bancária do parceiro. Acima de 10% do seu PIB, a quebra dele assusta os seus bancos.</p>

      <h3>Propaganda e portos</h3>
      <Levers ids={['propaganda']} view={view} onOrder={onOrder} />
      <Decrees ids={WORLD_DECREES} view={view} onOrder={onOrder} />
    </section>
  );
}
