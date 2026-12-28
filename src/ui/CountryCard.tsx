import { coalAccess } from '../engine/economy/organic.ts';
import { moneyless } from '../engine/economy/planned.ts';
import { censored, seen, seenPol, type SeenKey } from '../engine/observed.ts';
import { enemies } from '../engine/systems/geo.ts';
import { groupsOf } from '../engine/systems/groups.ts';
import { leaderTitle } from '../engine/systems/regime.ts';
import { ruling } from '../engine/systems/skills.ts';
import { lAdm, rationed, rationEnd, spending, treasury } from '../engine/systems/state.ts';
import type { GroupId, World } from '../engine/types.ts';
import { isDemocracy } from '../engine/unlock.ts';
import { t } from './lang/index.ts';
import { ARCH, band, COLONY, CURRENCY, DOCTRINE, ERA, fmt, GROUP, HEIR, IDEOLOGY, INDICATOR, PHASE } from './text.ts';

/** `compact`: no painel do jogador, sem o que as outras abas e os indicadores já mostram. */
export function CountryCard({ world, id, seed, year, compact }: { world: World; id: number; seed: number; year: number; compact?: boolean }) {
  const c = world.countries[id];
  const guess = (k: SeenKey) => {
    const g = seen(seed, year, c, k);
    return `${INDICATOR[k].value(g.value)} (${band(k, g)})`;
  };
  // Sob censura alta, Ψ e lealdades são os relatórios, com a faixa do valor real
  const report = (k: 'psi' | GroupId) => seenPol(seed, year, c, k), range = (k: 'psi' | GroupId) => (censored(c) ? ` (${band('psi', report(k))})` : '');
  const provinces = world.provinces.filter((p) => p.owner === id).length;
  const L = c.pol?.leader, foes = world.countries.filter((o) => enemies(world, id, o.id));
  const rows: [string, string][] = [
    ['Regime', c.regime],
    ...(L && !compact ? ([[leaderTitle(c, world), `${L.name}, ${Math.floor(L.age)} anos${isDemocracy(c) ? '' : `, ${HEIR[L.heir]}`}`]] as [string, string][]) : []),
    ...(c.pol && !compact ? ([['Ideologia no poder', IDEOLOGY[ruling(c)]], ['Também disputam', c.pol.ideo.active.filter((m) => m !== ruling(c)).map((m) => IDEOLOGY[m]).join(', ') || 'nenhuma']] as [string, string][]) : []),
    ...(compact ? [] : ([['População', guess('pop')], ['PIB per capita, PPC 2021', guess('gdp')], ['Indústria', `${fmt(100 * c.econ.theta, 1)}% · ${ERA[c.era]}`]] as [string, string][])),
    ['Províncias', String(provinces)],
    ...(foes.length ? ([['Em guerra com', foes.map((o) => o.name).join(', ')]] as [string, string][]) : []),
    ...(c.pol && !compact ? ([['Doutrina militar', DOCTRINE[c.mil.doctrine] + (c.mil.conscription ? ' + conscrição' : '')]] as [string, string][]) : []),
    moneyless(c) ? ['Moeda', t.labour.none[c.econ.way!.phase as 3 | 4]] : ['Moeda', CURRENCY[c.currency] + (c.centralBank ? ' + Banco Central' : '') + (c.sfc.lolr ? ' + última instância' : '')],
    ...(moneyless(c) && !compact ? ([[t.labour.state, `${fmt(treasury(c), 1)}%`], ...(c.debtPct ? [[t.labour.debt, `${fmt(c.debtPct)}% do produto`]] : [])] as [string, string][]) : []),
    ...(compact || moneyless(c) ? [] : ([['Receita do Tesouro', `${fmt(treasury(c), 1)}% do PIB`], ['Dívida pública', `${fmt(c.debtPct)}% do PIB`]] as [string, string][])),
    ...(c.pol && !compact ? ([[INDICATOR.iq.label, guess('iq')], ['Censura', `${fmt(c.policy.rates.censorship)}%`]] as [string, string][]) : []),
  ];
  if (!compact && rationed({ year, world }, c)) {
    // Metade do déficit não vira dívida: são soldos e fornecedores atrasados (state.ts), que pesam na FA
    const arrears = 0.5 * Math.max(0, spending(c) - treasury(c));
    rows.push(['Crédito', `racionado até ${rationEnd(c)}` + (arrears > 0 ? ` · atrasos de ${fmt(arrears, 1)}% do PIB` : '')]);
  }
  if (c.metropole >= 0) {
    rows.push(['Metrópole', world.countries[c.metropole].name], ['Situação', c.colonyType ? `Colônia: ${COLONY[c.colonyType].toLowerCase()}` : 'Protetorado']);
    if (c.col?.dominion) rows.push(['Estatuto', 'Domínio, com governo próprio']);
  }
  if (c.forcedLabor > 0) rows.push(['Trabalho forçado', `${fmt(c.forcedLabor * 100)}% da força de trabalho${c.freeing ? ', caindo 8% ao ano' : ''}`]);
  if (world.hegemony.id === id) rows.push(['Hegemonia', `potência hegemônica: ${PHASE[world.hegemony.phase].label.toLowerCase()}`]);
  const colonies = world.countries.filter((o) => o.metropole === id);
  if (colonies.length) rows.push(['Colônias', colonies.map((o) => o.name).join(', ')]);
  // Com a alfabetização que o governo conhece: a conta exata entregaria a real
  const legibility = lAdm({ ...c, demo: { ...c.demo, literacy: seen(seed, year, c, 'literacy').value } });
  const idx: [string, number, string?][] = [
    ...(c.col && !compact ? ([['Desejo de independência', c.col.indep], ['Representação no império', c.col.repImp]] as [string, number][]) : []),
    ['Capacidade estatal', c.cest],
    ['Cadastro', c.kcad],
    ['Carvão acessível', coalAccess(c)],
    ['Conhecimento útil', c.uknow],
    ['Força das guildas', c.gguild],
    ['Privilégio estamental', c.privest],
    ['Credibilidade soberana', c.phiCred],
    [t.indices.banks, c.econ.bFin],
    [t.indices.legibility, legibility],
    ...(c.pol && !compact ? ([['Stress político (Ψ)', report('psi').value, range('psi')]] as [string, number, string][]) : []),
  ];
  return (
    <section className="card" aria-label={c.name}>
      <h2>{c.name}</h2>
      <p className="muted">{ARCH[c.archetype]}</p>
      <dl>
        {rows.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
        {!compact && (
          <div>
            <dt>Salário / cesta básica</dt>
            <dd>{guess('wage')}</dd>
          </div>
        )}
        {idx.map(([k, v, note]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>
              <meter min={0} max={1} value={v} aria-label={k} /> {fmt(v, 2)}{note}
            </dd>
          </div>
        ))}
      </dl>
      {compact && <p className="muted">{t.indices.about}</p>}
      {c.pol && !compact && (
        <>
          <h3>Grupos de interesse (peso · lealdade)</h3>
          <dl>
            {groupsOf(c).map((g) => (
              <div key={g}>
                <dt>
                  {GROUP[g]}
                  {c.pol!.coalition.includes(g) && <span title="Coalizão no poder"> ★</span>}
                </dt>
                <dd>
                  {fmt(100 * c.pol!.groups[g].w)}% · <meter min={0} max={1} low={0.3} high={0.45} optimum={1} value={report(g).value} aria-label={`Lealdade: ${GROUP[g]}`} /> {fmt(report(g).value, 2)}{range(g)}
                </dd>
              </div>
            ))}
          </dl>
        </>
      )}
    </section>
  );
}
