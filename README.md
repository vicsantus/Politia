# Politia

Simulador político procedural (PWA). Plano em `docs/PLANO5.md`.

Requer Node 24 (o motor roda `.ts` direto no Node, sem build).

```bash
npm install
npm run dev        # http://localhost:5173/Politia/
npm test           # Vitest
npm run sim -- --seeds 5 --years 50   # simulação sem UI
npm run build && npm run preview      # build de produção com service worker
npm run docs       # Markdown dos docs de pesquisa (precisa de docs/game-politica/ local)
```

- Motor: `src/engine/` (TypeScript puro, sem DOM, determinístico por semente).
- Worker: `src/worker/` (ritmo em tempo real, saves no IndexedDB).
- UI: `src/ui/` (React, mapa SVG).
- Pesquisa: `docs/pesquisa/` (Markdown dos docs, equações transcritas em `equacoes/`). Os originais ficam em `docs/game-politica/`, fora do Git.
