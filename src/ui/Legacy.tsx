import { holdsSlaves, LEGACY_YEARS, recentCrises } from '../engine/systems/modern.ts';
import type { LegacyId } from '../engine/types.ts';
import type { PlayerView } from './Indicator.tsx';
import { t } from './lang/index.ts';
import { LEGACY } from './text.ts';

/** Em 1950 o mundo já tem fábricas e já aboliu a escravidão: estes dois não há como conquistar. */
const PAST: LegacyId[] = ['industry', 'abolition'];

/** Em que pé está um marco ainda não conquistado: `lost` quando outro país já o tomou. */
export function progress(id: LegacyId, { world, clock, c, data }: Pick<PlayerView, 'world' | 'clock' | 'c' | 'data'>): { text: string; lost?: true } {
  const L = data.legacy, h = world.hegemony, T = t.legacy;
  switch (id) {
    case 'industry': {
      const first = world.countries.find((o) => o !== c && o.alive && o.era >= 2);
      return first ? { text: T.lostIndustry(first.name), lost: true } : { text: '' };
    }
    case 'abolition':
      return { text: holdsSlaves(world, c) ? T.slaves : T.noSlaves };
    case 'hegemony':
      if (h.id !== c.id) return { text: h.id >= 0 ? T.leader(world.countries[h.id].name) : T.noLeader };
      return { text: h.phase <= 1 ? T.leading(Math.min(LEGACY_YEARS.hegemony, Math.floor((clock.tickIndex - h.since) / 12))) : T.fading };
    case 'democracy':
      return { text: L.demSince >= 0 ? T.democracy(L.demSince, clock.year - L.demSince) : T.noDemocracy };
    case 'communism':
      return { text: L.comSince >= 0 ? T.communism(L.comSince, clock.year - L.comSince) : T.noCommunism };
    case 'storm':
      return { text: L.storm >= 0 ? T.storm(L.storm, clock.year - L.storm) : T.noStorm(recentCrises(c, clock.tickIndex)) };
  }
}

/** Marcos da partida: os conquistados, com o ano, os que ainda dá para conquistar, com o progresso, e os que outro país já levou. */
export function LegacyCard({ view }: { view: PlayerView }) {
  const { got } = view.data.legacy;
  const rest = (Object.keys(LEGACY) as LegacyId[]).filter((id) => !got.some((x) => x.id === id) && (view.scenario !== '1950' || !PAST.includes(id))).map((id) => ({ id, ...progress(id, view) }));
  const open = rest.filter((m) => !m.lost), lost = rest.filter((m) => m.lost);
  return (
    <section className="card" aria-label={t.legacy.title}>
      <h2>{t.legacy.title}</h2>
      <p className="muted">{t.legacy.about}</p>
      <h3>{t.legacy.won}</h3>
      {got.length ? (
        <ul className="orders">
          {got.map(({ id, year }) => (
            <li key={id} className="lever decree">
              <span>{LEGACY[id].label}</span>
              <strong>{year}</strong>
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted">{t.legacy.none}</p>
      )}
      {([[t.legacy.open, open], [t.legacy.lost, lost]] as const).filter(([, list]) => list.length > 0).map(([title, list]) => (
        <div key={title}>
          <h3>{title}</h3>
          <ul className="orders">
            {list.map((m) => (
              <li key={m.id}>
                <span>{LEGACY[m.id].label}</span>
                <p className="muted">{LEGACY[m.id].how} {m.text}</p>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
