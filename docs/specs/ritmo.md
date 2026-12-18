# Mini-spec — Ritmo do tempo real (Fase 2c)

PLANO5 §6.4: segundos por mês, auto-pausa, frequência de eventos e a velocidade 8×.

## Velocidade

| | 1× | 2× | 4× | 8× |
|---|---|---|---|---|
| Mês | 2 s | 1 s | 0,5 s | 0,25 s |
| Trimestre (a unidade de decisão do Tesouro) | 6 s | 3 s | 1,5 s | 0,75 s |
| 1771 a 1820 | 20 min | 10 min | 5 min | 2,5 min |
| 1771 a 2025 | 1 h 42 | 51 min | 25 min | 13 min |

O valor fica em `MS_PER_MONTH` (`src/worker/engine.worker.ts`). Em 8× são 4 snapshots por segundo, o teto do orçamento de desempenho do PLANO5 §2, então não há throttle. Um mês mais curto que 250 ms pediria um.

## Por que 2 s

Medido com 15 sementes × 50 anos, um terço dos soberanos no lugar do jogador:

| Jogador | Crises em 50 anos | Intervalo mediano | Em 1× |
|---|---|---|---|
| Não mexe em nada | 7,0 | 25 meses | 50 s |
| Joga como a IA | 5,0 | 36 meses | 72 s |

A primeira crise costuma vir por volta de 3 anos, depois da carência de 12 meses. Dá tempo de ler o país antes da primeira decisão forçada, e 4× ou 8× cobrem as décadas calmas.

## Quando a ordem vale

- **Impostos, gastos e subsídio do pão:** no próximo trimestre (janeiro, abril, julho ou outubro), junto com a arrecadação. Se valessem por mês, daria para subir o exército fora do mês de pagamento e ganhar lealdade de graça.
- **Outros decretos:** no mês seguinte, mais o prazo do decreto.
- **Escolha de crise:** na hora, mesmo em pausa. Ela descarta da fila as ordens que a desfariam.
- A fila aparece na tela, pode ser cancelada e vai no save.

## Auto-pausa e aviso

- **Pausa:** só as crises do país do jogador, com a revolução e o golpe bonapartista. A escolha retoma o jogo se ele estava rodando.
- **Aviso de 6 s, sem pausar:** troca de líder, república consolidada e decreto que entrou em vigor.
- Troca de líder fica fora da pausa: são ~4,7 por soberano em 50 anos, e ela quase dobraria as interrupções. O vácuo sucessório, que pede decisão, já é uma crise.
