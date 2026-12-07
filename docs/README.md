# Documentação — Velha Arena

## Arquitetura do código-fonte (`src/`)

```
src/
├── App.js                  # Ponto de entrada: Provider do Paper + AuthProvider + Navegador
├── index.js                # Registro do componente raiz (Expo)
├── package.json / app.json / babel.config.js
├── bd/                     # Projeto do banco: regras, modelo de dados, exemplos e exportação
├── config/
│   ├── firebase.js         # Inicialização do Firebase (auth + firestore)
│   └── theme.js            # Tema visual
├── context/
│   └── AuthContext.js      # Estado global: usuário logado + perfil em tempo real
├── navigation/
│   └── AppNavigator.js     # Navegação em pilha; telas públicas x privadas
├── services/               # Camada de acesso a dados (todo o acesso ao Firebase)
│   ├── authService.js      # Cadastro, login, logout e tradução de erros
│   ├── scoreService.js     # Pontuação, histórico e consulta do ranking
│   └── matchService.js     # Partidas multiplayer (criar, entrar, jogar, escutar)
├── game/
│   └── ticTacToe.js        # Regras do jogo e IA (Minimax), sem dependência de UI
├── components/
│   ├── AppHeader.js        # Barra superior reutilizável
│   └── Board.js            # Tabuleiro 3x3 usado nos dois modos
└── screens/
    ├── LoginScreen.js      # Autenticação
    ├── RegisterScreen.js   # Cadastro
    ├── HomeScreen.js       # Menu + estatísticas
    ├── GameScreen.js       # Jogo contra o computador
    ├── RankingScreen.js    # Ranking (4 acima, jogador, 4 abaixo)
    ├── LobbyScreen.js      # Lobby multiplayer (N partidas)
    └── OnlineGameScreen.js # Partida multiplayer em tempo real
```

**Camadas:** Telas → Componentes → Serviços → Firebase. A lógica do jogo (`game/`) é pura: não depende
da UI nem do banco, e é usada tanto pela IA quanto pela validação das jogadas online.

## Banco de dados

Veja [banco-de-dados.md](banco-de-dados.md) e a pasta [`src/bd`](../src/bd).

## Como executar

1. As credenciais do projeto Firebase (`jogodavelha`) já estão em `src/config/firebase.js`.
2. No console desse projeto, ative **Segurança → Authentication → E-mail/senha** e o **Firestore Database**.
3. Cole as regras de `src/bd/firestore.rules` em Firestore → Regras.
4. No [Expo Snack](https://snack.expo.dev), importe a pasta `src` deste repositório e escaneie o QR Code com o Expo Go.
5. Na tela de ranking, use **"Gerar jogadores de demonstração"** se houver menos de 9 usuários.

## Versão para o Expo Snack (arquivo único)

Como a importação de repositórios Git no Snack está desativada, `docs/snack/App.js` traz o app inteiro em
um só arquivo, gerado automaticamente a partir dos módulos de `src/` (cada bloco `__define('...')`
corresponde a um arquivo original). No Snack: cole esse conteúdo no `App.js` e as dependências de
`docs/snack/package.json` no `package.json`.
