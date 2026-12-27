# Índice das equações

**Comece por aqui.** Abra só o arquivo do assunto. Os docs completos (`docs/pesquisa/docN-*.md`) têm de 80 a 240 mil caracteres cada: use `grep` neles, não leia inteiros.

Nenhuma fórmula precisa mais ser lida em imagem. Os 9 docs já trazem o LaTeX no lugar.

## O que falta implementar

| Arquivo | Assunto | Fase | Fonte |
|---|---|---|---|
| `hegemonia-doc6.md`, `choques-doc4.md` | Petrodólar, refino, patentes, arbitragem, minerais e água | 8c | docs 4 e 6 |

Quatro resumos de fonte foram usados na Fase 6 e ainda têm sobras, listadas em `adiado.md`: `macro-doc1.md`, `choques-doc4.md`, `sociedade-doc3.md` e `politica-doc2.md`. O `mundo1950-c.md` é a fonte do cenário de 1950, já inteira no motor.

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
| `eras-6a.md` | Eras 3 a 6, adaptações, transição demográfica, conferência, descolonização | 6a |
| `moeda-6b.md` | Inflação, juro, câmbio, Bretton Woods, impostos, gasto social e trabalho | 6b |
| `blocos-6c.md` | Guerra Fria, armas nucleares, ajuda, guerras por procuração e FMI | 6c |
| `moderna-6d.md` | Petróleo, modelos de desenvolvimento, eleições, sociedade moderna, crises novas e legado | 6d |
| `transicao-8a.md` | Quatro fases e duas saídas do socialismo, COMECON, lições da IA (fonte: `socialismo-doc8.md`) | 8a |
| `mundo1950.md` | Gerador de 1950, FMI por decreto e calote negociado | 7 |

## Docs sem equação para passar

- **Doc 5** (26 crises históricas e eras de Perez): só tem Ψ, já em `psi.md`. O resto é texto e tabela, seções 2 e 3 do doc.
- **Doc 6** (hegemonia): sem fórmula nem imagem.
- **Doc 7** (Estado mínimo, Fase 8b): só texto e 4 gráficos.

## Mapa das imagens

`imagens.tsv` liga cada uma das 575 imagens (`doc/número`) ao seu LaTeX. O conversor (`npm run docs`) lê esse arquivo. Para corrigir uma fórmula, mude ali e rode o conversor.

- `\dots` no fim: a fórmula está cortada na imagem do original. O número não existe em lugar nenhum; quem implementar escolhe e marca como design.
- 35 imagens são gráficos ou diagramas. Os docs mostram só o título: `[Figura docN/imageN: …]`. Os números de quatro deles estão nos resumos: três do doc 1, em `macro-doc1.md`, e um do doc 9, em `mundo1950-c.md`.
- Nos docs, `[123]` depois de um número é citação.
