# Equações — transição socialista e economia sem dinheiro (doc 8, Fase 8)

**Implementado na 8a**, com os números do motor em `transicao-8a.md`. Isto é o resumo da fonte. Ficaram de fora o valor-trabalho por bem, a razão $P/V$ e os índices de Beer: pedem vários produtos, e o motor tem um só. Onde a imagem está cortada, o que vem entre colchetes é a definição usual, não a fonte.

## Quatro fases e duas saídas

| Passagem | Economia | Técnica | Política |
|---|---|---|---|
| 0 → 1 Ruptura | Reservas ou abastecimento alternativo; reforma agrária que mantém o excedente | Cadastro, transporte e energia básicos | Hegemonia para estatizar bancos e setores-chave |
| 1 → 2 Plano com moeda passiva | ≥ 75% do crédito e dos setores estratégicos; preços indústria/campo longe de 3:1; monopólio do comércio exterior | Estatística nacional | Sabotagem contida; técnicos repostos |
| 2 → 3 Vales-trabalho | 100% dos pisos DLS; EROI ≥ 7:1–10:1 | Rede nacional em tempo real; matriz insumo-produto | Vencer o veto dos ministérios; votar o orçamento social |
| 3 → 4 Sem dinheiro | Oferta acima da saturação ($Q \ge Q_{sat}$) na maioria dos bens | Automação ampla, sensores | Trabalho voluntário; conselhos científicos |

- **Pular fase:** abolir moeda cedo dispara "Comunismo de Guerra" (indústria −60% ou pior) e recuo para a saída B.
- **Saída A, socialismo de mercado (Iugoslávia):** empresas autogeridas e crédito local. Risco: menos emprego, pouco investimento longo, dívida externa.
- **Saída B, preço duplo (NEP, China 1978):** cota ao preço do plano e excedente ao de mercado. Mede $(Q_{total} - Cota)/Q_{total}$; se passa do limiar e privatiza, vira capitalismo de Estado.
- **Colapso da Fase 1:** reservas zero, hiperinflação e perda da coalizão. **Da Fase 2:** abrir a passagem do dinheiro contábil para o papel-moeda com preços congelados (URSS 1988–91).

## Plano

| O quê | Equação | Uso no jogo |
|---|---|---|
| Leontief | $\mathbf X = \mathbf{AX} + \mathbf D \Rightarrow \mathbf X = (\mathbf I - \mathbf A)^{-1}\mathbf D$ | Produção bruta que fecha a demanda final |
| Iteração manual (Gosplan) | $\mathbf X^{(k)} = \mathbf{AX}^{(k-1)} + \mathbf D$, com $k \in \{1,2\}$ | Fase 2 |
| Erro que sobra | $E^{(k)} = \mathbf A^k E^{(0)}$ | Cai à metade por rodada; vira falta de insumo |
| Harmony | $x_p = (o_p - g_p)/g_p$; $H = \tfrac12 x_p$ se $x_p > 0$, $-x_p^2$ se $x_p \le 0$ | Falta pesa ao quadrado; sobra vale pouco |
| Complexidade | Gauss $O(n^3)$; pontos interiores $O(n^{3{,}5})$; Harmony $O(N\log N)$ ou $O(R\,N\,M)$, $M = n^{0{,}4}$ | Trava técnica da Fase 3 |

Itens cobertos na URSS: 2.000 no Gosplan, ~200.000 nos ministérios, de ~24 milhões. Preço-sombra ecológico (Kantorovich) manda o plano para o produto limpo; valor-trabalho puro manda para o poluente.

## Trabalho como conta

| O quê | Equação |
|---|---|
| Valor-trabalho | $\mathbf v = \mathbf l + \mathbf{vA} \Rightarrow \mathbf v = \mathbf l(\mathbf I - \mathbf A)^{-1}$ |
| Identidade (teste do motor) | $\mathbf l\cdot\mathbf X = \mathbf v\cdot\mathbf D$ |
| Sinal de demanda | $P/V$ > 1: produzir mais (sapato 7/6 = 1,17). $P/V$ < 1: menos (pão 1,5/2 = 0,75). No longo prazo, $P_i/V_i \to 1$ |
| Adotar tecnologia | $\frac{d_0 - d_1}{i_1 - i_0} > 1 + R$, com $1 + R = (1+g)(1+b)$ |
| O mesmo sob capitalismo | troca $1+R$ por $H/W$; $H/W - 1$ é a taxa de mais-valia |
| Orçamento de trabalho | $L_{total} = L_{consumo} + L_{reposição} + L_{expansão} + L_{UBS} + [\dots]$ |
| Tempo livre (vitória) | $T_{livre} = T_{ativo} - [L_{total}]$, com DLS = 100% |

$d$ = trabalho direto, $i$ = indireto, $g$ = crescimento da força de trabalho, $b$ = progresso que poupa trabalho.

## Índices de Beer (Cybersyn)

$Produtividade = Atualidade/Capacidade$; $Latência = Capacidade/Potencialidade$; $Desempenho = Produtividade \times Latência$.

Atualidade é a produção real, Capacidade o máximo com o que existe, Potencialidade o máximo com investimento. O alerta sobe ao topo só quando a fábrica não resolve no seu prazo.

## Como distribuir cada bem

| Regime | Condição | Risco |
|---|---|---|
| Racionamento | $Q_i < [Q_{min}]$ em bem vital | Mercado negro, até 10 × o preço |
| Vales com $P/V$ | $Q_{min} < Q_i < [Q_{sat}]$ | Custo de contabilidade; desigualdade de quem trabalha menos |
| Acesso livre | $Q_i > [Q_{sat}]$, digital ou infraestrutura | Antes da saturação: filas e desvio |
| Corredor com teto ecológico | Alto impacto ou bem durável ocioso, Fase 4 | Ressentimento, privilégio oculto |

## Medidas no lugar do PIB

| Medida | Valor |
|---|---|
| EROI | [energia entregue / energia gasta]; fração líquida $= 1 - [1/EROI]$. Abaixo de 5:1 o excedente desaba |
| EROI mínimo por serviço | 3:1 transporte, 5:1 carga, 7:1 famílias, 8–9:1 educação, 10–11:1 saúde e indústria |
| Piso DLS por pessoa | 2.084 kcal/dia; 15 m² de moradia; 50 L de água/dia; 15,3 GJ/ano; 8.274 km/ano; 1,6 m² saúde, 2,48 m² educação, 4,7 m² serviços |
| Pegada material | 6 t/ano (3 a 14) |

## Falhas do plano

- **Kornai:** partido único e propriedade estatal → burocracia → orçamento brando → fome de investimento → escassez com sobra ao mesmo tempo. Preço fixo vira fila e troca forçada.
- **Catraca:** a meta de $t$ sai do resultado de $t-1$. O gestor esconde capacidade e pede insumo a mais.
- **Inovação:** baixa; reforma parcial falha (Kosygin 1965: lucro com preço administrado).
- **Segunda economia e favores:** crescem com a escassez.
- **Freios à nomenklatura:** sorteio de conselhos, coordenação negociada (custa tempo de reunião), auditoria pública do algoritmo.

## Choques medidos

| Episódio | Efeito |
|---|---|
| Comunismo de Guerra, 1913–20 | Grande indústria −80%; agricultura −40% |
| Grande Salto, 1958–60 | Grãos −28,5%; carne −75% |
| Cuba 1959–63 | Metade dos médicos saiu |
| Cuba 1990–93, fim do bloco | Petróleo −90%; comércio −80%; PIB −35 a −40%; calorias −31% |
| Chile 1970–73 | +8,5% de PIB no 1º ano; inflação de 22% para 441% com um quarto do gasto emitido |
| Iugoslávia 1965–90 | Desemprego de 6,6 para 16,1%; inflação de 1.000% |
| Fuga de técnicos (genérico) | 30–50% dos especialistas |

Contramedidas, com o custo de cada: substituir importação (perde escala), bloco de escambo (saldo preso), contrabando (ágio de 20–25%), pagar especialista antigo (tensão ideológica), mobilização (desgasta), abertura com moeda dual (racha a sociedade).

## Ordem do turno

1. Orçamento de trabalho, deduções, teto ecológico.
2. Plano com o algoritmo da fase, distorcido pela catraca.
3. Produção física: insumos, EROI, embargo.
4. Distribuição, segunda economia, DLS e tempo livre.
5. Política: nomenklatura, técnicos, avanço ou recuo de fase.
