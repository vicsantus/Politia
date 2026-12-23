# Índice das equações

**Comece por aqui.** Abra só o arquivo do assunto. Os docs completos (`docs/pesquisa/docN-*.md`) têm de 80 a 240 mil caracteres cada: use `grep` neles, não leia inteiros.

Nenhuma fórmula precisa mais ser lida em imagem. Os 9 docs já trazem o LaTeX no lugar.

## O que falta implementar

| Arquivo | Assunto | Fase | Fonte |
|---|---|---|---|
| `macro-doc1.md` | Inflação, juro, câmbio, dívida, multiplicador, tributos, gastos, regulação, ciclos viciosos | 6 | doc 1 |
| `choques-doc4.md` | Maldição dos recursos, reservas, choques externos, FMI, corrida armamentista | 6 | doc 4 |
| `sociedade-doc3.md` | Baixa fecundidade, idosos, moradia, populismo, nativismo, internet | 6 | doc 3 |
| `politica-doc2.md` | Eleições, execução de leis, corrupção, golpe, revolta | 6 | doc 2 |
| `mundo1950-c.md` | Regimes monetários, IVA e IR, nuclear, Guerra Fria, descolonização, modelos de 1950, gerador de 1950, faixas do D1 até 2025 | 6 e 7 | doc 9 A1, A2, A5, C, D1 |
| `socialismo-doc8.md` | Quatro fases, plano, vales-trabalho, EROI, falhas do plano | 8 | doc 8 |

Leia também `docs/specs/adiado.md`, que diz o que cada fase deixou para trás.

## O que já está no motor

| Arquivo | Assunto | Fatia |
|---|---|---|
| `mundo1771.md` | Gerador de 1771 | 1 |
| `economia-era0.md` | Economia orgânica, moeda metálica, crédito soberano | 2a |
| `fiscal-a1.md` | Tributos, cadastro, legibilidade, contrabando | 2a |
| `classes-a3.md` | Renda, 4 classes, Markov, Gini | 2a, 3c |
| `psi.md` | Stress político Ψ | 2a |
| `crises-era0.md` | Todas as crises: gatilho, opções, efeitos | 2b a 5c |
| `grupos.md` | 8 grupos: peso, lealdade, coalizão, sabotagem | 2b a 5c |
| `lideres-a6.md` | Líderes, traços, sucessão, riscos | 2b, 4b, 5b |
| `regime-b3.md` | 9 eixos, rótulos, vetos, 1789, transições | 2b, 4b, 4c |
| `industria-b2.md` | Decolagem industrial | 3a |
| `sociedade-3b.md` | Coortes, escola, cidades, povos, estado observado | 3b |
| `sfc-3c.md` | Crédito, desemprego, conta externa, Padrão-Ouro, modo `PLAN` | 3c, 4c |
| `instituicoes-4a.md` | Integridade, confiança, crime, censura, valores | 4a |
| `ideologias-a4.md` | 13 ideologias: força, difusão, viabilidade | 4c |
| `geopolitica-doc4.md` | Comércio, ameaça, pactos, sanções, migração | 5a |
| `guerra-a5.md` | Combate, paz, fronteiras, secessão | 5b |
| `colonias-b4.md` | Tributo, independência, abolição, colônia jogável | 5c |
| `hegemonia-doc6.md` | Ciclo de Arrighi, freios, liga | 5c |

## Docs sem equação para passar

- **Doc 5** (26 crises históricas e eras de Perez): só tem Ψ, já em `psi.md`. O resto é texto e tabela, seções 2 e 3 do doc.
- **Doc 6** (hegemonia): sem fórmula nem imagem.
- **Doc 7** (Estado mínimo, Fase 8): só texto e 4 gráficos.

## Mapa das imagens

`imagens.tsv` liga cada uma das 575 imagens (`doc/número`) ao seu LaTeX. O conversor (`npm run docs`) lê esse arquivo. Para corrigir uma fórmula, mude ali e rode o conversor.

- `\dots` no fim: a fórmula está cortada na imagem do original. O número não existe em lugar nenhum; quem implementar escolhe e marca como design.
- 35 imagens são gráficos ou diagramas. Os docs mostram só o título: `[Figura docN/imageN: …]`. Os números de quatro deles estão nos resumos: três do doc 1, em `macro-doc1.md`, e um do doc 9, em `mundo1950-c.md`.
- Nos docs, `[123]` depois de um número é citação.
