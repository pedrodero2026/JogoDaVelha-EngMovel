# Roteiro do vídeo — Velha Arena (≈ 8 a 10 min)

Dica: grave a tela do computador (Snack + console do Firebase) e a do celular (Expo Go, ou o
emulador "Web/Android" do próprio Snack). Dividam as falas entre os dois integrantes.

---

## 1. Abertura (30 s) — Integrante 1
> "Somos [nomes] e este é o **Velha Arena**, um Jogo da Velha em **React Native com Expo**, com
> persistência remota no **Firebase** (Authentication e Cloud Firestore). O app tem login, cadastro,
> jogo contra o computador, ranking e, como pontuação extra, multiplayer online por turnos."

## 2. Demonstração das funcionalidades (4 min)

### 2.1 Cadastro e login — Integrante 1
- Abrir o app → **Cadastre-se** → preencher **nome, e-mail, senha e confirmação**.
> "Pedimos só os campos necessários: o nome aparece no ranking, e-mail e senha são para a autenticação."
- Mostrar uma validação (senhas diferentes) → depois cadastrar com sucesso → cai na **Home**.
- Sair (ícone no topo) e **entrar** de novo pela tela de login. Mostrar um erro (senha errada).

### 2.2 Jogo contra o computador — Integrante 2
- Home mostra pontos, vitórias, empates e derrotas.
- **Jogar contra o computador** → escolher a dificuldade (Fácil +5 / Médio +10 / Difícil +20).
> "O computador usa o algoritmo **Minimax**, mas em cada nível tem uma chance de errar, então
> sempre é possível vencer. O jogador **só pontua quando ganha do computador**."
- Jogar até **vencer** → mostrar a mensagem "+10 pontos" → voltar e mostrar a pontuação aumentada.
- Mostrar uma derrota ou empate (sem pontos).

### 2.3 Ranking — Integrante 1
- Abrir **Ranking**.
> "O ranking mostra **9 jogadores**: os **4 com pontuação imediatamente superior**, o **jogador
> logado** destacado e os **4 imediatamente inferiores**, com posição, nome e pontuação."
- Se precisar, tocar em **Gerar jogadores de demonstração**.
- Jogar mais uma vitória e voltar ao ranking para mostrar a posição mudando.

### 2.4 Multiplayer (extra) — os dois, em dois aparelhos
- Aparelho A: **Multiplayer online → Criar nova partida** (A é o X).
- Aparelho B (outra conta): em **Partidas disponíveis** → **Entrar** (B é o O).
- Jogar alternando: mostrar que o tabuleiro atualiza sozinho e que um não joga na vez do outro.
- Criar uma **segunda partida** ao mesmo tempo para mostrar as **N partidas** e o aviso "SUA VEZ!".
> "Cada jogada é validada numa **transação** do Firestore: o servidor confere se é a vez do jogador
> e se a casa está livre. A atualização em tempo real usa **onSnapshot**. Vitória online vale +15."

## 3. Projeto de banco de dados (2 min) — Integrante 2
Mostrar no **console do Firebase**:
- **Authentication → Usuários**: os usuários cadastrados.
- **Firestore → Dados**, coleção por coleção:
  - `users` (ID = UID do Auth): `name, email, score, wins, losses, draws, isBot, createdAt`
  - `games`: histórico das partidas contra o computador (`uid, difficulty, result, points, playedAt`)
  - `matches`: partidas multiplayer (`playerX, playerO, players[], board[9], turn, status, winner`)
- **Firestore → Regras**:
> "Só usuários autenticados acessam; cada um só altera o próprio perfil, e numa partida só os
> participantes podem jogar."
- Mostrar a pasta `src/bd` no GitHub (regras, modelo de dados e exportação).
> "O ranking usa consultas com `where('score', '>', minhaPontuação)` ordenadas e limitadas a 4,
> e o mesmo para baixo."

## 4. Arquitetura do código (2 min) — Integrante 1
Mostrar a pasta `src` (no GitHub ou no Snack) seguindo as camadas:
1. **`App.js`**: ponto de entrada; envolve o app com o tema do Paper, o contexto de autenticação e o navegador.
2. **`config/`**: `firebase.js` inicializa o Firebase; `theme.js` define as cores.
3. **`context/AuthContext.js`**: estado global com o usuário logado e o perfil em tempo real.
4. **`navigation/AppNavigator.js`**: decide quais telas aparecem (públicas: login e cadastro;
   privadas: home, jogo, ranking, multiplayer).
5. **`screens/`**: uma tela por arquivo; só cuidam da interface.
6. **`components/`**: peças reutilizáveis; o **`Board.js`** é o mesmo tabuleiro nos dois modos.
7. **`services/`**: **todo acesso ao Firebase** fica aqui (`authService`, `scoreService`, `matchService`).
   As telas nunca falam direto com o banco.
8. **`game/ticTacToe.js`**: regras e IA (Minimax), código puro, usado pela IA e pela validação online.
> "Essa separação em camadas (telas → serviços → Firebase) deixa o código organizado e fácil de manter."

## 5. Encerramento (20 s) — Integrante 2
> "Tecnologias: React Native, Expo, React Native Paper, Firebase Authentication e Cloud Firestore.
> O código está no GitHub e o app pode ser aberto pelo QR Code do README. Obrigado!"

---

**Depois de gravar:** exporte em **MP4** e envie para a pasta `presentation/` no GitHub
(*Add file → Upload files*). O GitHub aceita arquivos de até 25 MB pelo navegador; se o vídeo for
maior, reduza a resolução para 720p ou use o GitHub Desktop (limite de 100 MB).
