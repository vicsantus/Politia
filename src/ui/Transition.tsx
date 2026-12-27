import type { CommandBody } from '../engine/commands.ts';
import { WAY_LEVERS } from '../engine/content/levers.ts';
import { eroi, floors, freeTime, moneyless, saturation, type Floor } from '../engine/economy/planned.ts';
import { seen } from '../engine/observed.ts';
import { nextStep, readiness, STEP, type Condition, type ConditionKey } from '../engine/systems/ways.ts';
import type { Country, DecreeId } from '../engine/types.ts';
import { canOrder } from '../engine/unlock.ts';
import type { PlayerView } from './Indicator.tsx';
import { t } from './lang/index.ts';
import { Decrees, Levers } from './Orders.tsx';
import { fmt, n2, WAY } from './text.ts';

const T = t.way, pct = (v: number) => `${fmt(100 * v)}%`;
/** Como cada condição aparece. A Era e os conselhos não têm número. */
const VALUE: Record<ConditionKey, (v: number) => string> = { heights: pct, scissors: (v) => `${fmt(v, 1)}×`, techs: pct, dls: pct, eroi: (v) => fmt(v, 1), net: pct, nomen: pct, saturation: pct, era: (v) => fmt(v), councils: (v) => (v ? T.yes : T.no) };

/** O país como o governo o conhece: leitura, saúde e renda são estimativas do censo, e a tela não entrega o valor real. */
export function asSeen({ seed, clock, c }: Pick<PlayerView, 'seed' | 'clock' | 'c'>): Country {
  const see = (k: 'literacy' | 'e0' | 'gdp') => seen(seed, clock.year, c, k).value;
  return { ...c, gdpPerCap: see('gdp'), demo: { ...c.demo, literacy: see('literacy'), e0: see('e0') } };
}

/** Transição socialista: em que fase o país está, o que falta para a próxima, as saídas e as medidas que tomam o lugar do PIB. */
export function Transition({ view, onOrder }: { view: PlayerView; onOrder: (body: CommandBody) => void }) {
  const { world, clock, c } = view, ctx = { year: clock.year, world }, w = c.econ.way;
  if (!c.pol || (!w && c.era < 3)) return null;
  const look = asSeen(view), id = nextStep(c), next = id && STEP[id] ? readiness(ctx, look, id) : null;
  const decrees = (ids: DecreeId[], quiet = true) => <Decrees ids={ids} view={view} onOrder={onOrder} quiet={quiet} />;
  if (!w)
    return (
      <>
        <h3>{T.title}</h3>
        <p className="muted">{T.about}</p>
        {decrees(['nationalize'], false)}
      </>
    );
  const skip = (['labourVouchers', 'abolishMoney'] as const).filter((x) => x !== id && STEP[x]! > w.phase && !w.exit), levers = WAY_LEVERS.filter((k) => canOrder(ctx, c, k).ok);
  const meters: [string, number, string?][] = [
    ...(w.phase === 1 ? [[T.heights, w.heights] as [string, number]] : []),
    [T.techs, w.techs],
    ...(c.econ.plan ? ([[T.short, w.short, w.short > w.short0 + 0.03 ? T.shortUp : undefined]] as [string, number, string?][]) : []),
    ...(w.exit === 'self' ? [] : ([[T.net, w.net], [T.nomen, w.nomen]] as [string, number][])),
    ...(w.phase === 2 && !w.exit ? [[T.overhang, w.overhang, w.overhang > 0.3 ? T.overhangUp : undefined] as [string, number, string?]] : []),
    ...(w.exit === 'dual' ? [[T.market, w.market] as [string, number]] : []),
    ...(w.exit === 'self' ? [[T.vices, w.overhang] as [string, number]] : []),
  ];
  return (
    <>
      <h3>{T.title}</h3>
      <p><strong>{WAY[w.exit ?? w.phase].label}</strong>, {T.since(w.since)}. {WAY[w.exit ?? w.phase].effect}</p>
      <ul className="causes">
        {meters.map(([label, v, warn]) => (
          <li key={label}>
            <span>{label}{warn && <span className="muted"> · {warn}</span>}</span>
            <strong><meter min={0} max={1} value={v} aria-label={label} /> {pct(v)}</strong>
          </li>
        ))}
        {w.phase <= 2 && w.exit !== 'self' && <li><span>{T.scissors}</span><strong>{fmt(w.scissors, 1)}×</strong></li>}
      </ul>
      {levers.length > 0 && <Levers ids={levers} view={view} onOrder={onOrder} />}

      {w.phase >= 2 && w.exit !== 'self' && <Measures c={look} view={view} />}

      {id && (
        <>
          <h3>{T.next}</h3>
          {next && next.list.length > 0 && <Conditions list={next.list} c={look} />}
          {next && <p className={next.cut ? 'due' : 'muted'}>{next.cut ? T.leap(next.missing.length, pct(next.cut)) : T.ready}</p>}
          {decrees([id], false)}
          {skip.length > 0 && (
            <details className="why">
              <summary className="ind-label">{T.skip}</summary>
              {skip.map((x) => { const far = readiness(ctx, look, x)!; return <p key={x} className="due">{WAY[STEP[x]!].label}: {far.cut ? T.leap(far.missing.length, pct(far.cut)) : T.ready}</p>; })}
              {decrees([...skip])}
            </details>
          )}
        </>
      )}
      {!id && <p className="muted">{T.last}</p>}

      <h3>{T.others}</h3>
      {decrees([...(w.phase >= 3 ? (['recentralize'] as const) : []), w.councils ? 'endCouncils' : 'councils', ...(w.phase <= 2 ? (['dualTrack', 'selfManagement'] as const).filter((x) => w.exit !== (x === 'dualTrack' ? 'dual' : 'self')) : []), 'marketReform'], !!id)}
    </>
  );
}

function Conditions({ list, c }: { list: Condition[]; c: Country }) {
  const floor = (Object.entries(floors(c)) as [Floor, number][]).reduce((a, b) => (b[1] < a[1] ? b : a));
  return (
    <ul className="causes">
      {list.map((x) => (
        <li key={x.key}>
          <span>
            {T.condition[x.key]} {x.key === 'councils' ? '' : `${x.below ? '<' : '≥'} ${VALUE[x.key](x.goal)}`}
            {!x.ok && <span className="muted"> · {x.key === 'dls' ? T.floorHelp[floor[0]] : T.help[x.key]}</span>}
          </span>
          <strong>{VALUE[x.key](x.value)} {x.ok ? '✓' : T.missing}</strong>
        </li>
      ))}
    </ul>
  );
}

/** Pisos de vida decente, energia, oferta e tempo livre: o que se mede quando o PIB deixa de dizer o que importa. */
function Measures({ c, view: { world } }: { c: Country; view: PlayerView }) {
  const energy = eroi(world, c);
  return (
    <details className="why" open={moneyless(c)}>
      <summary className="ind-label">{T.measures}</summary>
      <p className="muted">{T.measuresAbout}</p>
      <ul className="causes">
        {(Object.entries(floors(c)) as [Floor, number][]).map(([k, v]) => (
          <li key={k}><span>{T.floor[k]}</span><strong>{pct(v)}</strong></li>
        ))}
        <li><span>{T.eroi}</span><strong>{fmt(energy, 1)}</strong></li>
        <li><span>{T.saturation}</span><strong>{n2(saturation(c))}</strong></li>
        {c.econ.way!.phase === 4 && <li><span>{T.freeTime}</span><strong>{T.hours(fmt(freeTime(world, c)))}</strong></li>}
      </ul>
    </details>
  );
}
