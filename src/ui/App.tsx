import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameEvent, Geometry, World } from '../engine/types.ts';
import type { Clock, FromWorker, SaveMeta, SlotKey, Speed, ToWorker } from '../worker/protocol.ts';
import { CountryCard } from './CountryCard.tsx';
import { CrisisCard } from './CrisisCard.tsx';
import { EventFeed } from './EventFeed.tsx';
import { LENSES, paint, politicalColors, type Lens } from './lenses.ts';
import { WorldMap } from './Map.tsx';
import { ARCH, fmtDate } from './text.ts';

const SPEEDS: Speed[] = [1, 2, 4, 8];
const randomSeed = () => Math.floor(Math.random() * 1e9);
const SOVEREIGN = ['maritimo', 'continental', 'agrario', 'cidade'] as const;

interface Loaded { seed: number; geometry: Geometry; world: World }

export function App() {
  const worker = useRef<Worker>(null);
  const [data, setData] = useState<Loaded | null>(null);
  const [playerId, setPlayerId] = useState(-1);
  const [clock, setClock] = useState<Clock | null>(null);
  const [events, setEvents] = useState<GameEvent[]>([]);
  const [saves, setSaves] = useState<Partial<Record<SlotKey, SaveMeta>>>({});
  const [selected, setSelected] = useState(-1);
  const [lens, setLens] = useState<Lens>('politico');
  const [seedText, setSeedText] = useState('');
  const [error, setError] = useState('');
  const [sheetOpen, setSheetOpen] = useState(true);

  const send = (m: ToWorker) => worker.current?.postMessage(m);
  const newGame = (seed: number) => {
    setSeedText(String(seed));
    send({ type: 'newGame', seed });
  };

  useEffect(() => {
    const w = new Worker(new URL('../worker/engine.worker.ts', import.meta.url), { type: 'module' });
    worker.current = w;
    w.onmessage = (e: MessageEvent<FromWorker>) => {
      const m = e.data;
      if (m.type === 'world') {
        setData({ seed: m.seed, geometry: m.geometry, world: m.world });
        setSeedText(String(m.seed));
        setPlayerId(m.playerId);
        setSelected(m.playerId);
        setError('');
      } else if (m.type === 'snapshot') {
        setClock(m.clock);
        setEvents(m.events);
        setData((d) => d && { ...d, world: { ...d.world, countries: m.countries } });
      }
      else if (m.type === 'saves') setSaves(m.saves);
      else setError(m.message);
    };
    w.postMessage({ type: 'listSaves' } satisfies ToWorker);
    const seed = randomSeed();
    setSeedText(String(seed));
    w.postMessage({ type: 'newGame', seed } satisfies ToWorker);
    return () => w.terminate();
  }, []);

  const inGame = playerId >= 0;
  const player = inGame ? data?.world.countries[playerId] : undefined;
  const crisis = player?.pol?.crisis ?? null;

  // Atalhos: espaço pausa/continua; 1–4 escolhem a velocidade
  useEffect(() => {
    if (!inGame) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input, textarea, select')) return;
      if (e.code === 'Space') {
        e.preventDefault();
        if (!crisis) send({ type: clock?.running ? 'pause' : 'play' });
      } else if (/^[1-4]$/.test(e.key)) send({ type: 'speed', speed: SPEEDS[Number(e.key) - 1] });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [inGame, clock?.running, crisis]);

  const legend = useMemo(
    () => (data ? paint(lens, data.world, politicalColors(data.world, data.geometry)).legend : []),
    [data, lens],
  );

  const select = (id: number) => {
    setSelected(id);
    if (id >= 0) setSheetOpen(true);
  };

  return (
    <div className="app">
      <header className="topbar">
        <strong className="brand">Politia</strong>
        {inGame && clock && (
          <>
            <span className="date" aria-live="polite">{fmtDate(clock.year, clock.month)}</span>
            <button className="primary" disabled={!!crisis} onClick={() => send({ type: clock.running ? 'pause' : 'play' })} aria-label={clock.running ? 'Pausar' : 'Continuar'}>
              {clock.running ? '❚❚' : '▶'}
            </button>
            <div className="speeds" role="group" aria-label="Velocidade">
              {SPEEDS.map((s) => (
                <button key={s} aria-pressed={clock.speed === s} onClick={() => send({ type: 'speed', speed: s })}>
                  {s}×
                </button>
              ))}
            </div>
            <span className="spacer" />
            <button onClick={() => send({ type: 'save' })}>Salvar</button>
            <button disabled={!saves.slot1} onClick={() => send({ type: 'load', slot: 'slot1' })}>Carregar</button>
            <button onClick={() => (send({ type: 'pause' }), newGame(randomSeed()))}>Novo jogo</button>
          </>
        )}
      </header>

      <main className="main">
        {data ? (
          <div className="map-area">
            <WorldMap geometry={data.geometry} world={data.world} lens={lens} selected={selected} onSelect={select} />
            <div className="lenses" role="group" aria-label="Lente do mapa">
              {LENSES.map((l) => (
                <button key={l.id} aria-pressed={lens === l.id} onClick={() => setLens(l.id)}>
                  {l.label}
                </button>
              ))}
            </div>
            {legend.length > 0 && (
              <ul className="legend">
                {legend.map((l) => (
                  <li key={l.label}>
                    <span className="swatch" style={{ background: l.color }} />
                    {l.label}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : (
          <p className="loading">Gerando o mundo…</p>
        )}

        <aside className={`side ${sheetOpen ? 'open' : ''}`}>
          <button className="sheet-handle" onClick={() => setSheetOpen((o) => !o)} aria-expanded={sheetOpen}>
            {sheetOpen ? 'Recolher painel' : 'Abrir painel'}
          </button>
          {error && <p className="error" role="alert">{error}</p>}
          {!inGame && data && (
            <section className="card">
              <h2>Novo jogo</h2>
              <div className="scenario" aria-current="true">
                <strong>1771 — Campanha Completa</strong>
                <span className="muted">Era 0: economia orgânica e capitalismo mercantil. 34 a 38 entidades.</span>
              </div>
              <form
                className="seed"
                onSubmit={(e) => {
                  e.preventDefault();
                  const n = Number(seedText);
                  if (Number.isInteger(n) && n >= 0) newGame(n);
                  else setError('A semente deve ser um número inteiro ≥ 0.');
                }}
              >
                <label>
                  Semente
                  <input inputMode="numeric" value={seedText} onChange={(e) => setSeedText(e.target.value)} />
                </label>
                <button type="submit">Gerar</button>
                <button type="button" onClick={() => newGame(randomSeed())}>Aleatória</button>
              </form>
              {(saves.slot1 || saves.auto) && (
                <div className="continue">
                  {(['slot1', 'auto'] as SlotKey[]).map((k) =>
                    saves[k] ? (
                      <button key={k} onClick={() => send({ type: 'load', slot: k })}>
                        Continuar{k === 'auto' ? ' (automático)' : ''}: {saves[k]!.country}, {fmtDate(saves[k]!.year, saves[k]!.month)}
                      </button>
                    ) : null,
                  )}
                </div>
              )}
              <p className="muted">Escolha um país soberano na lista ou tocando no mapa.</p>
              {selected >= 0 && SOVEREIGN.includes(data.world.countries[selected].archetype as never) && (
                <button
                  className="primary wide"
                  onClick={() => {
                    send({ type: 'choose', playerId: selected });
                    setPlayerId(selected);
                  }}
                >
                  Começar com {data.world.countries[selected].name}
                </button>
              )}
              <div className="country-list">
                {SOVEREIGN.map((a) => (
                  <div key={a}>
                    <h3>{ARCH[a]}</h3>
                    {data.world.countries
                      .filter((c) => c.archetype === a)
                      .map((c) => (
                        <button key={c.id} aria-pressed={selected === c.id} onClick={() => setSelected(c.id)}>
                          {c.name}
                        </button>
                      ))}
                  </div>
                ))}
              </div>
            </section>
          )}
          {data && selected >= 0 && <CountryCard world={data.world} id={selected} year={clock?.year} />}
          {inGame && data && <EventFeed world={data.world} events={events} playerId={playerId} />}
          {inGame && data && selected !== playerId && (
            <button className="wide" onClick={() => setSelected(playerId)}>
              Voltar para {data.world.countries[playerId].name}
            </button>
          )}
        </aside>
      </main>
      {crisis && player && data && clock && (
        <CrisisCard
          key={`${crisis.id}-${crisis.opened}`}
          world={data.world}
          year={clock.year}
          country={player}
          onChoose={(option) => send({ type: 'command', body: { kind: 'crisisChoice', option } })}
        />
      )}
    </div>
  );
}
