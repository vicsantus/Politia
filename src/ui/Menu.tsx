import type { SaveMeta, Speed } from '../worker/protocol.ts';
import type { Ask } from './Confirm.tsx';
import { t } from './lang/index.ts';
import { gameDate, savedAt, Saves } from './Saves.tsx';
import type { Settings } from './settings.ts';

export type Screen = 'main' | 'load' | 'options' | 'manual';
export const SPEEDS: Speed[] = [1, 2, 4, 8];

interface Props {
  screen: Screen;
  onScreen: (s: Screen) => void;
  /** Partida aberta por trás do menu, se houver uma. */
  playing: { country: string; date: string } | null;
  saves: SaveMeta[];
  settings: Settings;
  onSettings: (change: Partial<Settings>) => void;
  busy: boolean;
  closed: boolean;
  error: string;
  onAsk: (a: Ask) => void;
  onResume: () => void;
  onNew: () => void;
  onLoad: (id: string) => void;
  onDelete: (ids: string[]) => void;
  onExit: () => void;
}

/** Menu principal e as telas dele, por cima do jogo, que fica parado. */
export function Menu(p: Props) {
  const { screen, playing, saves, onAsk } = p, last = saves[0];
  const load = (m: SaveMeta) =>
    onAsk({ title: t.ask.load, text: t.ask.loadText(m.country, gameDate(m), savedAt(m)) + (playing ? t.ask.loadLeaves : ''), yes: t.ask.loadYes, onYes: () => p.onLoad(m.id) });
  return (
    <div className="menu">
      <section className="card" aria-label={t.common.menu} aria-busy={p.busy}>
        {p.error && <p className="error" role="alert">{p.error}</p>}
        {p.busy && <p role="status">{t.common.loading}</p>}
        {screen === 'main' ? (
          <>
            <h1>{t.menu.title}</h1>
            <p className="muted">{t.menu.about}</p>
            <nav className="menu-list" aria-label={t.common.menu}>
              {(playing || last) && (
                <button className="primary" disabled={p.busy} onClick={() => (playing ? p.onResume() : load(last))}>
                  {playing ? t.menu.resume(playing.country, playing.date) : t.menu.resume(last.country, gameDate(last))}
                </button>
              )}
              <button disabled={p.busy} onClick={() => (playing ? onAsk({ title: t.ask.newGame, text: t.ask.newGameText(playing.country, playing.date), yes: t.ask.newGameYes, onYes: p.onNew }) : p.onNew())}>{t.menu.newGame}</button>
              <button onClick={() => p.onScreen('load')}>{t.menu.load}</button>
              <button onClick={() => p.onScreen('options')}>{t.menu.options}</button>
              <button onClick={() => p.onScreen('manual')}>{t.menu.manual}</button>
              <button disabled={p.busy} onClick={() => (playing ? onAsk({ title: t.ask.exit, text: t.ask.exitText(playing.country, playing.date), yes: t.ask.exitYes, onYes: p.onExit }) : p.onExit())}>{t.menu.exit}</button>
            </nav>
            {p.closed && <p role="status">{t.menu.closed}</p>}
          </>
        ) : (
          <>
            <button onClick={() => p.onScreen('main')}>← {t.common.back}</button>
            <h1>{screen === 'load' ? t.saves.title : screen === 'options' ? t.options.title : t.manual.title}</h1>
            {screen === 'load' && <Saves saves={saves} onLoad={load} onAsk={onAsk} onDelete={p.onDelete} />}
            {screen === 'options' && <Options {...p} />}
            {screen === 'manual' && t.manual.sections.map(([title, lines]) => (
              <details className="why" key={title}>
                <summary className="ind-label">{title}</summary>
                {lines.map((line) => <p key={line}>{line}</p>)}
              </details>
            ))}
          </>
        )}
      </section>
    </div>
  );
}

function Options({ settings: s, onSettings, saves, onAsk, onDelete }: Props) {
  return (
    <>
      <h2>{t.options.mapText}</h2>
      <div className="choices" role="group" aria-label={t.options.mapText}>
        {(['small', 'medium', 'large'] as const).map((k) => (
          <button key={k} aria-pressed={s.mapText === k} onClick={() => onSettings({ mapText: k })}>{t.options.mapTextIs[k]}</button>
        ))}
      </div>
      <h2>{t.options.speed}</h2>
      <div className="choices" role="group" aria-label={t.options.speed}>
        {SPEEDS.map((k) => (
          <button key={k} aria-pressed={s.speed === k} onClick={() => onSettings({ speed: k })}>{k}×</button>
        ))}
      </div>
      <h2>{t.options.pause}</h2>
      <p className="muted">{t.options.pauseAbout}</p>
      <div className="choices">
        <button aria-pressed={s.pauseOnNews} aria-label={t.options.pause} onClick={() => onSettings({ pauseOnNews: !s.pauseOnNews })}>{s.pauseOnNews ? t.options.on : t.options.off}</button>
      </div>
      <h2>{t.saves.count(saves.length)}</h2>
      <button disabled={!saves.length} onClick={() => onAsk({ title: t.ask.dropAll, text: t.ask.dropAllText(saves.length), yes: t.ask.dropYes, onYes: () => onDelete(saves.map((m) => m.id)) })}>{t.options.dropAll}</button>
    </>
  );
}
