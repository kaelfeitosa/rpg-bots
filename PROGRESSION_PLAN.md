# Planejamento de Sistema de Progressão - Estilo Roguelite

## 1. Tela de Resumo e Distribuição de Experiência (Pós-Partida)

**Como jogador,** quero ver um relatório ao final de cada partida para saber quanta experiência meu exército e meu perfil ganharam.

**Critérios de Aceitação:**
* Quando a partida termina (vitória ou derrota), a tela não reinicia automaticamente.
* Um painel (overlay/modal) aparece sobrepondo o tabuleiro, exibindo o resultado ("Vitória" ou "Derrota").
* O painel lista todas as unidades que faziam parte do meu exército.
* Cada unidade e o meu perfil de jogador recebem uma quantidade fixa de XP (Ex: 100 XP por vitória, 50 XP por derrota).
* A distribuição de XP deve ser visual (ex: barras de progresso animadas enchendo).

---

## 2. Subida de Nível (Level Up) das Unidades

**Como jogador,** quero que minhas unidades fiquem mais fortes à medida que participam de batalhas para que eu sinta que meu exército está evoluindo.

**Critérios de Aceitação:**
* Se a barra de XP de uma unidade chegar ao máximo no relatório pós-partida, ela sobe de nível (Ex: Lvl 1 para Lvl 2).
* Ao subir de nível, a unidade recebe um aumento permanente em seus atributos base (Ex: +1 Ataque, +2 Vida Máxima).
* O relatório pós-partida deve destacar visualmente as unidades que subiram de nível e exibir seus novos atributos.
* A experiência excedente deve transbordar para a barra do próximo nível.

---

## 3. Desbloqueio de Habilidades das Unidades

**Como jogador,** quero que minhas unidades de nível alto desbloqueiem habilidades passivas para criar novas estratégias e recompensar meu investimento nelas.

**Critérios de Aceitação:**
* Quando uma unidade atinge um marco de nível (Ex: Nível 3), ela desbloqueia uma habilidade passiva.
* A habilidade desbloqueada (Ex: "Vampirismo" - recupera 1 de Vida ao atacar) deve ser exibida no relatório de Level Up.
* A habilidade deve funcionar automaticamente durante o combate nas próximas partidas (Ex: se uma unidade com Vampirismo atacar, seu HP é curado no final do ataque, desde que não ultrapasse sua Vida Máxima).

---

## 4. Persistência de Exército entre Partidas

**Como jogador,** quero começar a próxima partida com minhas unidades mantendo os níveis, atributos e habilidades adquiridos, para que a progressão faça sentido.

**Critérios de Aceitação:**
* O botão de "Reiniciar" no relatório pós-partida (ou no Header) deve mudar de contexto para "Próxima Batalha" (se eu ganhei) ou "Tentar Novamente" (se eu perdi).
* Ao iniciar uma nova partida, meu esquadrão no "Banco de Unidades" (Bench) deve ser criado utilizando os atributos evoluídos (Ataque, Vida Máxima e Habilidades) salvos no meu progresso.
* O progresso deve ser mantido mesmo se eu perder a partida (estilo Roguelite).

---

## 5. Subida de Nível do Jogador (Opcional/Futuro)

**Como jogador,** quero que meu próprio perfil suba de nível para desbloquear bônus globais para todo o exército.

**Critérios de Aceitação:**
* Assim como as unidades, o perfil do Jogador 1 tem uma barra de XP que enche no relatório pós-partida.
* Ao subir de nível, o jogador desbloqueia uma habilidade passiva global (Ex: "Todos os Soldados começam com +1 de HP").
* Esse bônus deve ser aplicado a todas as unidades correspondentes no início de cada nova partida.