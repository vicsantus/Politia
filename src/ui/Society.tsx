import { dataError, dataQuality, seen } from '../engine/observed.ts';
import { informal } from '../engine/systems/society.ts';
import { MINORITY } from '../engine/unlock.ts';
import { Indicator, type PlayerView } from './Indicator.tsx';
import { fmt, n2 } from './text.ts';

const pct = (v: number) => `${fmt(100 * v)}%`;
const AGES = ['0–14', '15–24', '25–44', '45–64', '65+'];

/** Como o povo vive: cidades, escola, famílias, regiões e o quanto o governo sabe disso. */
export function Society({ view }: { view: PlayerView }) {
  const { c, seed, clock } = view, S = c.soc;
  const shares = S.ages.map((p) => p / c.pop), top = Math.max(...shares);
  // A instrução por idade usa a mesma correção da média: senão a tabela entregaria o número exato
  const guess = seen(seed, clock.year, c, 'literacy').value / c.demo.literacy;
  // Os três somam 100%: o desemprego é a estimativa, e o emprego formal, o resto
  const inf = informal(c), idle = Math.min(1 - inf, seen(seed, clock.year, c, 'unemp').value), divided = S.minority > 0;
  return (
    <section className="card" aria-label="Sociedade">
      <p className="muted">Estimativas do governo: a faixa pequena mostra entre que valores o número real está. Com estatística ruim, parte do sobe e desce é erro.</p>
      {(['urban', 'unemp', 'gini', 'literacy', 'tfr', 'e0'] as const).map((k) => (
        <Indicator key={k} k={k} view={view} />
      ))}

      <table className="ages">
        <caption>População por idade</caption>
        <thead>
          <tr>
            <th scope="col">Idade</th>
            <th scope="col">Parte da população</th>
            <th scope="col">Sabe ler</th>
          </tr>
        </thead>
        <tbody>
          {AGES.map((age, k) => (
            <tr key={age}>
              <th scope="row">{age}</th>
              <td>
                <span className="bar" style={{ width: `${(62 * shares[k]) / top}%` }} /> {pct(shares[k])}
              </td>
              <td>{pct(Math.min(1, S.lit[k] * guess))}{k === 0 && ' *'}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="muted">
        * O que a escola de hoje ensina a quem faz 15 anos. Escolas mudam primeiro os jovens; a média dos adultos leva décadas.
      </p>

      <h3>Trabalho na cidade</h3>
      <dl>
        <div>
          <dt>Emprego formal</dt>
          <dd><meter min={0} max={1} value={1 - inf - idle} aria-label="Emprego formal" /> {pct(1 - inf - idle)}</dd>
        </div>
        <div>
          <dt>Setor informal</dt>
          <dd><meter min={0} max={1} value={inf} aria-label="Setor informal" /> {pct(inf)}</dd>
        </div>
        <div>
          <dt>Desemprego</dt>
          <dd><meter min={0} max={1} value={idle} aria-label="Desemprego" /> {pct(idle)}</dd>
        </div>
      </dl>
      <p className="muted">Cada emprego novo atrai mais de um migrante: a cidade que cresce com a indústria também ganha informais. Com 15% ou mais de desemprego e muitos jovens, há risco de revolta.</p>

      <h3>Povos e regiões</h3>
      {divided ? (
        <>
          <dl>
            <div>
              <dt>Minorias</dt>
              <dd>{pct(S.minority)} da população</dd>
            </div>
            <div>
              <dt>Polarização étnica</dt>
              <dd><meter min={0} max={1} value={S.rq} aria-label="Polarização étnica" /> {n2(S.rq)}</dd>
            </div>
            <div>
              <dt>Renda das minorias</dt>
              <dd>{S.ineq < 0.005 ? 'igual à do núcleo' : `${pct(S.ineq)} abaixo do núcleo`}</dd>
            </div>
            <div>
              <dt>Lealdade das regiões</dt>
              <dd><meter min={0} max={1} low={0.3} high={0.45} optimum={1} value={c.pol!.groups.GER.loy} aria-label="Lealdade das regiões" /> {n2(c.pol!.groups.GER.loy)}</dd>
            </div>
            <div>
              <dt>Autonomia</dt>
              <dd>{S.autonomy ? 'concedida' : 'não'}</dd>
            </div>
          </dl>
          <p className="muted">
            {S.minority >= MINORITY
              ? 'Abaixo de 0,30 de lealdade, as regiões sonegam o imposto da terra e podem se revoltar. A aba Política mostra o que pesa nela.'
              : 'Minorias com menos de 10% da população não se revoltam.'}
          </p>
        </>
      ) : (
        <p className="muted">Todas as províncias são do mesmo povo da capital.</p>
      )}

      <h3>Qualidade dos dados</h3>
      <dl>
        <div>
          <dt>Estatística</dt>
          <dd><meter min={0} max={1} value={dataQuality(c)} aria-label="Qualidade da estatística" /> {n2(dataQuality(c))}</dd>
        </div>
        <div>
          <dt>Margem de erro</dt>
          <dd>±{fmt(100 * dataError(c))}%</dd>
        </div>
      </dl>
      <p className="muted">Melhora com o cadastro, a capacidade do Estado e a alfabetização. O levantamento cadastral fica no Tesouro.</p>
    </section>
  );
}
