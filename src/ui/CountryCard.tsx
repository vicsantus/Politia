import { coalAccess } from '../engine/economy/industry.ts';
import { seen, type SeenKey } from '../engine/observed.ts';
import { groupsOf } from '../engine/systems/groups.ts';
import { RATION_YEARS, rationed, spending, treasury } from '../engine/systems/state.ts';
import type { World } from '../engine/types.ts';
import { ARCH, band, COLONY, CURRENCY, ERA, fmt, GROUP, HEIR, INDICATOR, TITLE } from './text.ts';

/** `compact`: no painel do jogador, sem o que as outras abas e os indicadores já mostram. */
export function CountryCard({ world, id, seed, year, compact }: { world: World; id: number; seed: number; year: number; compact?: boolean }) {
  const c = world.countries[id];
  const guess = (k: SeenKey) => {
    const g = seen(seed, year, c, k);
    return `${INDICATOR[k].value(g.value)} (${band(k, g)})`;
  };
  const provinces = world.provinces.filter((p) => p.owner === id).length;
  const L = c.pol?.leader;
  const rows: [string, string][] = [
    ['Regime', c.regime],
    ...(L && !compact ? ([[TITLE[c.regime] ?? 'Governante', `${L.name}, ${Math.floor(L.age)} anos, ${HEIR[L.heir]}`]] as [string, string][]) : []),
    ...(compact ? [] : ([['População', guess('pop')], ['PIB per capita, PPC 2021', guess('gdp')], ['Indústria', `${fmt(100 * c.econ.theta, 1)}% · ${ERA[c.era]}`]] as [string, string][])),
    ['Províncias', String(provinces)],
    ['Moeda', CURRENCY[c.currency] + (c.centralBank ? ' + Banco Central' : '') + (c.sfc.lolr ? ' + última instância' : '')],
    ...(compact ? [] : ([['Receita do Tesouro', `${fmt(treasury(c), 1)}% do PIB`], ['Dívida pública', `${fmt(c.debtPct)}% do PIB`]] as [string, string][])),
  ];
  if (!compact && rationed({ year, world }, c)) {
    // Metade do déficit não vira dívida: são soldos e fornecedores atrasados (state.ts), que pesam na FA
    const arrears = 0.5 * Math.max(0, spending(c) - treasury(c));
    rows.push(['Crédito', `racionado até ${c.fiscal.lastDefault + RATION_YEARS}` + (arrears > 0 ? ` · atrasos de ${fmt(arrears, 1)}% do PIB` : '')]);
  }
  if (c.metropole >= 0) {
    rows.push(['Metrópole', world.countries[c.metropole].name], ['Tipo de colônia', COLONY[c.colonyType!]]);
    if (c.forcedLabor > 0) rows.push(['Trabalho forçado', `${fmt(c.forcedLabor * 100)}% da força de trabalho`]);
  }
  const colonies = world.countries.filter((o) => o.metropole === id);
  if (colonies.length) rows.push(['Colônias', colonies.map((o) => o.name).join(', ')]);
  const idx: [string, number][] = [
    ['Capacidade estatal', c.cest],
    ['Cadastro', c.kcad],
    ['Carvão acessível', coalAccess(c)],
    ['Conhecimento útil', c.uknow],
    ['Força das guildas', c.gguild],
    ['Privilégio estamental', c.privest],
    ['Credibilidade soberana', c.phiCred],
    ...(c.pol && !compact ? ([['Stress político (Ψ)', c.pol.psi.v]] as [string, number][]) : []),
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
        {idx.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>
              <meter min={0} max={1} value={v} aria-label={k} /> {fmt(v, 2)}
            </dd>
          </div>
        ))}
      </dl>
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
                  {fmt(100 * c.pol!.groups[g].w)}% · <meter min={0} max={1} low={0.3} high={0.45} optimum={1} value={c.pol!.groups[g].loy} aria-label={`Lealdade: ${GROUP[g]}`} /> {fmt(c.pol!.groups[g].loy, 2)}
                </dd>
              </div>
            ))}
          </dl>
        </>
      )}
    </section>
  );
}
