# Velha Arena — Jogo da Velha com Ranking e Multiplayer

`PPC-CC: PUC Poços de Caldas - Ciência da Computação`

`Disciplina: NOME DA DISCIPLINA`

`2026 - Semestre 2`

## Integrantes

- NOME COMPLETO DO INTEGRANTE 1 (pedrodero2026 - E-mail GitHub)
- NOME COMPLETO DO INTEGRANTE 2 (Usuário GitHub - E-mail GitHub)

## Professor

- NOME DO PROFESSOR

### QR Code — Expo Go

<!-- Gere o QR Code no Expo Snack (Run → My Device), salve como presentation/qrcode.png -->
<img src="presentation/qrcode.png" alt="QR Code para abrir no Expo Go" width="220"/>

Link do Snack: https://snack.expo.dev/@SEU_USUARIO/velha-arena

## Descrição do projeto

O **Velha Arena** é um aplicativo mobile de **Jogo da Velha** feito com **React Native (Expo)**, com os dados
guardados remotamente no **Firebase**. Ele tem:

- **Autenticação de usuário** com e-mail e senha (Firebase Authentication);
- **Cadastro de usuários** só com os campos necessários: nome (exibido no ranking), e-mail e senha;
- **Jogo single-player contra o computador**, com 3 níveis de dificuldade. A IA usa *Minimax* com poda
  alfa-beta e uma chance de errar em cada nível, então dá sempre para ganhar. O jogador **só pontua quando vence
  o computador**: Fácil +5, Médio +10, Difícil +20;
- **Ranking** com posição, nome e pontuação: os **4 jogadores com pontuação imediatamente superior**, o
  **jogador autenticado** (destacado) e os **4 com pontuação imediatamente inferior**;
- **Multiplayer online por turnos (pontuação extra):** o usuário joga **N partidas ao mesmo tempo** contra
  outros usuários, e cada um espera a vez do outro. O tabuleiro atualiza em tempo real, e as jogadas são
  validadas em transações do Firestore. Cada vitória vale +15.

**Ferramentas e tecnologias:** React Native, Expo / Expo Go / Expo Snack, React Native Paper 4.9.2,
@expo/vector-icons, Firebase 8.10.0 (Authentication + Cloud Firestore), JavaScript, React Hooks e Context API.

*Os conteúdos a serem entregues são alinhados conforme solicitado pelo(a) professor(a) da disciplina.

# Documentação

[Documentação](docs/README.md)

# Apresentação

[Apresentação](presentation/)

# Código

[Código Fonte](src/)
