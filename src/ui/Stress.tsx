import { moneyless } from '../engine/economy/planned.ts';
import { pressure } from '../engine/economy/sfc.ts';
import { censored, seenPol } from '../engine/observed.ts';
import { SUDDEN_STOP } from '../engine/systems/crises.ts';
import { inAnyWar, serviceShare, TALKS_AT } from '../engine/systems/state.ts';
import { sovereign } from '../engine/unlock.ts';
import type { PlayerView } from './Indicator.tsx';
import { t } from './lang/index.ts';
import { band, fmt, n2 } from './text.ts';

type Key = 'psi' | 'mass' | 'elite' | 'state' | 'banks' | 'currency' | 'debt' | 'unrest' | 'war';
interface Row { key: Key; v: number; shown: string; warn: number; danger: number; note?: string; parts?: Row[] }

/** Tensões do país, de 0 a 1, com os limites do motor: do motim e da revolução (crises.ts, regime.ts), da parada súbita, da renegociação e da crise fiscal. Os dos bancos e da agitação são design da tela. */
export function stressRows({ seed, clock, c }: Pick<PlayerView, 'seed' | 'clock' | 'c'>): Row[] {
  const p = c.pol, blind = censored(c), of100 = (v: number) => fmt(100 * v), rows: Row[] = [];
  if (p) {
    const guess = seenPol(seed, clock.year, c, 'psi');
    // Sob censura, as três partes entregariam o número que o governo não conhece
    const parts = blind ? undefined : (['mass', 'elite', 'state'] as const).map((key): Row => ({ key, v: p.psi[key], shown: n2(p.psi[key]), warn: 0.45, danger: 0.6 }));
    rows.push({ key: 'psi', v: guess.value, shown: n2(guess.value), warn: 0.45, danger: 0.6, parts, ...(blind && { note: band('psi', guess) }) });
  }
  const cash = !moneyless(c); // sem dinheiro não há banco para quebrar nem juro para apertar o Tesouro
  if (cash) rows.push({ key: 'banks', v: c.sfc.stress, shown: of100(c.sfc.stress), warn: 0.05, danger: 0.25 });
  if (sovereign(c)) rows.push({ key: 'currency', v: pressure(c), shown: of100(pressure(c)), warn: SUDDEN_STOP / 200, danger: SUDDEN_STOP / 100 });
  if (cash) rows.push({ key: 'debt', v: serviceShare(c), shown: `${of100(serviceShare(c))}%`, warn: TALKS_AT, danger: 0.45 });
  if (c.era >= 3) rows.push({ key: 'unrest', v: c.mon.unrest, shown: of100(c.mon.unrest), warn: 0.2, danger: 0.4 });
  if (inAnyWar(c) || c.mil.ww >= 0.005) rows.push({ key: 'war', v: c.mil.ww, shown: `${of100(c.mil.ww)}%`, warn: 0.4, danger: 0.75 });
  return rows;
}

function Line({ row }: { row: Row }) {
  const T = t.stress[row.key], level = row.v > row.danger ? 'danger' : row.v > row.warn ? 'warn' : 'calm';
  return (
    <details className="why">
      <summary className="ind stress">
        <span className="ind-label">{T.label}</span>
        <meter min={0} max={1} low={row.warn} high={row.danger} optimum={0} value={row.v} aria-label={T.label} />
        <span className="ind-value">
          <strong>{row.shown}</strong>
          <small>{row.note ?? t.stress[level]}</small>
        </span>
      </summary>
      <p className="muted">▲ {T.up}</p>
      <p className="muted">▼ {T.down}</p>
      {row.parts?.map((x) => <Line key={x.key} row={x} />)}
      {row.key === 'psi' && !row.parts && <p className="due">{t.stress.hidden}</p>}
    </details>
  );
}

/** Todos os níveis de tensão do país num lugar só. */
export function Stress({ view }: { view: PlayerView }) {
  return (
    <section className="card" aria-label={t.stress.title}>
      <h2>{t.stress.title}</h2>
      <p className="muted">{t.stress.about}</p>
      {stressRows(view).map((row) => <Line key={row.key} row={row} />)}
    </section>
  );
}
