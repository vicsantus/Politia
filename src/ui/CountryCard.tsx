import { treasury } from '../engine/systems/state.ts';
import type { World } from '../engine/types.ts';
import { ARCH, COLONY, CURRENCY, fmt } from './text.ts';

export function CountryCard({ world, id }: { world: World; id: number }) {
  const c = world.countries[id];
  const provinces = world.provinces.filter((p) => p.owner === id).length;
  const rows: [string, string][] = [
    ['Regime', c.regime],
    ['População', `${fmt(c.pop, 1)} mi`],
    ['PIB per capita', `US$ ${fmt(c.gdpPerCap)} (PPC 2021)`],
    ['Províncias', String(provinces)],
    ['Moeda', CURRENCY[c.currency] + (c.centralBank ? ' + Banco Central' : '')],
    ['Receita do Tesouro', `${fmt(treasury(c), 1)}% do PIB`],
    ['Dívida pública', `${fmt(c.debtPct)}% do PIB`],
  ];
  if (c.metropole >= 0) {
    rows.push(['Metrópole', world.countries[c.metropole].name], ['Tipo de colônia', COLONY[c.colonyType!]]);
    if (c.forcedLabor > 0) rows.push(['Trabalho forçado', `${fmt(c.forcedLabor * 100)}% da força de trabalho`]);
  }
  const colonies = world.countries.filter((o) => o.metropole === id);
  if (colonies.length) rows.push(['Colônias', colonies.map((o) => o.name).join(', ')]);
  const idx: [string, number][] = [
    ['Capacidade estatal', c.cest],
    ['Cadastro', c.kcad],
    ['Carvão acessível', c.coal],
    ['Conhecimento útil', c.uknow],
    ['Força das guildas', c.gguild],
    ['Privilégio estamental', c.privest],
    ['Credibilidade soberana', c.phiCred],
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
        <div>
          <dt>Salário / cesta básica</dt>
          <dd>{fmt(c.wageRatio, 1)}×</dd>
        </div>
        {idx.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>
              <meter min={0} max={1} value={v} aria-label={k} /> {fmt(v, 2)}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
