# Prompt do deep search: gente e influência dos grupos de interesse

Salve o resultado em `docs/game-politica/`, como o doc 10. O que ele destrava está em `docs/specs/adiado.md`, na seção "Grupos de interesse".

```text
Sou autor de um simulador político procedural que vai de 1771 a 2025, com países fictícios e passo mensal. Cada país tem 8 grupos de interesse: Forças Armadas, grande capital, trabalhadores urbanos, elite agrária, burocracia estatal, Igreja/clero, intelectuais e imprensa, e regiões/minorias. Hoje cada grupo só tem peso político e lealdade. Quero acrescentar QUANTA GENTE há em cada grupo e COMO as pessoas passam de um grupo a outro.

Preciso de números, faixas, equações e casos históricos, não de teoria geral. Quando não houver dado, escreva "não encontrado" em vez de estimar. Separe sempre: medido, estimado por historiadores, e sugestão sua.

1. TAMANHO DE CADA GRUPO
Tabela com a % da população adulta (diga se for população ativa) em 1771, 1850, 1900, 1950, 1990 e 2020, para 4 tipos de país: monarquia agrária, potência industrial, colônia ou ex-colônia, e país socialista.
- Militares: em paz e em guerra.
- Grande capital: donos de grandes empresas e bancos.
- Trabalhadores urbanos: total e sindicalizados.
- Elite agrária: grandes proprietários, separados dos camponeses. Inclua a % da terra que controlam.
- Servidores públicos.
- Clero, e também % de fiéis praticantes.
- Intelectuais: ensino superior, estudantes, professores e imprensa.
- Qual é o mínimo histórico de cada grupo? Algum já chegou a zero de verdade? O que existia no lugar?

2. DO TAMANHO À INFLUÊNCIA
- Como tamanho, renda e organização viram peso político (Olson, Lindblom e trabalhos empíricos). Quero uma fórmula utilizável.
- Casos de grupo pequeno com influência grande, com números: bancada ruralista no Brasil, lobby agrícola nos EUA, na França e no Japão, Igreja na Polônia e no Brasil. Para cada um: % da população, % do PIB e uma medida de influência (% das cadeiras, subsídio, vetos).
- Existe um piso de influência que um grupo não perde?

3. ELITE QUE SAI E VÁCUO QUE FICA
Para França 1789-1815, Haiti 1804, México 1910-1940, Rússia 1917-1930, Japão, Coreia do Sul e Taiwan 1945-1953, China 1949-1953, Cuba 1959-1963, Argélia 1962, Angola e Moçambique 1975, e Zimbábue 2000:
- % da elite que fugiu, foi expropriada ou morreu, e em quantos anos.
- Quem ocupou o lugar (camponeses, funcionários do partido, militares, burguesia urbana), em que proporção e em quantos anos.
- O que houve com a produção até a troca se completar.
- Os novos donos apoiaram o governo que lhes deu a terra? Por quanto tempo? Viraram conservadores depois?

4. PASSAGEM ENTRE GRUPOS EM TEMPO NORMAL
- Taxas por ano ou por geração: camponês para operário, operário para servidor ou intelectual, filho de latifundiário para indústria, banco ou Estado.
- Como elites agrárias viraram industriais ou financeiras: Inglaterra, Prússia, cafeicultores de São Paulo.
- Circulação das elites (Pareto, Mosca) e superprodução de elites (Turchin): equações com parâmetros.
- Uma matriz 8x8 plausível de passagem anual entre os grupos, para uma sociedade tradicional e para uma moderna.
- O que acelera e o que trava: escola, privilégio de nascimento, desigualdade, guerra, reforma agrária, partido único.

5. ESQUECIMENTO E CONFORMIDADE
- Quanto dura o ressentimento político de um grupo depois de perder algo: meia-vida em anos ou gerações, com estudos sobre persistência de atitudes.
- O que mantém a memória viva (escola, imprensa, família, religião, monumentos) e o que a apaga.
- Diferença entre aristocracia hereditária e grupos modernos.
- Uso hoje uma meia-vida de 14 anos sem fonte: está plausível?

FORMATO
- Tabelas em Markdown e equações em LaTeX, em texto e não em imagem.
- Defina cada símbolo, com unidade e faixa.
- Fonte numerada em cada número, com link.
- No fim, uma tabela-resumo: parâmetro, valor sugerido, faixa, fonte e grau de confiança.
```
