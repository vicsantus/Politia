import { censored, dataError, dataQuality, seen, seenPol } from '../engine/observed.ts';
import { affPol, informal, valGap } from '../engine/systems/society.ts';
import { medianVoter } from '../engine/systems/modern.ts';
import { inCivilWar, inTrap } from '../engine/systems/state.ts';
import { MINORITY } from '../engine/unlock.ts';
import { Indicator, type PlayerView } from './Indicator.tsx';
import { band, fmt, n2, signed, tickDate } from './text.ts';

const pct = (v: number) => `${fmt(100 * v)}%`;
const AGES = ['0–14', '15–24', '25–44', '45–64', '65+'];

/** Como o povo vive: cidades, escola, famílias, valores, confiança, regiões e o quanto o governo sabe disso. */
export function Society({ view }: { view: PlayerView }) {
  const { c, seed, clock } = view, S = c.soc;
  const shares = S.ages.map((p) => p / c.pop), top = Math.max(...shares);
  // A instrução por idade usa a mesma correção da média: senão a tabela entregaria o número exato
  const guess = c.demo.literacy > 0 ? seen(seed, clock.year, c, 'literacy').value / c.demo.literacy : 1;
  // Os três somam 100%: o desemprego é a estimativa, e o emprego formal, o resto
  const inf = informal(c), idle = Math.min(1 - inf, seen(seed, clock.year, c, 'unemp').value), divided = S.minority > 0;
  const blind = censored(c), ger = seenPol(seed, clock.year, c, 'GER');
  const abroad = Object.entries(view.world.dip.diaspora).filter(([k]) => k.startsWith(`${c.id}>`)).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, n]): [number, number] => [Number(k.split('>')[1]), n]);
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

      <table className="ages values">
        <caption>Valores por idade (0 a 100)</caption>
        <thead>
          <tr>
            <th scope="col">Idade</th>
            <th scope="col">Seculares</th>
            <th scope="col">Autoexpressão</th>
          </tr>
        </thead>
        <tbody>
          {AGES.map((age, k) => (
            <tr key={age}>
              <th scope="row">{age}</th>
              <td>{fmt(100 * S.sec[k])}</td>
              <td>{fmt(100 * S.evi[k])}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="muted">
        Segurança e escola afastam os jovens da tradição e os levam a querer voz; a censura freia a autoexpressão. Os adultos quase não mudam. Entre quem tem 15–24 e 65+, a distância em autoexpressão é de {fmt(100 * Math.abs(valGap(c)))} pontos.
      </p>

      <h3>Capital social e coesão</h3>
      {(['iq', 'trust', 'crime'] as const).map((k) => (
        <Indicator key={k} k={k} view={view} />
      ))}
      {inTrap(c) && <p className="due">Armadilha da corrupção: ninguém confia, então todos burlam, e a integridade quase não se recupera. O pacote anticorrupção, na aba Política, destrava por 10 anos.</p>}
      {inCivilWar(c) && <p className="due">Guerra civil até {tickDate(S.civilWarUntil)}: produto 4% menor, gasto de 1,5% do PIB ao ano e mais risco de golpe.</p>}
      <dl>
        <div>
          <dt>Clivagens cruzadas</dt>
          <dd><meter min={0} max={1} value={S.cc} aria-label="Clivagens cruzadas" /> {n2(S.cc)}</dd>
        </div>
        <div>
          <dt>Polarização afetiva</dt>
          <dd>{!c.pol ? 'sem política própria' : blind ? 'a censura esconde' : <><meter min={0} max={1} value={affPol(c)} aria-label="Polarização afetiva" /> {n2(affPol(c))}</>}</dd>
        </div>
      </dl>
      <p className="muted">Clivagens cruzadas são laços que atravessam povo, classe e região: abaixo de 0,45, um país dividido pode cair em guerra civil. A confiança cai rápido em recessão, calote e guerra, e volta devagar.</p>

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
              <dd>{!c.pol ? 'sem política própria' : <><meter min={0} max={1} low={0.3} high={0.45} optimum={1} value={ger.value} aria-label="Lealdade das regiões" /> {n2(ger.value)}{blind && ` (${band('psi', ger)})`}</>}</dd>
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

      {view.world.global.front >= 3.1 && c.pol && (
        <>
          <h3>Vida moderna</h3>
          <dl>
            <div>
              <dt>Aperto da moradia</dt>
              <dd><meter min={0} max={1} low={0.5} high={0.75} optimum={0} value={S.housing} aria-label="Aperto da moradia" /> {n2(S.housing)}</dd>
            </div>
            <div>
              <dt>Nativismo</dt>
              <dd><meter min={0} max={1} low={0.3} high={0.5} optimum={0} value={S.nativism} aria-label="Nativismo" /> {n2(S.nativism)}</dd>
            </div>
            <div>
              <dt>Idade média de quem vota</dt>
              <dd>{fmt(medianVoter(c))} anos</dd>
            </div>
            {S.net > 0 && (
              <div>
                <dt>Na internet</dt>
                <dd>{pct(S.net)} do povo</dd>
              </div>
            )}
          </dl>
          <p className="muted">
            Acima de 0,75, a moradia vira crise e os jovens têm menos filhos. Obra pública alivia. Imigração rápida e desemprego alimentam o nativismo, que dá força a nacionalistas e populistas.
            {S.lowTfr >= 5 && ` Há ${S.lowTfr} anos nascem menos de 1,65 filho por mulher: as famílias pequenas viraram costume, e a fecundidade fica presa embaixo.`}
          </p>
        </>
      )}

      <h3>Migração internacional</h3>
      <dl>
        <div>
          <dt>Saldo no último ano</dt>
          <dd>{signed(100 * S.migRate, 2)}% da população</dd>
        </div>
        <div>
          <dt>Fuga de cérebros</dt>
          <dd><meter min={0} max={1} value={S.brainDrain} aria-label="Fuga de cérebros" /> {n2(S.brainDrain)}</dd>
        </div>
        <div>
          <dt>Emigrantes lá fora</dt>
          <dd>{abroad.length ? abroad.map(([id, n]) => `${view.world.countries[id].name} (${fmt(n, 2)} mi)`).join(', ') : 'poucos'}</dd>
        </div>
      </dl>
      <p className="muted">Quem emigra manda dinheiro de volta. Acima de 0,20, a fuga de cérebros tira conhecimento útil do país.</p>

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
      <p className="muted">
        {blind
          ? `Com a censura em ${fmt(c.policy.rates.censorship)}%, o stress político e as lealdades também viram estimativas, sempre para o lado bom. Até 50% elas são exatas.`
          : `A censura está em ${fmt(c.policy.rates.censorship)}%. Acima de 50%, o stress político e as lealdades também viram estimativas.`}
      </p>
    </section>
  );
}
