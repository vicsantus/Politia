import { coalAccess, ERA1_THETA, ERA2, obstacles, takeoff, type Factor } from '../engine/economy/industry.ts';
import { seen } from '../engine/observed.ts';
import { Indicator, type PlayerView } from './Indicator.tsx';
import { ERA, FACTOR, fmt, n2, signed } from './text.ts';

const pct = (v: number) => `${fmt(100 * v, 1)}%`;
const VALUE: Record<Factor, (v: number) => string> = { wage: (v) => `${fmt(v, 1)}×`, coal: n2, guilds: n2, prot: n2, rate: pct, know: n2, capital: (v) => `${fmt(100 * v)}% do PIB` };

/** A decolagem do país: em que era está, se as máquinas compensam e o que as segura. */
export function Industry({ view }: { view: PlayerView }) {
  const { world, clock, c } = view, ctx = { year: clock.year, world };
  const t = takeoff(ctx, c), pays = t.irr > t.hurdle;
  const known = (k: Factor, v: number) => VALUE[k](k === 'wage' ? seen(view.seed, clock.year, c, 'wage').value : v); // o salário é estimativa
  const needs: [string, string, boolean][] =
    c.era === 2
      ? []
      : c.era === 1
        ? [
            ['Indústria ≥ 22%', pct(c.econ.theta), c.econ.theta >= ERA2.theta],
            ['Carvão acessível ≥ 0,50', n2(coalAccess(c)), coalAccess(c) >= ERA2.coal],
            ['Conhecimento útil ≥ 0,55', n2(c.uknow), c.uknow >= ERA2.know],
          ]
        : [['Indústria ≥ 5%', pct(c.econ.theta), c.econ.theta >= ERA1_THETA]];
  return (
    <section className="card" aria-label="Indústria">
      <h2>{ERA[c.era]}</h2>
      <Indicator k="theta" view={view} />
      <dl>
        <div>
          <dt>Retorno das máquinas</dt>
          <dd>{pct(t.irr)} ao ano</dd>
        </div>
        <div>
          <dt>Retorno exigido</dt>
          <dd>{pct(t.hurdle)} ao ano</dd>
        </div>
        <div>
          <dt>Ritmo</dt>
          <dd>{pays ? `${signed(100 * t.dTheta, 2)} p.p. ao ano` : 'parado'}</dd>
        </div>
      </dl>
      <p className="muted">
        {pays
          ? 'As máquinas compensam: as fábricas tiram gente do campo e dos ofícios.'
          : `As máquinas ainda dão prejuízo: faltam ${fmt(100 * (t.hurdle - t.irr), 1)} p.p. de retorno.`}
        {c.econ.enclosing === 'banned' && ' Com os cercamentos proibidos, o ritmo cai 40%.'}
        {c.econ.serfdom && ' A servidão prende gente no campo: o ritmo cai 25%. Aboli-la fica na aba Política.'}
        {pays && t.funding < 1 && ` Falta capital: o ritmo está em ${fmt(100 * t.funding)}% do possível.`}
      </p>

      {needs.length > 0 && (
        <>
          <h3>Para a {ERA[(c.era + 1) as 1 | 2]}</h3>
          <ul className="causes">
            {needs.map(([label, v, ok]) => (
              <li key={label}>
                <span>{label}</span>
                <strong>{v} {ok ? '✓' : '· falta'}</strong>
              </li>
            ))}
          </ul>
        </>
      )}

      <h3>O que segura a decolagem</h3>
      <p className="muted">Quanto o retorno subiria se cada fator chegasse ao nível de um pioneiro, do maior ao menor.</p>
      <ul className="orders">
        {obstacles(ctx, c).map(({ key, now, pioneer, gain }) => (
          <li key={key}>
            <div className="lever decree">
              <span>{FACTOR[key].label}</span>
              <strong>{gain < 0.0005 ? 'já no nível' : key === 'know' || key === 'capital' ? `ritmo ${signed(100 * gain)}%` : `${signed(100 * gain, 1)} p.p.`}</strong>
            </div>
            <p className="muted">
              Hoje {known(key, now)}, pioneiro {VALUE[key](pioneer)}. {FACTOR[key].hint}
            </p>
          </li>
        ))}
        <li>
          <div className="lever decree">
            <span>Máquinas estrangeiras</span>
            <strong>{world.global.mach > 0 ? `já dão ${signed(8 * t.dTech, 1)} p.p.` : 'ainda caras'}</strong>
          </div>
          <p className="muted">Barateiam para todos quando 2 países chegam à Era 2. Comércio aberto e conhecimento trazem mais delas.</p>
        </li>
      </ul>
    </section>
  );
}
