import type { CommandBody } from '../engine/commands.ts';
import type { GameEvent } from '../engine/types.ts';
import { CountryCard } from './CountryCard.tsx';
import { EventFeed } from './EventFeed.tsx';
import { Industry } from './Industry.tsx';
import { Indicator, type PlayerView } from './Indicator.tsx';
import { Politics } from './Politics.tsx';
import { Society } from './Society.tsx';
import { Treasury } from './Treasury.tsx';

export type Tab = 'pais' | 'tesouro' | 'industria' | 'sociedade' | 'politica' | 'eventos';
const TABS: [Tab, string][] = [['pais', 'País'], ['tesouro', 'Tesouro'], ['industria', 'Indústria'], ['sociedade', 'Sociedade'], ['politica', 'Política'], ['eventos', 'Eventos']];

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
