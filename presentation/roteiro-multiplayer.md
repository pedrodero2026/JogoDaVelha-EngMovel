# Roteiro — Demonstração do Multiplayer (≈ 4 a 5 min)

## Preparação (antes de gravar)

**Você precisa de 2 jogadores logados com contas diferentes ao mesmo tempo.** Opções:

| Opção | Jogador A | Jogador B |
|-------|-----------|-----------|
| ⭐ Recomendada | Celular com Expo Go (QR Code) | Prévia **Web** do Snack, no painel da direita do navegador |
| Só no PC | Snack aberto numa janela normal do navegador | O mesmo Snack numa **janela anônima** (Ctrl+Shift+N), aba Web |
| Dupla | Celular do integrante 1 | Celular do integrante 2 |

> ⚠️ Duas abas da **mesma** janela compartilham o login. Para a segunda conta, use janela anônima ou outro navegador.

Checklist:
- [ ] Criar 2 contas, por exemplo **"Jogador A"** e **"Jogador B"**.
- [ ] Anotar a pontuação de cada um na Home antes de começar.
- [ ] Deixar o **console do Firebase → Firestore → Dados** aberto em outra aba.
- [ ] Deixar `src/services/matchService.js` aberto no GitHub ou no Snack.
- [ ] Gravar a tela do PC (OBS ou Xbox Game Bar, Win+G). Se usar celular, espelhe a tela com
      **scrcpy** ou **Vysor**, ou filme o celular, para os dois jogadores aparecerem no vídeo.

---

## Parte 1 — Apresentar a funcionalidade (20 s)
> "Agora vamos mostrar a **pontuação extra**: o modo **multiplayer online por turnos**. Um usuário
> pode jogar **várias partidas ao mesmo tempo** contra outros usuários, e em cada partida um
> **espera a vez do outro**. Tudo é sincronizado em tempo real pelo Firestore."

## Parte 2 — Criar e entrar na partida (40 s)
1. **Jogador A**: Home → **Multiplayer online** → **Criar nova partida**.
> "O Jogador A cria a partida e fica com o **X**. O status está 'Aguardando um adversário'."
2. Mostrar o **Firestore**: apareceu um documento em `matches` com `status: "waiting"` e
   `playerO: null`.
3. **Jogador B**: **Multiplayer online** → a partida aparece em **Partidas disponíveis** →
   **Entrar**.
> "A lista de partidas abertas se atualizou sozinha, sem recarregar. O Jogador B entra como **O**."
4. Na tela do A, o status muda sozinho para **"Sua vez (X)"**.
5. No Firestore: `status: "playing"`, `playerO` preenchido, `players: [uidA, uidB]`.

## Parte 3 — Jogando em turnos (1 min)
1. **A** joga numa casa. Mostrar que **aparece na hora na tela do B**.
> "A jogada do A apareceu instantaneamente no aparelho do B."
2. **Tentar jogar com o A de novo** (fora da vez): nada acontece, porque o tabuleiro fica bloqueado.
> "O A não consegue jogar duas vezes: o app só libera o tabuleiro na vez de cada um, e o servidor
> também confere a vez."
3. **B** joga. No Firestore, mostrar o campo `board` mudando (`["X","","O",...]`) e o `turn`
   alternando entre `"X"` e `"O"`.
4. Continuar até alguém **vencer**. A linha vencedora fica destacada nos dois aparelhos.
> "Fim de partida: o vencedor recebe **+15 pontos**, e a vitória e a derrota são registradas
> automaticamente."

## Parte 4 — N partidas ao mesmo tempo (1 min)
1. **A** cria outra partida e **B** entra nela. Depois **B** cria uma terceira e **A** entra.
2. Voltar ao **lobby**: em **Minhas partidas** aparecem as partidas em andamento, cada uma com
   o status **"SUA VEZ!"** ou **"Vez do adversário"**, e o selo com quantas esperam sua jogada.
> "O usuário pode ter **várias partidas abertas**. Ele joga numa, volta ao lobby e entra em outra,
> enquanto espera o adversário. O lobby mostra em quais é a vez dele."
3. Fazer uma jogada em cada partida para mostrar que o estado de cada uma é independente.

## Parte 5 — Resultado no placar (20 s)
1. Voltar à **Home** do vencedor: a pontuação subiu **+15** e as vitórias, +1.
2. Abrir o **Ranking** e mostrar a nova posição.
3. No Firestore, `users/{uid}` com `score` e `wins` atualizados, e a partida com
   `status: "finished"` e `winner: "X"` (ou `"O"`/`"draw"`).

## Parte 6 — Como funciona no código (1 min 30 s)
Abrir **`src/services/matchService.js`**:

**a) Modelo da partida** (`createMatch`)
> "Cada partida é um documento na coleção `matches`, com os dois jogadores, o tabuleiro como
> **array de 9 posições**, de quem é a **vez** (`turn`) e o **status**: waiting, playing ou
> finished."

**b) Jogada segura com transação** (`makeMove`, linha ~44)
```js
return db.runTransaction(async (tx) => {
  ...
  if (m.turn !== mark) throw new Error('Aguarde a vez do adversário.');
  if (m.board[index]) throw new Error('Posição já ocupada.');
```
> "Cada jogada roda numa **transação** do Firestore: ela lê a partida, confere se é a vez do
> jogador e se a casa está livre, grava a jogada e passa a vez. Se os dois tentarem jogar ao
> mesmo tempo, a transação garante que só uma jogada vale. Quando o jogo termina, a mesma
> transação já atualiza a pontuação dos dois jogadores."

**c) Tempo real com `onSnapshot`** (linhas ~85–100)
```js
matches.doc(matchId).onSnapshot(...)                        // tabuleiro da partida
matches.where('status', '==', 'waiting').onSnapshot(...)    // partidas abertas
matches.where('players', 'array-contains', uid).onSnapshot(...)  // minhas N partidas
```
> "Em vez de ficar recarregando, o app **escuta** o documento. Quando o adversário joga, o
> Firestore avisa e a tela atualiza na hora. A consulta `array-contains` busca todas as partidas
> em que o usuário participa, e é isso que permite jogar N partidas."

**d) Reuso**
> "A tela online usa o **mesmo componente `Board`** e a **mesma função `getResult`** do jogo
> contra o computador (`game/ticTacToe.js`). A regra de vitória é uma só para os dois modos."

**e) Segurança** (`src/bd/firestore.rules`)
> "As regras do Firestore só deixam alterar uma partida quem participa dela, e só deixam entrar
> quem está entrando como adversário de uma partida em espera."

## Encerramento (10 s)
> "Assim, o multiplayer cumpre o requisito extra: N partidas simultâneas, cada jogador esperando
> a vez do outro, tudo sincronizado em tempo real e persistido no Firebase."

---

### Dicas de gravação
- Deixe o **celular e o navegador lado a lado** na tela, para ver a jogada aparecer no outro.
- Faça uma passada de teste antes e **apague as partidas de teste** no Firestore se quiser começar
  com a lista limpa.
- Fale devagar nas partes 3 e 6: são as que mostram que o requisito foi cumprido.
