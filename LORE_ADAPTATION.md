# Adaptação de Termos do Jogo para o Universo Cyberpunk (Red City)

Esta é a tabela de "De -> Para" que orientará a refatoração e implementação das mecânicas, garantindo que o design narrativo acompanhe a evolução do jogador (o princípio ensinado pelo caso Skyrim).

---

## 1. Identidade e Facções (Prioridade Máxima)
A mudança estética mais rápida que transforma a cara do jogo imediatamente.

| Termo Atual no Código (`gameConstants.js`) | Termo Adaptado (Lore) | Descrição Narrativa | Cores UI |
| :--- | :--- | :--- | :--- |
| **Player 1 / Jogador 1** | **Luís (Oficina da Base)** | O mecânico do submundo que monta robôs com sucata. | Ferrugem, Laranja, Marrom, Amarelo |
| **Player 2 / IA Tática** | **Konzy (Cyberspace League)** | O antagonista rico e analítico; ou genéricos robôs corporativos de elite. | Branco Puro, Ciano, Neon Azul/Roxo |
| **Neutral / Obstáculo** | **Barricada / Sucata Pesada** | Entulhos nas vielas ou estruturas de metal da arena clandestina. | Cinza Sujo, Preto |
| **Soldier (Unidade Básica)** | **Scrapper (Sucateiro)** | Robôs leves montados de restos da Cidade Baixa. | Laranja Escuro / Ocre |
| **Tank (Unidade Defensiva)** | **Heavy-Duty (Industrial)** | Máquinas robustas de carga convertidas para lutas brutais. | Marrom / Cinza Escuro |
| **Scout (Unidade Rápida)** | **Striker (Urbano)** | Robôs velozes com motores de motocicletas antigas. | Amarelo Queimado |
| **Lancer (Unidade Perfurante)** | **Apex / Corporativo** | Peças roubadas ou robôs descartados de segurança corporativa. | Azul Metálico Desgastado |
| **Unidade Especial (Herói)** | **Ratchet / Bolt** | O robô parceiro de Luís. Começa fraco, mas escala mais rápido que os outros. | Amarelo / Dourado |

---

## 2. Atributos Básicos e Interface de Combate
Mudança nas siglas e nomes na tela do jogo para imersão em mecânica.

| Termo Atual no Jogo | Termo Adaptado (Lore) | Descrição Narrativa |
| :--- | :--- | :--- |
| **HP (Health Points)** | **Integridade / Chassi (CH)** | O quão amassada e resistente a lataria do robô ainda está. |
| **ATK (Attack Power)** | **Torque / Impacto (IQ)** | A força motriz dos golpes mecânicos do robô. |
| **Insertion Phase** | **Fase de Implantação** | O momento em que Luís liga a bateria e manda o robô pra arena. |
| **Action Phase** | **Protocolo de Combate** | O robô executando comandos de movimento e ataque. |
| **Battle Event (Attack/Move)** | **Telemetria de Luta** | Os dados processados pela máquina durante a troca de golpes. |
| **Combat Log** | **Terminal de Diagnóstico** | Um monitor antigo de tubo verde com os dados fluindo. |
| **Turno** | **Ciclo de Processamento** | O tempo de raciocínio das máquinas antes de agir. |

---

## 3. Sistema de Progressão (Roguelite / Pós-Partida)
Os novos termos do sistema planejado no arquivo `PROGRESSION_PLAN.md`.

| Termo de Progressão Planejado | Termo Adaptado (Lore) | Descrição Narrativa |
| :--- | :--- | :--- |
| **Experiência (XP)** | **Sucata / Dados Táticos** | Luís coleta peças caídas e baixa o registro do oponente derrotado. |
| **Level (Lvl 1, Lvl 2...)** | **Versão do Sistema (v1.0, v2.0...)** | Luís passa a noite soldando peças melhores no robô. |
| **Level Up** | **Upgrade de Chassi** | Aumenta permanentemente o Torque (ATK) e a Integridade (HP). |
| **HP Max (Recuperação)** | **Reparo Completo** | Soldar as peças quebradas e recarregar baterias a 100%. |
| **Habilidade (Skill)** | **Módulo / Protocolo** | Habilidades que Luís programa no núcleo dos robôs. |
| **Vampirismo (Habilidade)** | **Sifão de Energia** | Robô drena bateria do oponente ao causar dano, restaurando a própria Integridade. |
| **Ação Extra (Habilidade)** | **Overdrive** | Superaquecimento controlado que permite agir duas vezes ao derrotar um inimigo. |
| **Level do Jogador (Perfil)** | **Reputação nas Ruas / Rank** | O quão famoso Luís é na Cyberspace League (atraindo peças melhores/patrocinadores). |

---

## 4. Design Narrativo - Reatividade do Mundo (A Lição de Skyrim)

Para que o mundo reaja à jornada de Luís, o Terminal de Diagnóstico (*Combat Log*) exibirá mensagens da Inteligência Artificial (e de Konzy) baseadas na **Versão do Sistema** dos robôs do jogador, demonstrando respeito ou desdém.

*   **Luta Inicial (Contra capangas/robôs genéricos - Jogador Rank Baixo):**
    *   *Log do Inimigo:* "Alvo detectado: Sucata. Probabilidade de vitória: 99.8%."
*   **Se Luís usa uma unidade padrão nível 1 contra Konzy:**
    *   *Konzy:* "Máquinas de esteira. Funcionais, mas previsíveis. Não perca nosso tempo."
*   **Se Ratchet/Bolt (Unidade Herói v3.0+) destrói uma Unidade de Elite:**
    *   *Konzy:* "Impressionante... essa sucata tem uma taxa de resposta de servos superior aos modelos de fábrica que eu conheço. Faria diferente no motor primário, mas... bom trabalho, garoto."
*   **Quando Luís sobe de Rank na Liga (Level Up do Jogador):**
    *   *Sistema:* "Aviso: Nível de Ameaça atualizado. Corporações agora monitoram os dados da sua oficina."