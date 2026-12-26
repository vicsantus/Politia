import type { Archetype, Scenario, World } from '../engine/types.ts';
import { playable } from '../engine/unlock.ts';
import { ARCH } from './text.ts';

export const randomSeed = () => Math.floor(Math.random() * 1e9);
/** Os cenários e por onde se começa em cada um: os soberanos, e as colônias no caminho da independência. */
export const SCENARIOS: Record<Scenario, { title: string; about: string; year: number; starts: Archetype[] }> = {
  1771: { title: '1771 — Campanha Completa', about: 'Era 0: economia orgânica e capitalismo mercantil. 34 a 38 entidades.', year: 1771, starts: ['maritimo', 'continental', 'agrario', 'cidade', 'colonia'] },
  1950: { title: '1950 — Guerra Fria', about: 'Dois blocos com a bomba, Bretton Woods e os últimos impérios. 34 a 38 entidades, já com impostos, moeda e gasto social modernos.', year: 1950, starts: ['superCapital', 'superPlano', 'ocidental', 'satelite', 'asiatico', 'semiperiferia', 'oligarquia', 'recente', 'colonia'] },
};

interface Props {
  world: World;
  scenario: Scenario;
  seed: number;
  seedText: string;
  onSeedText: (s: string) => void;
  selected: number;
  onSelect: (country: number) => void;
  onGenerate: (seed: number, scenario?: Scenario) => void;
  onError: (message: string) => void;
  onStart: (country: number) => void;
}

/** Cenário, semente e país de uma partida nova, ao lado do mapa. */
export function NewGame({ world, scenario, seed, seedText, onSeedText, selected, onSelect, onGenerate, onError, onStart }: Props) {
  const chosen = world.countries[selected];
  return (
    <section className="card">
      <h2>Novo jogo</h2>
      <div role="group" aria-label="Cenário">
        {(Object.keys(SCENARIOS) as Scenario[]).map((k) => (
          <button key={k} type="button" className="scenario" aria-pressed={scenario === k} onClick={() => scenario !== k && onGenerate(seed, k)}>
            <strong>{SCENARIOS[k].title}</strong>
            <span className="muted">{SCENARIOS[k].about}</span>
          </button>
        ))}
      </div>
      <form
        className="seed"
        onSubmit={(e) => {
          e.preventDefault();
          const n = Number(seedText);
          if (Number.isInteger(n) && n >= 0) onGenerate(n);
          else onError('A semente deve ser um número inteiro ≥ 0.');
        }}
      >
        <label>
          Semente
          <input inputMode="numeric" value={seedText} onChange={(e) => onSeedText(e.target.value)} />
        </label>
        <button type="submit">Gerar</button>
        <button type="button" onClick={() => onGenerate(randomSeed())}>Aleatória</button>
      </form>
      <p className="muted">Escolha um país na lista ou tocando no mapa. Uma colônia começa sem governo próprio: o jogo dela é conquistar ou negociar a independência.</p>
      {chosen && !playable(chosen) && <p className="muted">{chosen.name} é uma fronteira sem Estado: não há quem governar.</p>}
      {chosen && playable(chosen) && (
        <button className="primary wide" onClick={() => onStart(selected)}>
          Começar com {chosen.name}
        </button>
      )}
      <div className="country-list">
        {SCENARIOS[scenario].starts.map((a) => (
          <div key={a}>
            <h3>{a === 'colonia' ? 'Colônia (modo independência)' : ARCH[a]}</h3>
            {world.countries
              .filter((c) => c.archetype === a)
              .map((c) => (
                <button key={c.id} aria-pressed={selected === c.id} onClick={() => onSelect(c.id)}>
                  {c.name}
                </button>
              ))}
          </div>
        ))}
      </div>
    </section>
  );
}
