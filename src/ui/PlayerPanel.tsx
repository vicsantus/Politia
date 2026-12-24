import type { CommandBody } from '../engine/commands.ts';
import type { GameEvent, LegacyId } from '../engine/types.ts';
import { LEGACY } from './text.ts';
import { ColonyPanel } from './ColonyPanel.tsx';
import { CountryCard } from './CountryCard.tsx';
import { Industry } from './Industry.tsx';
import { Indicator, type PlayerView } from './Indicator.tsx';
import { Politics } from './Politics.tsx';
import { Society } from './Society.tsx';
import { Treasury } from './Treasury.tsx';
import { WorldPanel } from './WorldPanel.tsx';

export type Tab = 'pais' | 'tesouro' | 'industria' | 'sociedade' | 'politica' | 'mundo';
const TABS: [Tab, string][] = [['pais', 'País'], ['tesouro', 'Tesouro'], ['industria', 'Indústria'], ['sociedade', 'Sociedade'], ['politica', 'Política'], ['mundo', 'Mundo']];

/** Em 1950 o mundo já tem fábricas e já aboliu a escravidão: estes dois não há como conquistar. */
const PAST: LegacyId[] = ['industry', 'abolition'];
/** Marcos do país: os conquistados, com o ano, e como chegar aos outros. */
function LegacyCard({ view }: { view: PlayerView }) {
  const { got } = view.data.legacy;
  return (
    <section className="card" aria-label="Legado">
      <h3>Legado</h3>
      <ul className="orders">
        {(Object.keys(LEGACY) as LegacyId[]).filter((id) => view.scenario !== '1950' || !PAST.includes(id)).map((id) => {
          const won = got.find((x) => x.id === id);
          return (
            <li key={id}>
              <div className="lever decree">
                <span>{LEGACY[id].label}</span>
                <strong>{won ? won.year : '—'}</strong>
              </div>
              {!won && <p className="muted">{LEGACY[id].how}</p>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** Painel do país do jogador, igual no computador e no celular. A aba vive no App para sobreviver à visita a outro país. */
export function PlayerPanel({ view, events, tab, onTab, onOrder, onSelect }: { view: PlayerView; events: GameEvent[]; tab: Tab; onTab: (t: Tab) => void; onOrder: (body: CommandBody) => void; onSelect: (country: number) => void }) {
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
            {(['gdp', 'wage', 'revenue', 'debt', 'pop'] as const).map((k) => (
              <Indicator key={k} k={k} view={view} />
            ))}
          </section>
          <CountryCard world={view.world} id={view.c.id} seed={view.seed} year={view.clock.year} compact />
          <LegacyCard view={view} />
        </>
      )}
      {tab === 'tesouro' && <Treasury view={view} onOrder={onOrder} />}
      {tab === 'industria' && <Industry view={view} onOrder={onOrder} />}
      {tab === 'sociedade' && <Society view={view} />}
      {tab === 'politica' && (own ? <Politics view={view} onOrder={onOrder} /> : <ColonyPanel view={view} onOrder={onOrder} />)}
      {tab === 'mundo' && <WorldPanel view={view} events={events} onOrder={onOrder} onSelect={onSelect} />}
    </>
  );
}
