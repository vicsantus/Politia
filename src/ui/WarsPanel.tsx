import { moneyless } from '../engine/economy/planned.ts';
import type { CommandBody } from '../engine/commands.ts';
import { DETERRENT } from '../engine/systems/blocs.ts';
import { inWar, mobCap } from '../engine/systems/state.ts';
import { acceptsPeace, cession, otherSide, reparation, scoreOf, sideOf, termsOf, truceOf, warsOf, type Side } from '../engine/systems/war.ts';
import { coloniesOf } from '../engine/unlock.ts';
import type { War, WarFinance } from '../engine/types.ts';
import type { PlayerView } from './Indicator.tsx';
import { Decrees } from './Orders.tsx';
import { FINANCE, DOCTRINE, fmt, PEACE, REVOLT_PEACE, signed, tickDate, WAR_KIND } from './text.ts';

interface Props { view: PlayerView; onOrder: (body: CommandBody) => void; onSelect: (country: number) => void }
/** Milhões de pessoas em texto: mil soldados é a unidade que se lê. */
const people = (millions: number) => (millions >= 1 ? `${fmt(millions, 1)} mi` : millions > 0 && millions < 0.001 ? 'menos de mil' : `${fmt(1000 * millions)} mil`);

/** Sub-aba Guerras: as forças do país, as guerras dele com a mesa de paz, e as dos outros. */
export function WarsPanel({ view, onOrder, onSelect }: Props) {
  const { world, clock, c, data } = view, { mil } = c, id = c.id, names = (ids: number[]) => ids.map((k) => world.countries[k].name).join(', ');
  const armed = mil.nukes > 0 || mil.nukeProg >= 0, mine = warsOf(world, id), others = world.war.active.filter((x) => !sideOf(x, id));
  const truces = world.countries.filter((o) => o.alive && truceOf(world, id, o.id)), debts = world.war.reparations.filter((x) => !x.aid && (x.from === id || x.to === id));
  const order = data.queue.find((q) => q.kind === 'war' && q.action === 'finance'), asked = order?.kind === 'war' && order.action === 'finance' ? order : undefined;
  const rows: [string, string][] = [
    ['Doutrina', DOCTRINE[mil.doctrine]],
    ...(mil.nukes > 0 ? [['Arsenal nuclear', `${fmt(mil.nukes)} ${mil.nukes === 1 ? 'ogiva' : 'ogivas'}. Com ${DETERRENT} ou mais dos dois lados, quase ninguém ataca`] as [string, string]] : []),
    ...(mil.nukeProg >= 0 ? [['Programa nuclear', `faltam ${mil.nukeProg} meses`] as [string, string]] : []),
    ['Em armas pela guerra', `${people(mil.mob * c.pop)} · ${fmt(100 * mil.mob, 1)}% do povo, até ${fmt(100 * mobCap(c), 1)}%`],
    ...(mil.warDmg >= 0.0005 ? ([['Produção destruída', `${fmt(100 * mil.warDmg, 1)}%`]] as [string, string][]) : []),
    ...(mil.defeatUntil >= 0 ? ([['Derrota recente', `ameaça o governante até ${tickDate(mil.defeatUntil)}`]] as [string, string][]) : []),
    ...debts.map((x): [string, string] => [x.from === id ? `Indenização a ${world.countries[x.to].name}` : `Indenização de ${world.countries[x.from].name}`, `até ${tickDate(x.until)}`]),
    ...truces.map((o): [string, string] => [`Trégua com ${o.name}`, `até ${tickDate(truceOf(world, id, o.id)!.until)}`]),
  ];
  return (
    <section className="card" aria-label="Guerras">
      <h3>Forças armadas</h3>
      <dl>
        {rows.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
        <div>
          <dt>Cansaço de guerra</dt>
          <dd><meter min={0} max={1} low={0.4} high={0.75} optimum={0} value={mil.ww} aria-label="Cansaço de guerra" /> {fmt(100 * mil.ww)}%</dd>
        </div>
      </dl>

      {mine.map((war) => (
        <MyWar key={war.id} war={war} side={sideOf(war, id)!} view={view} onOrder={onOrder} />
      ))}
      {!mine.length && <p className="muted">{c.pol ? 'O país está em paz. Para declarar guerra, toque num soberano do mapa.' : 'A colônia está em paz. A guerra que ela pode travar é a da independência.'}</p>}

      {inWar(c) && !moneyless(c) && (
        <>
          <h3>Como pagar a guerra</h3>
          <ul className="orders">
            {(Object.keys(FINANCE) as WarFinance[]).map((mode) => (
              <li key={mode}>
                <div className="lever decree">
                  <span>{FINANCE[mode].label}{mil.finance === mode && <small className="muted"> em vigor</small>}</span>
                  {(mil.finance !== mode || asked) && (
                    // Voltar ao que já vale é cancelar a troca que está na fila
                    <button onClick={() => onOrder(mil.finance === mode && asked ? asked : { kind: 'war', action: 'finance', mode })}>
                      {asked?.mode === mode ? 'Cancelar' : mil.finance === mode ? 'Manter' : 'Usar'}
                    </button>
                  )}
                </div>
                {asked?.mode === mode && <p className="due">Na fila: vale em {tickDate(asked.tickIndex)}.</p>}
                <p className="muted">{FINANCE[mode].effect}</p>
              </li>
            ))}
          </ul>
        </>
      )}

      {c.pol && (
        <>
          <h3>Conscrição{c.era >= 3 && ' e armas nucleares'}</h3>
          <Decrees ids={[mil.conscription ? 'endConscription' : 'conscription', ...(c.era < 3 ? [] : [armed ? 'dismantle' as const : 'nuclearProgram' as const])]} view={view} onOrder={onOrder} />
        </>
      )}

      <h3>Outras guerras</h3>
      {others.length > 0 ? (
        <ul className="feed">
          {others.map((x) => (
            <li key={x.id}>
              <button onClick={() => onSelect(x.defenders[0])}>{names(x.attackers)} contra {names(x.defenders)}</button>{' '}
              <span className="muted">
                {WAR_KIND[x.kind]} desde {tickDate(x.started)} · {Math.abs(x.score) < 5 ? 'equilibrada' : `${names([(x.score > 0 ? x.attackers : x.defenders)[0]])} vence por ${fmt(Math.abs(x.score))}`}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted">Nenhuma em {clock.year}.</p>
      )}
    </section>
  );
}

function MyWar({ war, side, view, onOrder }: { war: War; side: Side; view: PlayerView; onOrder: (body: CommandBody) => void }) {
  const { seed, world, clock, c, data } = view, s = { seed, tickIndex: clock.tickIndex, world }, foes = war[otherSide(side)], score = scoreOf(war, side), leader = war[side][0];
  const name = (id: number) => world.countries[id].name, dead = (ids: number[]) => people(ids.reduce((t, id) => t + (war.casualties[id] ?? 0), 0)), held = war.occupied.length;
  const allies = war[side].filter((id) => id !== c.id);
  return (
    <>
      <h3>Guerra contra {foes.map(name).join(', ')}</h3>
      <dl>
        <div>
          <dt>Placar</dt>
          <dd><meter min={-100} max={100} low={-30} high={30} optimum={100} value={score} aria-label="Placar da guerra" /> {signed(score)} de 100</dd>
        </div>
        <div>
          <dt>Desde</dt>
          <dd>{tickDate(war.started)} · {WAR_KIND[war.kind]}</dd>
        </div>
        {allies.length > 0 && (
          <div>
            <dt>Ao seu lado</dt>
            <dd>{allies.map(name).join(', ')}</dd>
          </div>
        )}
        <div>
          <dt>Mortos</dt>
          <dd>{dead(war[side])} do seu lado · {dead(foes)} do outro</dd>
        </div>
        {held > 0 && (
          <div>
            <dt>Ocupação</dt>
            <dd>{held} {held === 1 ? 'província' : 'províncias'} de {name(score > 0 ? foes[0] : leader)}</dd>
          </div>
        )}
      </dl>
      {leader !== c.id ? (
        <p className="muted">{name(leader)} lidera o seu lado e negocia a paz.</p>
      ) : (
        <ul className="orders">
          {termsOf(war, side).filter((d) => (d !== 'openPorts' || world.countries[foes[0]].econ.closedPorts) && (d !== 'takeColony' || coloniesOf(world, foes[0]).length > 0)).map((demand) => {
            const text = (war.kind === 'independence' && REVOLT_PEACE[demand]) || PEACE[demand];
            const will = acceptsPeace(s, war, side, demand), when = data.queue.find((q) => q.kind === 'war' && q.action === 'peace' && q.warId === war.id && q.demand === demand)?.tickIndex;
            const provs = will.ok && demand !== 'annex' ? cession(s, war, side, demand).length : 0, rep = will.ok ? reparation(world, war, side, demand) : { pct: 0, years: 0 };
            const terms = [provs && `${provs} ${provs === 1 ? 'província' : 'províncias'}`, rep.pct && `${fmt(rep.pct, 1)}% do PIB dele em ${rep.years} anos`].filter(Boolean).join(' e ');
            return (
              <li key={demand}>
                <div className="lever decree">
                  <span>{text.label}</span>
                  <button disabled={when === undefined && !will.ok} onClick={() => onOrder({ kind: 'war', action: 'peace', warId: war.id, demand })}>
                    {when !== undefined ? 'Cancelar' : 'Propor'}
                  </button>
                </div>
                {when !== undefined && <p className="due">Na fila: vale em {tickDate(when)}.</p>}
                <p className="muted">{text.effect}</p>
                <p className={will.ok ? 'due' : 'muted'}>{will.ok ? `${name(foes[0])} aceitaria hoje${terms && `: ${terms}`}.` : `${name(foes[0])} recusa: exige ${will.falta.join(' e ')}.`}</p>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
