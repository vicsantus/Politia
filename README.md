# Politia

Simulador político procedural (PWA). Plano em `docs/PLANO5.md`. O que cada fase deixou para depois está em `docs/specs/adiado.md`: leia antes de planejar uma fase.

Requer Node 24 (o motor roda `.ts` direto no Node, sem build).

```bash
npm install
npm run dev        # http://localhost:5173/Politia/
npm test           # Vitest
npm run sim -- --seeds 5 --years 100  # simulação sem UI (--d1 valida as faixas históricas, --verbose detalha)
npm run sim -- --scenario 1950 --seeds 5 --years 75 --d1  # o mesmo, a partir de 1950
npm run build && npm run preview      # build de produção com service worker
npm run docs       # Markdown dos docs de pesquisa (precisa de docs/game-politica/ local)
```

## Como jogar

1. O jogo abre no menu: **Novo jogo**, **Carregar**, **Opções**, **Manual** e **Sair**. Cada partida nova já nasce salva, e o jogo a regrava todo janeiro, ao sair e quando você troca de aplicativo. **Salvar** guarda um ponto a mais. Em **Carregar**, tocar numa partida abre o último save dela, e + mostra todos.
2. Escolha o cenário (**1771 — Campanha Completa** ou **1950 — Guerra Fria**), a semente e um país, e aperte ▶ (ou espaço). As teclas `1` a `4` mudam a velocidade.
3. Na aba **Tesouro**, use −/+ e os decretos. Impostos e gastos valem no próximo trimestre, e a coluna "Previsto" mostra o efeito antes.
4. Toque num indicador ou num grupo para ver o porquê: as causas dos últimos 12 meses ou o que forma a lealdade. Em **País → Tensões** ficam todos os níveis de stress: político (massas, elites e Estado), bancos, câmbio, juros, agitação e cansaço de guerra.
5. Na aba **Indústria**, veja se as máquinas já compensam e o que segura a decolagem. Canais, escolas, patentes e indústria nascente ficam no Tesouro. Antes do vapor, escola acima de 0,5% do PIB sobe o salário no campo, e anos sem calote com dívida baixa aprofundam os bancos, que abrem os decretos da dívida e da indústria nascente. Da Era 3 em diante, cada era tem uma bolha e três leis possíveis: a carta promulga uma na hora, e as outras ficam aqui, para daqui a 5 anos. Dá para trocar e revogar.
6. Na aba **Sociedade**, veja cidades, escola, famílias e regiões. Esses números são estimativas com faixa: melhore o cadastro para estreitá-la. Valores, confiança e integridade também ficam aqui. Escolas e cercamentos ficam no Tesouro.
7. Na aba **Política**, use a censura e os decretos políticos (serviço civil, anticorrupção, servidão e autonomia). Com a censura acima de 50%, o stress e as lealdades viram estimativas otimistas: você cala a imprensa e perde os olhos.
8. Em **Tesouro → Moeda**, vigie o crédito (alerta 2 p.p. acima da tendência) e a pressão cambial (perigo acima de 20): são o aviso da crise bancária e da parada súbita.
9. Em **Política → Ideologias**, veja que famílias disputam o poder e gaste os pontos da família que governa em habilidades. Elas dormem quando o governo muda de família. Proscrever uma rival custa lealdade e pode empurrá-la para a clandestinidade.
10. Na aba **Mundo**, veja de quem o seu comércio depende e quem são seus aliados e rivais. Toque num país do mapa para propor aliança ou acordo, declarar rivalidade, sancionar ou agir em segredo: a tela diz se ele aceitaria e por quê. A lente **Diplomacia** pinta as relações do país escolhido. A lupa do mapa procura um país pelo nome, e tocar num nome em **Mundo → Eventos** também leva até ele.
11. Para a guerra, toque num país com quem você tenha rivalidade, hostilidade, sanção ou ameaça: a tela mostra a sua vantagem antes de você declarar. Em **Mundo → Guerras**, acompanhe o placar e o cansaço, escolha como pagar (títulos, imposto ou emissão) e proponha a paz. O mapa muda quando a paz é assinada. Se o seu país for anexado, você escolhe outro e o mundo segue.
12. Em **Mundo → Ordem**, ajuste o tributo das colônias, dê Domínio ou independência, decida como abolir a escravidão e veja quem lidera o mundo. Toque numa fronteira sem Estado para colonizá-la, ou num reino sem indústria para exigir o protetorado.
13. Você também pode começar como **colônia**. No lugar da Política há a aba **Independência**: organize boicotes, peça o Domínio ou declare a independência, que quase sempre se decide na guerra. Livre, o mesmo país ganha o painel completo.
14. Da Era 3 em diante o jogo muda de escala. O **Tesouro** ganha impostos, gasto social, juro básico e leis do trabalho; em **Mundo → Ordem** surgem blocos, ajuda externa e FMI; em **Mundo → Guerras**, o programa nuclear; na **Indústria**, o modelo econômico que as suas leis formam; na **Política**, a data e a regra das eleições. Nada fecha caminho: toda escolha pode ser desfeita, a um preço. Os marcos do seu país ficam em **País → Legado**: os conquistados, os que ainda dá para conquistar, com o progresso, e os que outro país já levou.
15. Em **Indústria → Transição socialista** há um caminho em quatro fases, da estatização a uma economia sem dinheiro. A tela mostra o que falta para o próximo passo. Dá para promulgar antes da hora, e ela avisa quanto da indústria você perde. Há duas saídas no meio, autogestão e preço duplo, e a volta ao mercado está sempre aberta. O COMECON fica em **Mundo → Ordem**.
16. Se os juros passarem de 25% da receita, você não precisa esperar a crise: renegocie com os credores em **Tesouro → Moeda** ou peça ao FMI em **Mundo → Ordem**. As duas saídas custam menos que o calote.
17. Uma crise pausa o jogo até você escolher uma opção.
18. No celular, arraste a linha no topo do painel: para cima ele cobre o mapa, para baixo sobra só a linha. Um toque nela abre ou fecha.

## Código

- Motor: `src/engine/` (TypeScript puro, sem DOM, determinístico por semente).
- Worker: `src/worker/` (ritmo em tempo real, saves no IndexedDB: o jogo em `saves`, a lista em `metas`).
- UI: `src/ui/` (React, mapa SVG). Opções do jogador em `settings.ts`. Textos das telas novas em `lang/`, um arquivo por idioma.
- CI: cada push roda os testes e simulações curtas. Toda noite, `.github/workflows/nightly.yml` roda o D1 completo dos dois cenários, com 100 sementes até 2025; dá para disparar à mão na aba Actions, com outra primeira semente.
- Pesquisa: `docs/pesquisa/`. Comece por `docs/pesquisa/equacoes/README.md`, o índice das equações por assunto e fase. Os originais ficam em `docs/game-politica/`, fora do Git.
