import type { CommandBody } from '../engine/commands.ts';
import { POLITICAL_DECREES } from '../engine/content/levers.ts';
import { censored, seenPol } from '../engine/observed.ts';
import { groupsOf, target, terms } from '../engine/systems/groups.ts';
import type { GameEvent } from '../engine/types.ts';
import { CountryCard } from './CountryCard.tsx';
import { EventFeed } from './EventFeed.tsx';
import { Industry } from './Industry.tsx';
import { Causes, Indicator, type PlayerView } from './Indicator.tsx';
import { Decrees, Levers } from './Orders.tsx';
import { Society } from './Society.tsx';
import { band, fmt, GROUP, HEIR, n2, TERM, TITLE } from './text.ts';
import { Treasury } from './Treasury.tsx';

export type Tab = 'pais' | 'tesouro' | 'industria' | 'sociedade' | 'politica' | 'eventos';
const TABS: [Tab, string][] = [['pais', 'País'], ['tesouro', 'Tesouro'], ['industria', 'Indústria'], ['sociedade', 'Sociedade'], ['politica', 'Política'], ['eventos', 'Eventos']];

function Politics({ view, onOrder }: { view: PlayerView; onOrder: (body: CommandBody) => void }) {
  const { world, clock, c } = view, p = c.pol!, L = p.leader, ctx = { year: clock.year, world };
  const blind = censored(c); // nenhum número abaixo pode entregar Ψ ou lealdade exatos
  return (
    <section className="card" aria-label="Política">
      <p>
        {TITLE[c.regime] ?? 'Governante'} <strong>{L.name}</strong>, {Math.floor(L.age)} anos, {HEIR[L.heir]}.
      </p>
      <Indicator k="psi" view={view}>
        <p className="muted">
          {!blind && `Massas ${n2(p.psi.mass)}, elites ${n2(p.psi.elite)}, Estado ${n2(p.psi.state)}. `}Acima de 0,60 abre um motim. Acima de 0,72, com o exército desleal, pode vir a revolução.
        </p>
      </Indicator>
      <h3>Grupos de interesse (peso · lealdade)</h3>
      <p className="muted">Abaixo de 0,30 o grupo sabota o governo. ★ marca a coalizão no poder.</p>
      {blind && <p className="due">Com a censura acima de 50%, os relatórios chegam otimistas: menos stress e mais lealdade que na vida real. A faixa pequena mostra entre que valores o número real está.</p>}
      {groupsOf(c).map((g) => {
        const { w, loy } = p.groups[g], goal = target(ctx, c, g), guess = seenPol(view.seed, clock.year, c, g);
        return (
          <details className="why" key={g}>
            <summary className="ind group">
              <span className="ind-label">
                {GROUP[g]}
                {p.coalition.includes(g) && ' ★'}
              </span>
              <span>{fmt(100 * w)}%</span>
              <meter min={0} max={1} low={0.3} high={0.45} optimum={1} value={guess.value} aria-label={`Lealdade: ${GROUP[g]}`} />
              <span className="ind-value">
                <strong>{n2(guess.value)}</strong>
                {blind && <small title="O valor real está nesta faixa">{band('psi', guess)}</small>}
              </span>
            </summary>
            <p className="muted">
              {blind
                ? 'O que pesa na lealdade, do maior ao menor:'
                : `${Math.abs(goal - loy) < 0.015 ? 'Estável em' : goal > loy ? 'Subindo para' : 'Caindo para'} ${n2(goal)}${goal === 0.05 || goal === 0.95 ? ' (limite)' : ''}. O que forma essa meta:`}
            </p>
            <Causes digits={2} blind={blind} items={terms(ctx, c, g).filter(([k]) => !blind || k !== 'base').map(([k, v]) => [TERM[k], v])} />
          </details>
        );
      })}
      <h3>Imprensa</h3>
      <Levers ids={['censorship']} view={view} onOrder={onOrder} />
      <h3>Decretos políticos</h3>
      <Decrees ids={POLITICAL_DECREES} view={view} onOrder={onOrder} />
    </section>
  );
}

/** Painel do país do jogador, igual no computador e no celular. A aba vive no App para sobreviver à visita a outro país. */
export function PlayerPanel({ view, events, tab, onTab, onOrder }: { view: PlayerView; events: GameEvent[]; tab: Tab; onTab: (t: Tab) => void; onOrder: (body: CommandBody) => void }) {
  return (
    <>
      <nav className="tabs" aria-label="Painel do país">
        {TABS.map(([id, label]) => (
          <button key={id} aria-pressed={tab === id} onClick={() => onTab(id)}>
            {label}
          </button>
        ))}
      </nav>
      {tab === 'pais' && (
        <>
          <section className="card" aria-label="Indicadores">
            {(['gdp', 'wage', 'revenue', 'debt', 'pop'] as const).map((k) => (
              <Indicator key={k} k={k} view={view} />
            ))}
          </section>
          <CountryCard world={view.world} id={view.c.id} seed={view.seed} year={view.clock.year} compact />
        </>
      )}
      {tab === 'tesouro' && <Treasury view={view} onOrder={onOrder} />}
      {tab === 'industria' && <Industry view={view} />}
      {tab === 'sociedade' && <Society view={view} />}
      {tab === 'politica' && <Politics view={view} onOrder={onOrder} />}
      {tab === 'eventos' && <EventFeed world={view.world} events={events} playerId={view.c.id} />}
    </>
  );
}
