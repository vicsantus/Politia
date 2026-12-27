import type { CommandBody } from '../engine/commands.ts';
import { gdp } from '../engine/economy/organic.ts';
import { blocOf, canBloc, cold, leaning } from '../engine/systems/blocs.ts';
import type { PlayerView } from './Indicator.tsx';
import { members } from '../engine/systems/comecon.ts';
import { t } from './lang/index.ts';
import { Decrees } from './Orders.tsx';
import { Action } from './Diplomacy.tsx';
import { fmt, n2, tickDate } from './text.ts';

interface Props { view: PlayerView; onOrder: (body: CommandBody) => void; onSelect: (country: number) => void }

/** Aba Mundo, sub-aba Ordem: os dois blocos, de que lado o jogador está, a ajuda externa e o FMI. Tudo isso nasce com a conferência. */
export function BlocPanel({ view, onOrder, onSelect }: Props) {
  const { world, clock, c, seed, data } = view, b = world.bloc, me = blocOf(world, c.id), s = { seed, tickIndex: clock.tickIndex, year: clock.year, world };
  if (world.global.conference < 0) return <p className="muted">Blocos, armas atômicas e FMI pertencem a um mundo que ainda não existe: começam depois de uma conferência mundial, na era do petróleo.</p>;
  const name = (k: number) => world.countries[k].name, size = (k: number) => Object.values(b.side).filter((x) => x === k).length;
  const lean = cold(world) && c.pol && !b.lead.includes(c.id) ? leaning(s, c) : null, aid = world.war.reparations.filter((x) => x.aid && (x.from === c.id || x.to === c.id));
  const order = data.queue.find((q) => q.kind === 'bloc' && q.action === 'align'), asked = order?.kind === 'bloc' ? order.target : undefined;
  const choices: [number, string, string][] = [
    [0, `Bloco de ${cold(world) ? name(b.lead[0]) : ''}`, 'O líder o protege, ajuda e exporta a ideologia dele. O outro bloco passa a vê-lo como inimigo.'],
    [1, `Bloco de ${cold(world) ? name(b.lead[1]) : ''}`, 'O líder o protege, ajuda e exporta a ideologia dele. O outro bloco passa a vê-lo como inimigo.'],
    [2, 'Não alinhado', 'Ninguém o protege nem o obriga, e os dois lados ainda disputam você com ajuda.'],
    [-1, 'Sem posição', 'Sair de onde está, sem dizer mais nada.'],
  ];
  return (
    <section className="card" aria-label="Blocos e FMI">
      <h3>Blocos</h3>
      {cold(world) ? (
        <>
          <ul className="orders">
            {b.lead.map((id, k) => (
              <li key={id}>
                <div className="lever decree">
                  <span>Bloco de {name(id)}{id === c.id && ' (você)'}</span>
                  <button onClick={() => onSelect(id)}>Abrir</button>
                </div>
                <p className="muted">{size(k)} {size(k) === 1 ? 'país segue' : 'países seguem'} o líder, que tem {world.countries[id].mil.nukes > 0 ? `${fmt(world.countries[id].mil.nukes)} ogivas` : 'zero ogivas'}.</p>
              </li>
            ))}
          </ul>
          <dl>
            <div>
              <dt>Tensão</dt>
              <dd><meter min={0} max={1} low={0.4} high={0.62} optimum={0} value={b.tension} aria-label="Tensão entre os blocos" /> {n2(b.tension)}. A partir de 0,62, uma crise pode levar os dois à beira da guerra</dd>
            </div>
            <div>
              <dt>Desde</dt>
              <dd>{b.since} · {size(2)} não alinhados</dd>
            </div>
            {lean && (
              <div>
                <dt>Para onde o país pende</dt>
                <dd>{name(b.lead[0])} {n2(lean[0])} · {name(b.lead[1])} {n2(lean[1])}</dd>
              </div>
            )}
          </dl>
          {c.pol && !b.lead.includes(c.id) && (
            <ul className="orders">
              {choices.filter(([k]) => k !== (me ?? -1)).map(([k, label, effect]) => (
                <Action key={k} label={label} button={k < 0 ? 'Sair' : 'Escolher'} effect={effect} lock={canBloc(s, c, 'align', k)} when={asked === k ? order!.tickIndex : undefined} onClick={() => onOrder({ kind: 'bloc', action: 'align', target: k })} />
              ))}
            </ul>
          )}
          {b.lead.includes(c.id) && <p className="muted">Você lidera um bloco. Cinco anos seguidos sem crescer, ou uma queda grande de poder, e ele se desfaz.</p>}
        </>
      ) : (
        <p className="muted">
          {b.ended >= 0 ? `A última Guerra Fria acabou em ${b.ended}. ` : ''}Não há dois blocos. Eles surgem quando as duas maiores potências da Era 4 em diante têm ideologias opostas.
        </p>
      )}
      {aid.length > 0 && (
        <>
          <h3>Ajuda externa</h3>
          <ul className="feed">
            {aid.map((x) => (
              <li key={`${x.from}-${x.to}`}>{x.from === c.id ? `Você ajuda ${name(x.to)}` : `${name(x.from)} ajuda você`}: {fmt((100 * x.annualUsd) / gdp(c), 2)}% do seu PIB por ano, até {tickDate(x.until)}.</li>
            ))}
          </ul>
        </>
      )}
      {c.pol && (
        <>
          <h3>FMI</h3>
          {c.mon.program >= 0 && <p className="due">Empréstimo com metas até {tickDate(c.mon.program)}. Enquanto dura, não há outro.</p>}
          <Decrees ids={c.mon.fund ? ['askFund', 'leaveFund'] : ['joinFund']} view={view} onOrder={onOrder} />
          {(c.econ.plan || world.comecon.lead >= 0) && (
            <>
              <h3>{t.comecon.title}</h3>
              <p className="muted">{t.comecon.about} {world.comecon.lead >= 0 && t.comecon.lead(world.comecon.lead === c.id ? t.comecon.you : name(world.comecon.lead), members(world).length)}</p>
              {c.econ.plan && <Decrees ids={c.econ.way?.comecon ? (world.comecon.lead === c.id ? ['leaveComecon'] : ['askComecon', 'leaveComecon']) : ['joinComecon']} view={view} onOrder={onOrder} />}
            </>
          )}
        </>
      )}
    </section>
  );
}
