import type { CommandBody } from '../engine/commands.ts';
import { ADAPT, ADAPTS } from '../engine/content/eras.ts';
import { capability, ERA3 } from '../engine/economy/eras.ts';
import { bestToday, ERA1_THETA, ERA2, obstacles, takeoff, type Factor } from '../engine/economy/industry.ts';
import { coalAccess, agronomy } from '../engine/economy/organic.ts';
import { seen } from '../engine/observed.ts';
import type { Era } from '../engine/types.ts';
import { Indicator, type PlayerView } from './Indicator.tsx';
import { t as T } from './lang/index.ts';
import { Decrees } from './Orders.tsx';
import { Transition } from './Transition.tsx';
import { planKY } from '../engine/economy/plan.ts';
import { model, modelGain } from '../engine/systems/modern.ts';
import { ERA, FACTOR, fmt, MODEL, n2, signed } from './text.ts';

const pct = (v: number) => `${fmt(100 * v, 1)}%`;
const VALUE: Record<Factor, (v: number) => string> = { wage: (v) => `${fmt(v, 1)}×`, coal: n2, guilds: n2, prot: n2, rate: pct, know: n2, capital: (v) => `${fmt(100 * v)}% do PIB` };

/** A decolagem do país: em que era está, se as máquinas compensam e o que as segura. */
export function Industry({ view, onOrder }: { view: PlayerView; onOrder: (body: CommandBody) => void }) {
  const { world, clock, c } = view, ctx = { year: clock.year, world };
  const t = takeoff(ctx, c), pays = t.irr > t.hurdle;
  const known = (k: Factor, v: number) => VALUE[k](k === 'wage' ? seen(view.seed, clock.year, c, 'wage').value : v); // o salário é estimativa
  const kind = model(world.global, c), best = bestToday(ctx, c);
  const farm = agronomy({ ...c, demo: { ...c.demo, literacy: seen(view.seed, clock.year, c, 'literacy').value } });
  const notes: Partial<Record<Factor, string>> = { ...(c.era < 2 && { wage: farm > 0 ? T.takeoff.wageNow(fmt(100 * farm, 2)) : T.takeoff.wageOff }), rate: T.takeoff.banksNow(n2(c.econ.bFin)) };
  const theta3 = world.global.front > 4 ? ERA3.late : ERA3.theta, laws = ADAPTS.filter((id) => ADAPT[id].era <= c.era);
  const needs: [string, string, boolean][] =
    c.era > 2
      ? []
      : c.era === 2
        ? [
            ['Vapor e ferrovias instalados', pct(c.econ.inst), c.econ.inst >= 1],
            [`Indústria ≥ ${fmt(100 * theta3)}%`, pct(c.econ.theta), c.econ.theta >= theta3],
            ['Alfabetização ≥ 45%', pct(seen(view.seed, clock.year, c, 'literacy').value), c.demo.literacy >= ERA3.literacy],
          ]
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
      {c.era >= 2 && (
        <>
          <div className="lever decree">
            <span>Tecnologia da era instalada</span>
            <strong>{pct(c.econ.inst)}</strong>
            <meter min={0} max={1} value={c.econ.inst} />
          </div>
          <p className="muted">
            {c.econ.inst < 0.5
              ? 'Instalação: a obra custa e rende pouco. Na metade, a bolha estoura e o país escolhe como se adaptar.'
              : 'Desdobramento: a tecnologia se espalha e a produtividade sobe.'}{' '}
            O ritmo depende da capacidade de absorver, hoje {n2(capability(c))}: escola, Estado, integridade, bancos e abertura. Quem está atrás do líder corre mais.
          </p>
        </>
      )}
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
          <h3>Para a {ERA[(c.era + 1) as Era]}</h3>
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

      {kind && (
        <>
          <h3>Modelo econômico</h3>
          <p><strong>{MODEL[kind].label}</strong>. {MODEL[kind].effect}</p>
          <p className="muted">O nome sai das leis em vigor: mude alfândega, subsídio e gasto social no Tesouro, e o modelo muda junto. Hoje ele move a produtividade da fábrica em {signed(100 * modelGain(c), 2)}% ao ano.</p>
        </>
      )}
      {c.econ.plan && (
        <>
          <h3>O plano</h3>
          <dl>
            <div>
              <dt>Capital por produto</dt>
              <dd>{fmt(planKY(c), 1)}, contra {fmt(c.econ.plan.ky0, 1)} na entrada</dd>
            </div>
            <div>
              <dt>Braços ainda no campo</dt>
              <dd>{pct(c.econ.agrLabor * (1 - c.econ.theta))}</dd>
            </div>
            <div>
              <dt>Anos sem ganho de produtividade</dt>
              <dd>{c.econ.plan.low}</dd>
            </div>
          </dl>
          <p className="muted">O plano cresce trazendo gente do campo. Quando ela acaba, cada máquina nova rende menos. Com o capital por produto 2,2 vezes o de entrada e 4 anos sem ganho, vem a crise de estagnação.</p>
        </>
      )}

      <Transition view={view} onOrder={onOrder} />

      {c.pol && laws.length > 0 && (
        <>
          <h3>Leis das eras</h3>
          <p className="muted">Cada era tem três respostas à tecnologia nova. Todas ficam abertas: as leis de uma mesma era mudam no máximo uma vez a cada 5 anos, e promulgar a oposta revoga a que está em vigor.</p>
          <Decrees ids={laws} view={view} onOrder={onOrder} />
        </>
      )}

      <h3>O que segura a decolagem</h3>
      {!pays && !c.econ.plan && <p className="due">{best >= 0 ? T.takeoff.soon : T.takeoff.later(fmt(-100 * best, 1), world.countries.filter((o) => o.alive && o.era >= 2).length)}</p>}
      <p className="muted">Quanto o retorno subiria se cada fator chegasse ao nível de um pioneiro, do maior ao menor.</p>
      <ul className="orders">
        {obstacles(ctx, c).map(({ key, now, pioneer, gain }) => (
          <li key={key}>
            <div className="lever decree">
              <span>{FACTOR[key].label}</span>
              <strong>{gain < 0.0005 ? 'já no nível' : key === 'know' || key === 'capital' ? `ritmo ${signed(100 * gain)}%` : `${signed(100 * gain, 1)} p.p.`}</strong>
            </div>
            <p className="muted">
              Hoje {known(key, now)}, pioneiro {VALUE[key](pioneer)}. {FACTOR[key].hint} {notes[key]}
            </p>
          </li>
        ))}
        <li>
          <div className="lever decree">
            <span>Máquinas estrangeiras</span>
            <strong>{world.global.mach > 0 ? `já dão ${signed(8 * t.dTech, 1)} p.p.` : 'ainda caras'}</strong>
          </div>
          <p className="muted">Barateiam para todos quando 2 países chegam à Era 2, ou quando o mundo já inventou bastante. Comércio aberto e conhecimento trazem mais delas.</p>
        </li>
      </ul>
    </section>
  );
}
