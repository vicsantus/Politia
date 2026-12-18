# O que foi adiado

**Regra:** antes de planejar uma fase, leia este arquivo e confira no código. Nada nas tabelas abaixo está implementado, mesmo que o nome do sistema (SFC, classes, estado observado) já exista. Quem implementar um item apaga a linha.

Por que este arquivo existe: a Fase 3 foi dividida em 3a (indústria), 3b (sociedade) e 3c (SFC e padrão-ouro), e o SFC da 3c traz **só o que as eras 0 a 2 usam**. O PLANO5 falava em "doc 1 inteiro" na Fase 3. Isso mudou: o resto do doc 1 é da Fase 6.

## Doc 1 — Macroeconomia

| Item | Seção do doc | Vai para | Situação |
|---|---|---|---|
| Inflação (π, núcleo e alimentos/energia), expectativas e credibilidade do banco central (θCB) | 19 variáveis | Fase 6 | NÃO implementado |
| Phillips com troca de regime, NAIRU com histerese | 19 variáveis | Fase 6 | NÃO implementado |
| Câmbio real (REER), prêmio paralelo (PFX), Olivera-Tanzi | 19 variáveis | Fase 6 | NÃO implementado |
| ARA do FMI, GFN e dívida em moeda estrangeira (αFX) | 19 variáveis; Referência Operacional | Fase 6 | NÃO implementado |
| Informalidade fiscal (economia que não paga imposto), capital humano cognitivo, capital público (KG), agitação social (RSUI). O setor informal da 3b é outra coisa: gente na cidade sem emprego formal (Todaro) | 19 variáveis | Fase 6 | NÃO implementado |
| Qualidade institucional (IQ) e corrupção | 19 variáveis | Fase 4 | NÃO implementado |
| Pipeline de atraso Erlang-2 e histerese assimétrica | Engenharia de Atrasos | Fase 6 | NÃO implementado |
| Multiplicador fiscal dependente de regime | Matriz de Gastos | Fase 6 | NÃO implementado |
| Ciclos viciosos 1, 3, 4 e 6 (inflação, renda média, estagflação, informalidade) e Doença Holandesa (parte do 5) | 6 Ciclos Viciosos | Fase 6 | NÃO implementado |
| Tributos: IR progressivo, IVA, imposto corporativo, LVT, grandes fortunas | Matriz de Tributos | Fase 6 | NÃO implementado |
| Gastos: transferências (Gtrans), consumo público (Gcons), saúde (Ghealth), seguro-desemprego, subsídios a indústria e energia | Matriz de Gastos | Fase 6 | NÃO implementado |
| Regulação: salário mínimo, EPL, encargos, sindicatos, juros de política, controles de capital, fiscalização digital | Matriz de Regulações | Fase 6 | NÃO implementado |

Ficam na **3c**: crédito, desemprego aberto (com ele, a revolta de jovens sem trabalho), Gini dinâmico, conta externa, reservas, IR cedular, emprestador de última instância, padrão-ouro, crise bancária e parada súbita (resto do ciclo 5).

## Doc 3 — Sociedade

| Item | Seção do doc | Vai para | Situação |
|---|---|---|---|
| Valores por coorte (SEC, EVI, fosso geracional) | §5 | Fase 4 | NÃO implementado |
| Censura. O estado observado da 3b usa só legibilidade e cadastro | §5 | Fase 4 | NÃO implementado |
| Risco de guerra civil pela polarização étnica. A 3b calcula o RQ, mas ele só aparece na tela | §2 | Fase 4 | NÃO implementado |
| Secessão e mudança de dono de província. A revolta regional da 3b não mexe no mapa | §2 | Fase 5 | NÃO implementado |
| Revogar a autonomia regional | §2 | Fase 4 | NÃO implementado |
| Educação feminina separada na fecundidade | §1 | Fase 6 | NÃO implementado |
| Polarização afetiva e clivagens cruzadas | §2 | Fase 4 | NÃO implementado |
| Capital social, criminalidade e histerese de choques | §3 | Fase 4 | NÃO implementado |
| Migração internacional, diásporas e brain drain. A 3b traz só a migração interna (Todaro) | §4 | Fase 5 | NÃO implementado |
| Baixa fecundidade, eleitor mediano, moradia, voto populista, mídia digital | §1, §2, §4, §5 | Fase 6 | NÃO implementado |

## Doc 5 — Stress político Ψ

| Item | Vai para | Situação |
|---|---|---|
| Ψ zera sem dívida. O componente do Estado (SFD) é serviço da dívida ÷ receita × desconfiança, e Ψ é a média geométrica dos três (`docs/pesquisa/equacoes/psi.md`). Quem quita a dívida fica quase imune a motim e revolução, mesmo com salário baixo e grupos desleais. Medido na 3b, em 30 sementes: 38% dos soberanos com Ψ = 0 em 1850 e 36% em 1870, quase todos com dívida zero. Já era assim na 3a. Corrigir junto com crédito e dívida, e recalibrar motim e 1789, que já subiram na 3b | Fase 3c | NÃO corrigido |

## Doc 9 B2 — Industrialização

| Item | Vai para | Situação |
|---|---|---|
| Fechar portos, atraso militar de quem não se industrializa, retaliação a tarifas | Fase 5 | NÃO implementado |
| Crédito e capital próprio da indústria. Na 3a, θ cresce só pelo retorno das máquinas | Fase 3c | NÃO implementado |

## Isenções transitórias do D1

Em 1850 e 1870, a regra é no máximo **1 indicador fora entre 8**, e não 2 entre 10 (`src/engine/d1.ts`).

| Isenção | Por quê | Termina em |
|---|---|---|
| `democracy` aparece sem contar | nenhum sistema democratiza países | Fase 4 |
| `colonial` aparece sem contar | nenhum sistema cria ou perde colônias | Fase 5 |
