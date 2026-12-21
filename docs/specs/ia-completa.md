# Mini-spec — IA completa: diplomacia (Fase 5a)

Continua `ia-minima.md` (regras 1 a 13), que segue valendo. Equações e travas: `docs/pesquisa/equacoes/geopolitica-doc4.md`. Código: `src/engine/systems/ai.ts`. Guerra e paz entram na 5b; colônias, na 5c. As chances são design.

## Princípios

- Usa `canDip`, `accepts` e `doDip`, as mesmas funções do jogador. Nenhum atalho exclusivo.
- **Nunca propõe aliança nem acordo ao jogador.** Pode romper, rivalizar, sancionar e agir em segredo contra ele.
- Decide uma vez por ano, em janeiro, em ordem de `id` e com o `rng` do estado.

## Regras

14. **Bancos centrais modernos.** Com `mach` > 0,15, consolida a dívida com chance de 14% por ano mesmo sem aperto, e soma $0{,}04\,\min(1{,}5;\ \sqrt{mach})$ à chance de fundar o banco central (0,7% na Era 0 e 2% depois).

15. **Portos, propaganda e comércio.**
    - Fecha os portos com 1,5% de chance por ano só a autocracia rural (Lib < 0,18, Leg < 0,25, indústria < 5%, abertura ≤ 0,14), com serviço < 25% e sem déficit, quando já existe um país industrial (θ ≥ 0,15). Reabre com Lib ≥ 0,35, na Era 1 ou com serviço > 45%.
    - Propaganda: sobe 1 passo por ano com serviço < 18%, superávit ≥ 0,5% do PIB e crédito, até 0,4% do PIB (0,6% para potência não conservadora com 6% ou mais do poder mundial). Desce com serviço > 30% ou déficit > 1,5%.
    - Acordo de comércio: até 3, com chance de 6% por ano, com quem vale 2% ou mais do seu PIB e aceitaria. O parceiro ainda exige 4%.
    - Tarifa agressiva de um parceiro de 5% ou mais do PIB soma 0,12 de hostilidade por ano. Baixada a tarifa, a sanção de retaliação cai.
    - Uma tarifa agressiva vira a crise `tradeWar` com 30% de chance por ano. O jogador sempre recebe a carta. Na crise, a família aberta recua; a linha-dura ou o mercantilista (Merc ≥ 0,60) retalia; os demais absorvem.
    - Refugiados: a família aberta acolhe; a linha-dura e quem tem Lib < 0,25 fecham a fronteira; os demais recolhem os refugiados em campos.

16. **Balanceamento (Walt).**
    - Rivaliza com quem mais ameaça, com ameaça ≥ 0,62, menos de 2 rivais e chance de 18%.
    - Encerra a rivalidade entre democracias, ou com ameaça < 0,38 e hostilidade < 0,12.
    - Alia-se, com ameaça ≥ 0,62, menos de 2 alianças e chance de 6%, a quem teme o mesmo inimigo. Entre os candidatos, escolhe o mais ameaçado por ele, e não o de menor `id`.
    - Rompe com distância ideológica ≥ 0,22, com hostilidade ≥ 0,25, ou com 10% de chance por ano depois de 15 anos sem inimigo comum.
    - As 5 maiores potências sancionam um rival de outra ideologia (distância ≥ 0,15, chance de 5%) e, com $C_{\text{est}}$ ≥ 0,45 e serviço < 20%, agem em segredo contra o rival mais ameaçador (2,5%).
    - Levanta a sanção depois de 8 anos se a rivalidade acabou, ou com 15% de chance por ano.

## O que falta

Gasto militar pela corrida armamentista (Collier e Hoeffler), decisão de guerra e paz (A5), resposta a colônias (B4) e alinhamento de bloco (C1).
