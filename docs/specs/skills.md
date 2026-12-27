# Mini-spec — Árvores de habilidades (Fase 4c)

Cada uma das 13 famílias do doc 9 (Tabela A4.1) tem 8 nós, tirados do repertório histórico dela. O doc não dá custo nem tamanho de efeito: os números são **design (Politia)**. Os dados estão em `src/engine/content/skills.ts`, e as regras, em `src/engine/systems/skills.ts`.

## Regras

- **Nó é bônus, lei é decreto.** Nenhum nó muda uma lei, cria dívida ou some com um dilema. O que fica quando a família sai do poder é decreto. Um nó com `>decreto` só facilita: o decreto passa sem veto e na metade do prazo, com a mesma trava, o mesmo choque de lealdade e a mesma dívida.
- **Dormência.** Os nós continuam comprados quando a família sai do poder, mas não fazem efeito. Voltam com ela.
- **Pontos.** Em janeiro, a família no poder ganha 1 ponto, mais 0,75 por meta cumprida (2 metas por família). Os pontos são da família, e não do governante.
- **Custo.** 12, 24 e 40 pontos nas camadas 1, 2 e 3. A camada 1 tem 3 nós, a 2 tem 3 e a 3 tem 2. Cada nó das camadas 2 e 3 exige o nó que está na mesma posição da camada de baixo. Com as duas metas cumpridas, o primeiro nó sai em 5 anos e a árvore inteira (188 pontos) em 75.
- **A IA também compra** desde a 8a, da Era 1 em diante, um nó por ano, com os mesmos custos: primeiro o que ajuda o caminho dela, depois o mais barato (regra 28 da IA).
- **As metas só leem o que a tela mostra exato.** Nenhuma usa Ψ, lealdades, polarização ou os números estimados do censo (`REAL`, em `observed.ts`): os pontos de janeiro entregariam o valor que o governo não conhece. O teste perturba todos eles.

## Tamanho dos efeitos

| Chave | Camada 1 / 2 / 3 | O que muda |
|---|---|---|
| `tfp` | 0,0005 / 0,001 / 0,002 | produtividade, por ano (`tick.ts`) |
| `leak` | −0,02 / −0,04 / −0,06 | vazamento de todos os tributos (`state.ts`) |
| `trade` | 0,05 / 0,08 / 0,12 | comércio exterior / PIB, na alfândega e na conta externa (`openness`, `organic.ts`) |
| `rSov` | −0,003 / −0,005 / −0,01 | juro da dívida nova; não passa de 1% para baixo (`state.ts`) |
| `fin` | 0,03 / 0,06 / 0,1 | meta de profundidade bancária (`state.ts`) |
| `iq` | 0,02 / 0,04 / 0,06 | meta de integridade (`state.ts`) |
| `cest` | 0,02 / 0,04 / 0,06 | meta de capacidade do Estado (`state.ts`) |
| `trust` | 0,02 / 0,04 / 0,06 | meta de confiança (`society.ts`) |
| `school` | 0,1 / 0,2 / 0,3 | × efeito do gasto em escolas (`society.ts`) |
| `infra` | 0,1 / 0,2 / 0,3 | × efeito do gasto em canais e ferrovias (`industry.ts`) |
| `irr` | 0,003 / 0,006 / 0,01 | retorno das máquinas (`industry.ts`) |
| `mass` | −0,05 / −0,08 / −0,12 | × mobilização das massas em Ψ (`psi.ts`) |
| `coup` | −0,1 / −0,2 / −0,3 | × risco de golpe, piso de 0,25 (`leaders.ts`) |
| `veto` | −0,15 / −0,25 / −0,4 | × dívida ao negociar um veto, piso de 0,25 (`policy.ts`) |
| `gini` | −0,01 / −0,02 / −0,03 | meta do Gini (`classes.ts`) |
| `+G`, `-G` | ±0,03 / 0,05 / 0,08 | meta de lealdade do grupo G (`groups.ts`) |
| `>decreto` | — | sem veto e metade do prazo (`policy.ts`) |

## Catálogo

### Liberalismo

Metas: liberdades ≥ 0,50 e censura até 30%; guildas e privilégio até 0,30.

| Nó | Camada | Exige | Efeitos |
|---|---|---|---|
| Imprensa livre | 1 | — | `iq`, `+IE` |
| Código civil | 1 | — | `rSov`, `+GC` |
| Liberdade de ofício | 1 | — | `irr`, `>abolishGuilds` |
| Juízes independentes | 2 | Imprensa livre | `iq` |
| Moeda conversível | 2 | Código civil | `fin`, `>adoptGold` |
| Livre comércio | 2 | Liberdade de ofício | `trade`, `-EA` |
| Governo constitucional | 3 | Juízes independentes | `mass`, `>grantConstitution` |
| Laissez-faire | 3 | Moeda conversível | `tfp`, `irr`, `-SIN` |

### Conservadorismo

Metas: coroa hereditária ou tutela clerical ≥ 0,40; dívida até 40% do PIB.

| Nó | Camada | Exige | Efeitos |
|---|---|---|---|
| Trono e altar | 1 | — | `mass`, `+IR` |
| Proteção à lavoura | 1 | — | `leak`, `+EA` |
| Ordem pública | 1 | — | `coup`, `-IE` |
| Caridade paroquial | 2 | Trono e altar | `trust`, `mass` |
| Reforma pelo alto | 2 | Proteção à lavoura | `veto`, `>abolishSerfdom` |
| Nobreza de farda | 2 | Ordem pública | `+FA` |
| Legitimidade dinástica | 3 | Caridade paroquial | `coup`, `trust` |
| Prudência fiscal | 3 | Reforma pelo alto | `rSov`, `cest` |

### Nacionalismo

Metas: escolas ≥ 0,2% do PIB; exército ≥ 3% do PIB ou guerra.

| Nó | Camada | Exige | Efeitos |
|---|---|---|---|
| Escola nacional | 1 | — | `school`, `-GER` |
| Culto cívico | 1 | — | `trust`, `+IE` |
| Tarifa nacional | 1 | — | `cest`, `irr` |
| Escolas normais | 2 | Escola nacional | `school`, `cest` |
| Nação em armas | 2 | Culto cívico | `+FA`, `coup` |
| Ferrovias nacionais | 2 | Tarifa nacional | `infra`, `+GC` |
| Unidade nacional | 3 | Escolas normais | `mass`, `cest` |
| Soberania econômica | 3 | Nação em armas | `tfp`, `irr` |

### Socialismo

Metas: indústria ≥ 15% do trabalho; IR ≥ 5%.

| Nó | Camada | Exige | Efeitos |
|---|---|---|---|
| Sindicatos legais | 1 | — | `+SIN`, `-GC` |
| Cooperativas | 1 | — | `trust`, `gini` |
| Alfabetização operária | 1 | — | `school`, `+IE` |
| Jornada de trabalho | 2 | Sindicatos legais | `mass`, `+SIN` |
| Cobrança progressiva | 2 | Cooperativas | `leak`, `gini` |
| Inspeção de fábricas | 2 | Alfabetização operária | `iq`, `cest` |
| Previdência operária | 3 | Jornada de trabalho | `mass`, `gini` |
| Serviços públicos | 3 | Cobrança progressiva | `cest`, `tfp`, `-GC` |

### Anarquismo

Metas: exército até 1,5% do PIB e censura até 20%; autonomia regional ou privilégio até 0,20.

| Nó | Camada | Exige | Efeitos |
|---|---|---|---|
| Ajuda mútua | 1 | — | `trust`, `mass` |
| Ação direta | 1 | — | `+SIN`, `-GC` |
| Escola moderna | 1 | — | `school`, `-IR` |
| Comunas livres | 2 | Ajuda mútua | `+GER`, `>autonomy` |
| Milícias populares | 2 | Ação direta | `coup`, `-FA` |
| Ateneus | 2 | Escola moderna | `+IE`, `trust` |
| Confederação | 3 | Comunas livres | `trust`, `gini` |
| Autogestão | 3 | Milícias populares | `tfp`, `+SIN` |

### Social-Democracia

Metas: democracia e IR ≥ 5%; escolas ≥ 0,3% do PIB.

| Nó | Camada | Exige | Efeitos |
|---|---|---|---|
| Negociação tripartite | 1 | — | `+SIN`, `+GC` |
| Escola gratuita | 1 | — | `school`, `+IE` |
| Serviço por mérito | 1 | — | `iq`, `>civilService` |
| Seguro social | 2 | Negociação tripartite | `mass`, `gini` |
| Universidade aberta | 2 | Escola gratuita | `tfp`, `school` |
| Orçamento anticíclico | 2 | Serviço por mérito | `rSov`, `cest` |
| Bem-estar universal | 3 | Seguro social | `mass`, `trust`, `gini` |
| Pacto nórdico | 3 | Universidade aberta | `tfp`, `veto` |

### Democracia Cristã

Metas: democracia; autonomia regional ou escolas ≥ 0,2% do PIB.

| Nó | Camada | Exige | Efeitos |
|---|---|---|---|
| Subsidiariedade | 1 | — | `trust`, `+GER` |
| Sindicatos confessionais | 1 | — | `+SIN`, `+IR` |
| Salário-família | 1 | — | `mass` |
| Fundos regionais | 2 | Subsidiariedade | `infra`, `>autonomy` |
| Economia social | 2 | Sindicatos confessionais | `tfp`, `gini` |
| Previdência contributiva | 2 | Salário-família | `mass`, `rSov` |
| Grande coalizão | 3 | Fundos regionais | `veto`, `trust` |
| Mercado comum | 3 | Economia social | `trade`, `tfp` |

### Comunismo Leninista

Metas: estado de partido único; indústria ≥ 20% do trabalho.

| Nó | Camada | Exige | Efeitos |
|---|---|---|---|
| Partido de vanguarda | 1 | — | `coup`, `+BUR` |
| Campanha de alfabetização | 1 | — | `school` |
| Terra aos camponeses | 1 | — | `mass`, `>taxPrivileged` |
| Escola de quadros | 2 | Partido de vanguarda | `cest`, `+BUR` |
| Indústria pesada | 2 | Campanha de alfabetização | `irr`, `infra` |
| Coletivização | 2 | Terra aos camponeses | `leak`, `-EA` |
| Comissão do Plano | 3 | Escola de quadros | `cest`, `>centralPlanning` |
| Mobilização total | 3 | Indústria pesada | `tfp`, `-IE` |

### Fascismo

Metas: exército ≥ 5% do PIB; censura ≥ 60%.

| Nó | Camada | Exige | Efeitos |
|---|---|---|---|
| Corporações | 1 | — | `+GC`, `-SIN` |
| Propaganda | 1 | — | `mass`, `-IE` |
| Autarquia | 1 | — | `irr` |
| Carta do trabalho | 2 | Corporações | `mass`, `+SIN` |
| Milícia do partido | 2 | Propaganda | `coup`, `-FA` |
| Grandes obras | 2 | Autarquia | `infra`, `+SIN` |
| Estado total | 3 | Carta do trabalho | `cest`, `mass` |
| Economia de guerra | 3 | Milícia do partido | `irr`, `+FA` |

### Desenvolvimentismo

Metas: indústria nascente ou indústria ≥ 15% do trabalho; canais e estradas ≥ 1% do PIB.

| Nó | Camada | Exige | Efeitos |
|---|---|---|---|
| Banco de fomento | 1 | — | `fin`, `+GC` |
| Tarifa seletiva | 1 | — | `cest`, `irr` |
| Escolas técnicas | 1 | — | `school`, `+IE` |
| Insumos básicos | 2 | Banco de fomento | `infra`, `irr` |
| Metas de exportação | 2 | Tarifa seletiva | `trade`, `tfp` |
| Burocracia econômica | 2 | Escolas técnicas | `cest`, `iq` |
| Alcançar a fronteira | 3 | Insumos básicos | `tfp`, `irr` |
| Aliança produtiva | 3 | Metas de exportação | `veto`, `+GC` |

### Neoliberalismo

Metas: dívida até 50% do PIB; alfândega até 15%.

| Nó | Camada | Exige | Efeitos |
|---|---|---|---|
| Austeridade | 1 | — | `rSov`, `-SIN` |
| Desregulamentação | 1 | — | `irr`, `>abolishGuilds` |
| Abertura | 1 | — | `trade`, `-EA` |
| Banco central independente | 2 | Austeridade | `rSov`, `fin` |
| Trabalho flexível | 2 | Desregulamentação | `irr`, `-SIN` |
| Concorrência | 2 | Abertura | `iq`, `trade` |
| Finanças globais | 3 | Banco central independente | `fin`, `rSov` |
| Privatização | 3 | Trabalho flexível | `tfp`, `-BUR` |

### Ecologismo

Metas: democracia; escolas ≥ 0,4% do PIB.

| Nó | Camada | Exige | Efeitos |
|---|---|---|---|
| Associações cívicas | 1 | — | `trust`, `+IE` |
| Educação ambiental | 1 | — | `school`, `trust` |
| Transporte público | 1 | — | `infra`, `+SIN` |
| Bens comuns | 2 | Associações cívicas | `gini`, `trust` |
| Regulação ambiental | 2 | Educação ambiental | `iq`, `-GC` |
| Economia circular | 2 | Transporte público | `tfp`, `+IE` |
| Democracia local | 3 | Bens comuns | `mass`, `veto` |
| Transição verde | 3 | Regulação ambiental | `tfp`, `infra` |

### Populismo

Metas: participação ≥ 0,30 e personalismo ≥ 0,50; subsídio do pão ligado.

| Nó | Camada | Exige | Efeitos |
|---|---|---|---|
| Linha direta | 1 | — | `mass`, `-IE` |
| Clientela | 1 | — | `+SIN`, `-BUR` |
| Produto nacional | 1 | — | `irr`, `+SIN` |
| Plebiscitos | 2 | Linha direta | `mass`, `>expandSuffrage` |
| Contra os de cima | 2 | Clientela | `+SIN`, `-GC` |
| Auxílio aos pobres | 2 | Produto nacional | `gini`, `mass` |
| Maioria sem freios | 3 | Plebiscitos | `veto`, `coup` |
| Movimento de massas | 3 | Contra os de cima | `mass`, `+SIN` |
