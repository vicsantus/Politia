import { useRef, type ReactNode, type Ref } from 'react';

/** Altura com que o painel do celular abre, em fração da área do mapa. */
export const HALF = 0.48;
/** Até aqui é toque, e não arraste; e a menos disto de uma ponta, o painel completa até ela (px). */
const SLOP = 6, SNAP = 50;
/** Gesto rápido (px por ms): vai direto para a ponta. */
const FLICK = 0.6;
const STEP = 0.1; // seta do teclado

/**
 * Painel do país. No celular fica sobre o mapa e sobe ou desce pela alça, de só a linha (0) até cobrir o mapa (1). No computador é uma coluna fixa,
 * sem alça. A altura vai para `--sheet` na área do mapa, que também posiciona os avisos (app.css); durante o arraste ela é escrita direto no
 * elemento, para o mapa não redesenhar a cada pixel.
 */
export function Sheet({ height, onHeight, body, children }: { height: number; onHeight: (h: number) => void; body: Ref<HTMLDivElement>; children: ReactNode }) {
  const side = useRef<HTMLElement>(null), drag = useRef<{ y: number; h: number; lastY: number; lastT: number; v: number } | null>(null), dragged = useRef(false);
  const open = useRef(HALF);
  if (height > 0) open.current = height;
  const area = () => side.current!.parentElement!;
  const paint = (h: number) => area().style.setProperty('--sheet', String(h));
  const settle = (h: number, v = 0) => {
    const px = area().clientHeight, to = v > FLICK ? 1 : v < -FLICK ? 0 : h * px < SNAP ? 0 : (1 - h) * px < SNAP ? 1 : h;
    side.current!.classList.remove('dragging');
    paint(to); // o estado pode já ser este, e aí o React não reescreve
    onHeight(to);
  };
  return (
    <aside ref={side} className="side" data-closed={height === 0 || undefined}>
      <button
        className="sheet-handle"
        aria-label={height > 0 ? 'Fechar painel ou arrastar para mudar a altura' : 'Abrir painel ou arrastar para mudar a altura'}
        aria-expanded={height > 0}
        onClick={() => {
          if (!dragged.current) settle(height > 0 ? 0 : open.current);
        }}
        onKeyDown={(e) => {
          dragged.current = false;
          const d = e.key === 'ArrowUp' ? STEP : e.key === 'ArrowDown' ? -STEP : 0;
          if (d) e.preventDefault(), settle(Math.min(1, Math.max(0, height + d)));
        }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          dragged.current = false;
          drag.current = { y: e.clientY, h: side.current!.offsetHeight / area().clientHeight, lastY: e.clientY, lastT: e.timeStamp, v: 0 };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d || (!dragged.current && Math.abs(e.clientY - d.y) < SLOP)) return;
          dragged.current = true;
          side.current!.classList.add('dragging');
          const dt = e.timeStamp - d.lastT;
          if (dt > 0) d.v = 0.6 * d.v + (0.4 * (d.lastY - e.clientY)) / dt;
          Object.assign(d, { lastY: e.clientY, lastT: e.timeStamp });
          paint(Math.min(1, Math.max(0, d.h + (d.y - e.clientY) / area().clientHeight)));
        }}
        onPointerUp={(e) => {
          const d = drag.current;
          drag.current = null;
          setTimeout(() => (dragged.current = false)); // depois do clique que o mouse ainda manda; o toque não manda nenhum
          // Parou o dedo antes de soltar: fica onde está
          if (d && dragged.current) settle(Math.min(1, Math.max(0, d.h + (d.y - e.clientY) / area().clientHeight)), e.timeStamp - d.lastT > 80 ? 0 : d.v);
        }}
        onPointerCancel={() => {
          drag.current = null;
          settle(height);
        }}
      >
        <span />
      </button>
      <div className="side-body" ref={body}>{children}</div>
    </aside>
  );
}
