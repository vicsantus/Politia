import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { canColonial } from '../engine/systems/colonies.ts';
import { crisisOf } from '../engine/systems/crises.ts';
import type { GameEvent, GameState, Geometry, Scenario, World } from '../engine/types.ts';
import type { Clock, FromWorker, PlayerData, SaveMeta, ToWorker } from '../worker/protocol.ts';
import { Confirm, type Ask } from './Confirm.tsx';
import { CountryCard } from './CountryCard.tsx';
import { CrisisCard } from './CrisisCard.tsx';
import { Action, Diplomacy } from './Diplomacy.tsx';
import { EventText } from './EventText.tsx';
import { HandoverCard } from './HandoverCard.tsx';
import { t } from './lang/index.ts';
import { emptyLegacy } from '../engine/systems/modern.ts';
import { LENSES, paint, politicalColors, type Lens } from './lenses.ts';
import { WorldMap } from './Map.tsx';
import { Menu, SPEEDS, type Screen } from './Menu.tsx';
import { NewGame, randomSeed, SCENARIOS } from './NewGame.tsx';
import { alarms } from './news.ts';
import { PlayerPanel, type Tab } from './PlayerPanel.tsx';
import { Search } from './Search.tsx';
import { loadSettings, storeSettings, type Settings } from './settings.ts';
import { HALF, Sheet } from './Sheet.tsx';
import { COLONIAL, fmtDate, NEWS } from './text.ts';
import type { WorldTab } from './WorldPanel.tsx';

/** Tamanho dos nomes no mapa, em px na tela. */
const MAP_TEXT = { small: 10, medium: 12, large: 15 };
/** Lentes que só fazem sentido a partir de certo ponto do mundo. */
const lensOpen = (id: Lens, { global: g }: World) => (id !== 'petroleo' || g.front >= 3.5) && (id !== 'blocos' || g.conference >= 0);

interface Loaded { seed: number; scenario: Scenario; geometry: Geometry; world: World }

export function App() {
  const worker = useRef<Worker>(null);
  const [data, setData] = useState<Loaded | null>(null);
  const [playerId, setPlayerId] = useState(-1);
  const [clock, setClock] = useState<Clock | null>(null);
  const [handover, setHandover] = useState<GameState['handover']>(null);
  const [events, setEvents] = useState<GameEvent[]>([]);
  const [mine, setMine] = useState<PlayerData>({ queue: [], history: [], quarters: [], legacy: emptyLegacy() });
  const [tab, setTab] = useState<Tab>('pais');
  const [worldTab, setWorldTab] = useState<WorldTab>('ties');
  const [news, setNews] = useState<GameEvent[]>([]); // aviso na tela
  const [note, setNote] = useState(''); // "Partida salva", no lugar dos avisos
  const [saves, setSaves] = useState<SaveMeta[]>([]);
  const [menu, setMenu] = useState<Screen | null>('main'); // null: o jogo, ou a escolha de um país num mundo novo
  const [ask, setAsk] = useState<Ask | null>(null);
  const [busy, setBusy] = useState(false); // à espera de um mundo
  const [closed, setClosed] = useState(false);
  const [settings, setSettings] = useState(loadSettings);
  const [selected, setSelected] = useState(-1);
  const [visit, setVisit] = useState<{ id: number } | null>(null);
  const [lens, setLens] = useState<Lens>('politico');
  const [seedText, setSeedText] = useState('');
  const [error, setError] = useState('');
  const [sheet, setSheet] = useState(HALF); // altura do painel no celular: 0 só a alça, 1 cobre o mapa
  const lastSheet = useRef(HALF);
  if (sheet > 0) lastSheet.current = sheet;

  const me = useRef(-1);
  me.current = playerId;
  const side = useRef<HTMLDivElement>(null);
  const seen = useRef(Infinity); // 1º tick ainda não avisado; Infinity = mundo recém-carregado, nada a avisar

  const prefs = useRef(settings); // o ouvinte do worker é criado uma vez só
  prefs.current = settings;

  const send = (m: ToWorker) => worker.current?.postMessage(m);
  const newGame = (seed: number, scenario: Scenario = data?.scenario ?? '1771') => {
    setBusy(true);
    send({ type: 'newGame', seed, scenario });
  };

  useEffect(() => {
    const w = new Worker(new URL('../worker/engine.worker.ts', import.meta.url), { type: 'module' });
    worker.current = w;
    w.onmessage = (e: MessageEvent<FromWorker>) => {
      const m = e.data;
      if (m.type === 'world') {
        setData({ seed: m.seed, scenario: m.scenario, geometry: m.geometry, world: m.world });
        setLens((l) => (lensOpen(l, m.world) ? l : 'politico')); // o mundo novo pode não ter a lente que estava ligada
        setSeedText(String(m.seed));
        setPlayerId(m.playerId);
        setSelected(m.playerId);
        setVisit(null);
        setError('');
        setNews([]);
        setMenu(null);
        setBusy(false);
        seen.current = Infinity;
        w.postMessage({ type: 'speed', speed: prefs.current.speed } satisfies ToWorker);
      } else if (m.type === 'snapshot') {
        setClock(m.clock);
        setHandover(m.handover);
        // O país do jogador muda na secessão e depois de uma anexação; o selecionado pode ter deixado de existir
        const moved = m.playerId !== me.current;
        me.current = m.playerId;
        setPlayerId(m.playerId);
        setSelected((k) => (moved ? m.playerId : m.countries[k]?.alive === false ? -1 : k));
        setEvents(m.events);
        setMine({ queue: m.queue, history: m.history, quarters: m.quarters, legacy: m.legacy });
        const fresh = m.events.filter((e) => e.t >= seen.current && (e.c === me.current || e.other === me.current || e.first || e.kind === 'wave' || e.kind === 'conference' || e.kind === 'bretton' || e.kind === 'bloc' || e.kind === 'nuke' || e.kind === 'strike' || e.kind === 'oil' || e.kind === 'plague') && NEWS.includes(e.kind));
        if (fresh.length) setNews(fresh);
        if (prefs.current.pauseOnNews && m.clock.running && m.events.some((e) => e.t >= seen.current && alarms(e, me.current))) w.postMessage({ type: 'pause' } satisfies ToWorker);
        seen.current = m.clock.tickIndex;
        setData((d) => d && { ...d, world: { ...d.world, countries: m.countries, global: m.global, dip: m.dip, war: m.war, hegemony: m.hegemony, bloc: m.bloc, comecon: m.comecon, provinces: m.provinces ?? d.world.provinces } });
      }
      else if (m.type === 'saves') {
        setSaves(m.saves);
        setError(''); // gravou ou leu: o aviso de falha não vale mais
        if (m.saved) setNote(t.common.saved);
      } else if (m.type === 'left') {
        setClosed(true);
        window.close(); // o navegador só deixa no app instalado; numa aba, fica o aviso
      } else {
        setError(m.message);
        setBusy(false);
      }
    };
    w.postMessage({ type: 'listSaves' } satisfies ToWorker);
    // O celular pode matar o app em segundo plano sem avisar
    const onHide = () => document.hidden && w.postMessage({ type: 'save', auto: true } satisfies ToWorker);
    document.addEventListener('visibilitychange', onHide);
    return () => {
      document.removeEventListener('visibilitychange', onHide);
      w.terminate();
    };
  }, []);

  useEffect(() => {
    if (!news.length) return;
    const timer = setTimeout(() => setNews([]), 6000);
    return () => clearTimeout(timer);
  }, [news]);
  useEffect(() => {
    if (!note) return;
    const timer = setTimeout(() => setNote(''), 3000);
    return () => clearTimeout(timer);
  }, [note]);

  const inGame = playerId >= 0, year = clock?.year ?? SCENARIOS[data?.scenario ?? '1771'].year;
  const mineNow = inGame ? data?.world.countries[playerId] : undefined, player = mineNow?.alive ? mineNow : undefined; // anexado: só o card da escolha
  const crisis = crisisOf(player), waiting = !!crisis || !!handover;
  const foreign = selected >= 0 && selected !== playerId; // tocar no mar (−1) volta ao painel do jogador

  // Atalhos: espaço pausa/continua; 1–4 escolhem a velocidade
  useEffect(() => {
    if (!inGame || menu) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input, textarea, select')) return;
      if (e.code === 'Space') {
        e.preventDefault();
        if (!waiting) send({ type: clock?.running ? 'pause' : 'play' });
      } else if (/^[1-4]$/.test(e.key)) send({ type: 'speed', speed: SPEEDS[Number(e.key) - 1] });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [inGame, menu, clock?.running, waiting]);

  const legend = useMemo(
    () => (data ? paint(lens, data.world, politicalColors(data.world, data.geometry), data.seed, year).legend : []),
    [data, lens, year],
  );

  const select = (id: number) => {
    setSelected(id);
    if (id >= 0) setSheet((h) => h || lastSheet.current);
  };
  /** Seleciona e leva o mapa até o país. No celular, o painel desce se estiver cobrindo o mapa. */
  const goTo = (id: number) => {
    setSelected(id);
    setVisit({ id });
    setSheet((h) => (h > 0.6 ? HALF : h || lastSheet.current));
  };
  const openMenu = () => {
    send({ type: 'pause' });
    setClosed(false);
    setMenu('main');
  };

  return (
    <div className="app">
      <header className="topbar" inert={!!menu}>
        <strong className="brand">Politia</strong>
        {inGame && clock && (
          <>
            <span className="date" aria-live="polite">{fmtDate(clock.year, clock.month)}</span>
            <button className="primary" disabled={waiting} onClick={() => send({ type: clock.running ? 'pause' : 'play' })} aria-label={clock.running ? 'Pausar' : 'Continuar'}>
              {clock.running ? '❚❚' : '▶'}
            </button>
            <div className="speeds" role="group" aria-label="Velocidade">
              {SPEEDS.map((s) => (
                <button key={s} aria-pressed={clock.speed === s} onClick={() => send({ type: 'speed', speed: s })}>
                  {s}×
                </button>
              ))}
            </div>
          </>
        )}
        <span className="spacer" />
        {inGame && <button onClick={() => send({ type: 'save' })}>{t.common.save}</button>}
        <button onClick={openMenu}>{t.common.menu}</button>
      </header>

      <main className="main" inert={!!menu} style={{ '--sheet': sheet } as CSSProperties}>
        {data ? (
          <div className="map-area">
            <WorldMap seed={data.seed} year={year} geometry={data.geometry} world={data.world} lens={lens} selected={selected} focus={selected >= 0 ? selected : playerId} visit={visit} cover={window.innerWidth < 768 ? sheet : 0} fontPx={MAP_TEXT[settings.mapText] ?? MAP_TEXT.medium} onSelect={select} />
            <div className="lenses" role="group" aria-label="Lente do mapa">
              {LENSES.filter((l) => lensOpen(l.id, data.world)).map((l) => (
                <button key={l.id} aria-pressed={lens === l.id} onClick={() => setLens(l.id)}>
                  {l.label}
                </button>
              ))}
            </div>
            <Search countries={data.world.countries} onPick={goTo} />
            <div className="notice" role="status">
              {inGame && error && <p className="error" role="alert">{error}</p>}
              {note && <p>{note}</p>}
              {news.map((e, i) => (
                <p key={i}><EventText e={e} countries={data.world.countries} onSelect={goTo} /></p>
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
          <p className="loading">{t.common.loading}</p>
        )}

        <Sheet height={sheet} onHeight={setSheet} body={side}>
          {!inGame && error && <p className="error" role="alert">{error}</p>}
          {!inGame && data && (
            <NewGame
              world={data.world}
              scenario={data.scenario}
              seed={data.seed}
              seedText={seedText}
              onSeedText={setSeedText}
              selected={selected}
              onSelect={goTo}
              onGenerate={newGame}
              onError={setError}
              onStart={(id) => {
                send({ type: 'choose', playerId: id });
                setPlayerId(id);
                void navigator.storage?.persist?.(); // pede ao navegador para não descartar os saves quando faltar espaço
              }}
            />
          )}
          {data && player && clock && !foreign && (
            <PlayerPanel
              view={{ seed: data.seed, scenario: data.scenario, world: data.world, clock, c: player, data: mine }}
              events={events}
              tab={tab}
              onTab={(to) => (setTab(to), side.current?.scrollTo(0, 0))}
              worldTab={worldTab}
              onWorldTab={setWorldTab}
              onOrder={(body) => send({ type: 'command', body })}
              onSelect={goTo}
            />
          )}
          {data && player && clock && foreign && player.pol && data.world.countries[selected].pol && (
            <Diplomacy view={{ seed: data.seed, scenario: data.scenario, world: data.world, clock, c: player, data: mine }} other={data.world.countries[selected]} onOrder={(body) => send({ type: 'command', body })} />
          )}
          {data && player?.pol && clock && foreign && data.world.countries[selected].archetype === 'fronteira' && (
            <section className="card" aria-label="Colonizar">
              <ul className="orders">
                <Action {...COLONIAL.colonize} lock={canColonial({ seed: data.seed, tickIndex: clock.tickIndex, year: clock.year, world: data.world }, player, 'colonize', data.world.countries[selected])} when={mine.queue.find((q) => q.kind === 'colonial' && q.action === 'colonize' && q.target === selected)?.tickIndex} onClick={() => send({ type: 'command', body: { kind: 'colonial', action: 'colonize', target: selected } })} />
              </ul>
            </section>
          )}
          {data && foreign && <CountryCard world={data.world} id={selected} seed={data.seed} year={year} />}
          {player && foreign && (
            <button className="wide" onClick={() => setSelected(playerId)}>
              Voltar para {player.name}
            </button>
          )}
        </Sheet>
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
      {menu && (
        <Menu
          screen={menu}
          onScreen={(to) => (setMenu(to), setClosed(false), setError(''))}
          playing={player && clock ? { country: player.name, date: fmtDate(clock.year, clock.month) } : null}
          saves={saves}
          settings={settings}
          onSettings={(change) => {
            prefs.current = { ...prefs.current, ...change };
            setSettings(prefs.current);
            storeSettings(prefs.current);
          }}
          busy={busy}
          closed={closed}
          error={error}
          onAsk={setAsk}
          onResume={() => setMenu(null)}
          onNew={() => newGame(randomSeed())}
          onLoad={(id) => (setBusy(true), send({ type: 'load', id }))}
          onDelete={(ids) => send({ type: 'delete', ids })}
          onExit={() => send({ type: 'leave' })}
        />
      )}
      {ask && <Confirm ask={ask} onClose={() => setAsk(null)} />}
      {handover && data && <HandoverCard world={data.world} handover={handover} onChoose={(countryId) => send({ type: 'command', body: { kind: 'chooseCountry', countryId } })} />}
    </div>
  );
}
