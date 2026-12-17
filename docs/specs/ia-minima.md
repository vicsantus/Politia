# Mini-spec — IA mínima dos países (Fase 2)

PLANO5 §6.2: os docs descrevem como o sistema reage, não como a IA decide. Esta é a versão mínima, antes da Fase 2. A completa (alianças, guerra, colônias, blocos) vem antes da Fase 5.

## Escopo

- Decide por todo país soberano que não é o do jogador. No `tools/sim.ts`, decide por todos.
- Colônias e fronteiras não decidem na Fase 2: mantêm as alíquotas iniciais.
- Usa as mesmas alavancas e decretos do jogador (`content/levers.ts`), com as mesmas travas do `unlock.ts`. Nenhum atalho exclusivo da IA.
- Usa o `rng` do estado, em ordem de `id`, para manter o determinismo.

## Quando decide

- **Alavancas:** uma vez por ano, em janeiro, depois da economia.
- **Crises (2b):** no mês em que a crise abre.

## Como decide

1. **Alvo por arquétipo.** Cada arquétipo tem um vetor-alvo de alíquotas e gastos: as alíquotas iniciais do gerador, ancoradas na B5.1. Em 1771, todos os países têm Conservadorismo como ideologia (A4), então o alvo não varia por ideologia na Fase 2.
2. **Passo lento.** Cada alavanca anda no máximo 1 p.p. por ano rumo ao alvo, o mesmo passo do jogador.
3. **Correção fiscal.** Se o serviço da dívida passar de 35% da receita, ou se o déficit passar de 2% do PIB:
   - sobe a alavanca de receita com menor vazamento ainda abaixo do teto;
   - se não houver, corta o exército até o piso do arquétipo.
   - Não corta o exército se a FA estiver abaixo do limiar crítico (2b).
4. **Correção de subsistência.** Se $WR < 1{,}0$ depois de uma quebra de safra, liga o subsídio do pão. Desliga quando $WR \ge 1{,}1$.
5. **Pressão dos grupos (2b).** O grupo mais insatisfeito abaixo do limiar de radicalização tem sua alavanca de maior peso aliviada em 1 p.p.: dízimo para IR, exército para FA, imposto sobre a terra para EA, excise para SIN. A FA tem prioridade quando sua lealdade fica abaixo de 0,45, por causa do gatilho da 1789.
6. **Decretos.** Promulga um decreto só se o pré-requisito estiver cumprido e:
   - consolidar a dívida, se o serviço passar de 30% da receita;
   - banco central, com dívida consolidada e $B_{\text{fin}} > 0{,}40$;
   - cadastro: sobe $I_{\text{cad}}$ até 0,3% do PIB se $K_{\text{cad}} < 0{,}40$ e houver superávit.
   - Nunca abole guildas nem tributa nobreza e clero na Fase 2. Isso fica para a IA ideológica da Fase 4.
7. **Crises (2b).** Escolhe a opção de menor custo para o grupo mais forte da coalizão dominante (B3.1). Desempata pelo `rng`.

## Fora do escopo

Diplomacia, guerra, colônias, ideologia e skills.
