import { memo, useEffect, useMemo, useRef, useState } from 'react';
import type { Geometry, World } from '../engine/types.ts';
import { countryLabels } from './labels.ts';
import { paint, politicalColors, type Lens } from './lenses.ts';

interface Props {
  seed: number;
  year: number;
  geometry: Geometry;
  world: World;
  lens: Lens;
  selected: number;
  focus: number; // centro da lente Diplomacia
  visit: { id: number } | null; // país a enquadrar; um objeto novo a cada pedido, para repetir o mesmo país
  cover: number; // fração de baixo do mapa que o painel do celular cobre
  fontPx: number; // tamanho dos nomes na tela
  onSelect: (country: number) => void;
}

interface View { k: number; x: number; y: number }
const MAX_ZOOM = 8;
const TAP_SLOP = 6; // px: abaixo disso o gesto é toque, não arraste
/** Ao enquadrar um país: aproximação máxima, e folga em volta dele, em unidades do mapa. */
const VISIT_ZOOM = 4, VISIT_MARGIN = 120;

/** Camada estática: só muda com mundo ou lente, não com zoom. */
const Provinces = memo(function Provinces({ seed, year, geometry, world, lens, focus }: Pick<Props, 'seed' | 'year' | 'geometry' | 'world' | 'lens' | 'focus'>) {
  // Cores, bordas e rótulos dependem das províncias, que só chegam com o mundo, em janeiro e quando uma fronteira muda; o snapshot mensal troca os países
  const last = useRef<{ geometry?: Geometry; colors: string[] }>({ colors: [] });
  const political = useMemo(() => {
    const colors = politicalColors(world, geometry, last.current.geometry === geometry ? last.current.colors : []);
    last.current = { geometry, colors };
    return colors;
  }, [world.provinces, geometry]);
  const { fill } = useMemo(() => paint(lens, world, political, seed, year, focus), [lens, world, political, seed, year, focus]);
  const { borders, coast } = useMemo(() => {
    let borders = '', coast = '';
    const e = geometry.edges;
    for (let k = 0; k < e.length; k += 6) {
      const a = world.provinces[e[k]], b = world.provinces[e[k + 1]];
      const seg = `M${e[k + 2].toFixed(1)},${e[k + 3].toFixed(1)}L${e[k + 4].toFixed(1)},${e[k + 5].toFixed(1)}`;
      if (a.land !== b.land) coast += seg;
      else if (a.land && a.owner !== b.owner) borders += seg;
    }
    return { borders, coast };
  }, [world.provinces, geometry]);
  return (
    <>
      {world.provinces.map((p, i) =>
        p.land ? (
          <path key={i} d={geometry.paths[i]} fill={fill[i]} stroke={fill[i]} strokeWidth={0.6} data-i={i}>
            <title>{world.countries[p.owner].name}</title>
          </path>
        ) : null,
      )}
      <path d={borders} className="map-border" />
      <path d={coast} className="map-coast" />
    </>
  );
});

function Outline({ geometry, world, country }: { geometry: Geometry; world: World; country: number }) {
  const d = useMemo(() => {
    let d = '';
    const e = geometry.edges;
    for (let k = 0; k < e.length; k += 6) {
      const a = world.provinces[e[k]].owner === country, b = world.provinces[e[k + 1]].owner === country;
      if (a !== b) d += `M${e[k + 2].toFixed(1)},${e[k + 3].toFixed(1)}L${e[k + 4].toFixed(1)},${e[k + 5].toFixed(1)}`;
    }
    return d;
  }, [geometry, world.provinces, country]);
  return <path d={d} className="map-selected" />;
}

export function WorldMap({ seed, year, geometry, world, lens, selected, focus, visit, cover, fontPx, onSelect }: Props) {
  const { width: W, height: H } = geometry;
  const svgRef = useRef<SVGSVGElement>(null);
  const [view, setView] = useState<View | null>(null); // null = vista padrão, até o usuário mexer
  // Com preserveAspectRatio="slice" o mapa preenche a área e só uma faixa do viewBox fica visível
  const [fit, setFit] = useState({ s: 1, u0: 0, u1: W, v0: 0, v1: H });

  // zoom mínimo = mundo inteiro visível
  const minK = Math.min((fit.u1 - fit.u0) / W, (fit.v1 - fit.v0) / H);
  // Arrasta nos dois eixos em qualquer zoom: cada borda do mapa vai até o centro da tela. Assim a terra sai
  // de baixo dos botões e do painel do celular (Sheet.tsx) e o mapa nunca some. A borda de baixo sobe até o meio do que o painel deixa ver
  const lift = (cover * (fit.v1 - fit.v0)) / 2;
  const axis = (pos: number, full: number, k: number, lift = 0) => Math.min(full / 2, Math.max(full / 2 - lift - full * k, pos));
  const clampView = (v: View): View => {
    const k = Math.min(MAX_ZOOM, Math.max(minK, v.k));
    return { k, x: axis(v.x, W, k), y: axis(v.y, H, k, lift) };
  };
  /** Ponto da tela → coordenadas do viewBox. */
  const toSvg = (cx: number, cy: number) => {
    const m = svgRef.current!.getScreenCTM()!;
    return [(cx - m.e) / m.a, (cy - m.f) / m.d] as const;
  };
  const zoomAt = (v: View, factor: number, sx: number, sy: number) => {
    const k = Math.min(MAX_ZOOM, Math.max(minK, v.k * factor));
    const f = k / v.k;
    return clampView({ k, x: sx - (sx - v.x) * f, y: sy - (sy - v.y) * f });
  };

  // Tamanho real na tela: faixa visível do viewBox e px por unidade (rótulos com tamanho fixo em px)
  useEffect(() => {
    const svg = svgRef.current!;
    const ro = new ResizeObserver(() => {
      const cw = svg.clientWidth, ch = svg.clientHeight;
      if (!cw || !ch) return;
      const s = Math.max(cw / W, ch / H);
      const u0 = (W - cw / s) / 2, v0 = (H - ch / s) / 2;
      setFit({ s, u0, u1: W - u0, v0, v1: H - v0 });
    });
    ro.observe(svg);
    return () => ro.disconnect();
  }, [W, H]);
  // Vista padrão: paisagem mostra o mundo inteiro; retrato (celular) preenche a altura.
  // Derivada a cada render, então acompanha redimensionamentos até o primeiro gesto.
  const landscape = fit.u1 - fit.u0 >= fit.v1 - fit.v0;
  const k0 = landscape ? minK : 1;
  const shown = clampView(view ?? { k: k0, x: (W * (1 - k0)) / 2, y: (H * (1 - k0)) / 2 });
  const update = (f: (v: View) => View) => setView((v) => f(v ? clampView(v) : shown));
  useEffect(() => setView(null), [geometry]); // mundo novo, vista padrão (não a cada mês)

  // wheel precisa de listener não-passivo para impedir a rolagem da página
  useEffect(() => {
    const svg = svgRef.current!;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const [sx, sy] = toSvg(e.clientX, e.clientY);
      update((v) => zoomAt(v, Math.exp(-e.deltaY * 0.0015), sx, sy));
    };
    svg.addEventListener('wheel', onWheel, { passive: false });
    return () => svg.removeEventListener('wheel', onWheel);
  });

  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef({ moved: 0, target: -1 });

  const onPointerDown = (e: React.PointerEvent) => {
    svgRef.current!.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 1) {
      const i = (e.target as Element).getAttribute('data-i');
      gesture.current = { moved: 0, target: i === null ? -1 : Number(i) };
    }
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const ps = pointers.current;
    const prev = ps.get(e.pointerId);
    if (!prev) return;
    const next = { x: e.clientX, y: e.clientY };
    const scale = svgRef.current!.getScreenCTM()!.a;
    if (ps.size === 1) {
      gesture.current.moved += Math.hypot(next.x - prev.x, next.y - prev.y);
      update((v) => clampView({ ...v, x: v.x + (next.x - prev.x) / scale, y: v.y + (next.y - prev.y) / scale }));
    } else if (ps.size === 2) {
      gesture.current.moved = Infinity;
      const other = [...ps.entries()].find(([id]) => id !== e.pointerId)![1];
      const d0 = Math.hypot(prev.x - other.x, prev.y - other.y);
      const d1 = Math.hypot(next.x - other.x, next.y - other.y);
      const [sx, sy] = toSvg((next.x + other.x) / 2, (next.y + other.y) / 2);
      if (d0 > 0) update((v) => zoomAt(v, d1 / d0, sx, sy));
    }
    ps.set(e.pointerId, next);
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const ps = pointers.current;
    ps.delete(e.pointerId);
    if (ps.size === 0 && gesture.current.moved < TAP_SLOP) {
      const i = gesture.current.target;
      onSelect(i >= 0 ? world.provinces[i].owner : -1);
    }
  };

  const labels = useMemo(() => countryLabels(world, geometry), [world.provinces, geometry]);
  useEffect(() => {
    const l = visit && labels.find((l) => l.id === visit.id && l.main);
    if (!l) return;
    const [x0, y0, x1, y1] = l.box, w = fit.u1 - fit.u0, h = (fit.v1 - fit.v0) * (1 - cover);
    const k = Math.min(VISIT_ZOOM, w / (x1 - x0 + VISIT_MARGIN), h / (y1 - y0 + VISIT_MARGIN));
    setView(clampView({ k, x: W / 2 - (k * (x0 + x1)) / 2, y: fit.v0 + h / 2 - (k * (y0 + y1)) / 2 }));
  }, [visit]); // só no pedido: depois dele o mapa é de quem arrasta
  const fontUnits = fontPx / (fit.s * shown.k);
  const zoomPx = shown.k * fit.s; // afastado: só nomes de países maiores
  const minSize = zoomPx >= 1.2 ? 0 : zoomPx >= 0.6 ? 5 : 14;

  return (
    <div className="map-wrap">
      <svg
        ref={svgRef}
        className="map"
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="xMidYMid slice"
        role="img"
        aria-label="Mapa do mundo"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <rect width={W} height={H} className="map-sea" />
        <g transform={`translate(${shown.x} ${shown.y}) scale(${shown.k})`}>
          <Provinces seed={seed} year={year} geometry={geometry} world={world} lens={lens} focus={focus} />
          {selected >= 0 && <Outline geometry={geometry} world={world} country={selected} />}
          <g className="map-labels" fontSize={fontUnits} strokeWidth={fontUnits / 4}>
            {labels.map((l, i) =>
              l.size >= minSize || l.id === selected ? (
                <text key={i} x={l.x} y={l.y} textAnchor="middle" dominantBaseline="middle">
                  {l.name}
                </text>
              ) : null,
            )}
          </g>
        </g>
      </svg>
      <div className="zoom">
        <button aria-label="Aproximar" onClick={() => update((v) => zoomAt(v, 1.5, W / 2, H / 2))}>+</button>
        <button aria-label="Afastar" onClick={() => update((v) => zoomAt(v, 1 / 1.5, W / 2, H / 2))}>−</button>
      </div>
    </div>
  );
}
