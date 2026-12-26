import { useState } from 'react';
import type { SaveMeta } from '../worker/protocol.ts';
import type { Ask } from './Confirm.tsx';
import { t } from './lang/index.ts';
import { fmt, fmtDate } from './text.ts';

/** Saves de cada partida. A lista chega do mais recente ao mais antigo, e as partidas saem na ordem do último save de cada uma. */
export const byGame = (saves: SaveMeta[]): SaveMeta[][] => [...new Set(saves.map((m) => m.game))].map((g) => saves.filter((m) => m.game === g));
export const gameDate = (m: Pick<SaveMeta, 'year' | 'month'>) => fmtDate(m.year, m.month);
const clock = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
export const savedAt = (m: SaveMeta) => clock.format(m.savedAt);

interface Props { saves: SaveMeta[]; onLoad: (m: SaveMeta) => void; onAsk: (a: Ask) => void; onDelete: (ids: string[]) => void }

/** Partidas salvas: tocar na linha carrega o último save dela, e + mostra todos. Só uma fica aberta por vez. */
export function Saves({ saves, onLoad, onAsk, onDelete }: Props) {
  const [open, setOpen] = useState('');
  if (!saves.length) return <p className="muted">{t.saves.none}</p>;
  return (
    <>
      <p className="muted">{t.saves.hint}</p>
      <ul className="saves">
        {byGame(saves).map((list) => {
          const [last] = list, shown = open === last.game;
          return (
            <li key={last.game}>
              <div className="save-row">
                <button className="save-main" onClick={() => onLoad(last)}>
                  <strong>{last.country}, {gameDate(last)}</strong>
                  <span className="muted">{t.saves.scenario[last.scenario]} · {t.saves.count(list.length)} · {t.saves.savedAt(savedAt(last))}</span>
                </button>
                <button aria-expanded={shown} aria-label={(shown ? t.saves.hide : t.saves.show)(last.country)} onClick={() => setOpen(shown ? '' : last.game)}>{shown ? '−' : '+'}</button>
              </div>
              {shown && (
                <>
                  <ul className="save-points">
                    {list.map((m) => (
                      <li key={m.id} className="save-row">
                        <button className="save-main" onClick={() => onLoad(m)}>
                          <strong>{gameDate(m)}{m.country !== last.country && `, ${m.country}`}</strong>
                          <span className="muted">{m.auto ? t.saves.auto : t.saves.manual} · {t.saves.savedAt(savedAt(m))}</span>
                        </button>
                        <button aria-label={t.saves.drop(m.country, gameDate(m))} onClick={() => onAsk({ title: t.ask.drop, text: t.ask.dropText(m.country, gameDate(m)), yes: t.ask.dropYes, onYes: () => onDelete([m.id]) })}>✕</button>
                      </li>
                    ))}
                  </ul>
                  <button className="wide" onClick={() => onAsk({ title: t.ask.dropGame(last.country), text: t.ask.dropGameText(list.length), yes: t.ask.dropYes, onYes: () => onDelete(list.map((m) => m.id)) })}>{t.saves.dropGame}</button>
                </>
              )}
            </li>
          );
        })}
      </ul>
      <p className="muted">{t.saves.total(saves.length, fmt(saves.reduce((sum, m) => sum + m.size, 0) / 1e6, 1))}</p>
    </>
  );
}
