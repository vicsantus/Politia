import { t } from './lang/index.ts';

export interface Ask { title: string; text: string; yes: string; onYes: () => void }

/** Pergunta antes de uma ação que troca ou apaga uma partida. O foco começa em "Voltar": um toque sem querer não faz nada. */
export function Confirm({ ask, onClose }: { ask: Ask; onClose: () => void }) {
  return (
    <div className="crisis-backdrop confirm" onKeyDown={(e) => e.key === 'Escape' && onClose()}>
      <section className="card crisis" role="alertdialog" aria-modal="true" aria-labelledby="ask-title" aria-describedby="ask-text">
        <h2 id="ask-title">{ask.title}</h2>
        <p id="ask-text">{ask.text}</p>
        <div className="crisis-options">
          <button autoFocus onClick={onClose}>{t.common.back}</button>
          <button className="primary" onClick={() => (onClose(), ask.onYes())}>{ask.yes}</button>
        </div>
      </section>
    </div>
  );
}
