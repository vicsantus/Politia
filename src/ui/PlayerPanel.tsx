import { moneyless } from '../engine/economy/planned.ts';
import type { CommandBody } from '../engine/commands.ts';
import type { GameEvent } from '../engine/types.ts';
import { ColonyPanel } from './ColonyPanel.tsx';
import { CountryCard } from './CountryCard.tsx';
import { Industry } from './Industry.tsx';
import { Indicator, type PlayerView } from './Indicator.tsx';
import { LegacyCard } from './Legacy.tsx';
import { Politics } from './Politics.tsx';
import { Society } from './Society.tsx';
import { Stress } from './Stress.tsx';
import { Treasury } from './Treasury.tsx';
import { WorldPanel, type WorldTab } from './WorldPanel.tsx';

export type Tab = 'pais' | 'tesouro' | 'industria' | 'sociedade' | 'politica' | 'mundo';
const TABS: [Tab, string][] = [['pais', 'País'], ['tesouro', 'Tesouro'], ['industria', 'Indústria'], ['sociedade', 'Sociedade'], ['politica', 'Política'], ['mundo', 'Mundo']];

/** Painel do país do jogador, igual no computador e no celular. A aba, e a de dentro de Mundo, vivem no App para sobreviver à visita a outro país. */
export function PlayerPanel({ view, events, tab, onTab, worldTab, onWorldTab, onOrder, onSelect }: { view: PlayerView; events: GameEvent[]; tab: Tab; onTab: (t: Tab) => void; worldTab: WorldTab; onWorldTab: (t: WorldTab) => void; onOrder: (body: CommandBody) => void; onSelect: (country: number) => void }) {
  const own = !!view.c.pol; // uma dependência não tem governo: no lugar da Política, o caminho até a independência
  return (
    <>
      <nav className="tabs" aria-label="Painel do país">
        {TABS.map(([id, label]) => (
          <button key={id} aria-pressed={tab === id} onClick={() => onTab(id)}>
            {id === 'politica' && !own ? 'Independência' : label}
          </button>
        ))}
      </nav>
      {tab === 'pais' && (
        <>
          <section className="card" aria-label="Indicadores">
            {(['gdp', 'wage', 'revenue', 'debt', 'pop'] as const).filter((k) => !moneyless(view.c) || (k !== 'revenue' && (k !== 'debt' || view.c.debtPct > 0))).map((k) => (
              <Indicator key={k} k={k} view={view} />
            ))}
          </section>
          <Stress view={view} />
          <CountryCard world={view.world} id={view.c.id} seed={view.seed} year={view.clock.year} compact />
          <LegacyCard view={view} />
        </>
      )}
      {tab === 'tesouro' && <Treasury view={view} onOrder={onOrder} />}
      {tab === 'industria' && <Industry view={view} onOrder={onOrder} />}
      {tab === 'sociedade' && <Society view={view} />}
      {tab === 'politica' && (own ? <Politics view={view} onOrder={onOrder} /> : <ColonyPanel view={view} onOrder={onOrder} />)}
      {tab === 'mundo' && <WorldPanel view={view} events={events} tab={worldTab} onTab={onWorldTab} onOrder={onOrder} onSelect={onSelect} />}
    </>
  );
}
