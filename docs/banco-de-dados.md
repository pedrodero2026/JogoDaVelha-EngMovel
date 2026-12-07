# Projeto de Banco de Dados — Firebase Firestore

## Coleções

| Coleção   | Documento (ID)        | Finalidade |
|-----------|-----------------------|------------|
| `users`   | UID do Firebase Auth  | Perfil do jogador e pontuação usada no ranking |
| `games`   | automático            | Histórico das partidas contra o computador |
| `matches` | automático            | Partidas multiplayer por turnos (estado do tabuleiro, vez, vencedor) |

O detalhe de cada campo está em `modelo_dados.json`; `dados_exemplo.json` mostra documentos de exemplo.
As regras de segurança estão em `firestore.rules` (cole em Firestore → Regras).

## Consultas usadas no ranking (sem índices compostos)
- `users where score > S orderBy score asc limit 4` → 4 jogadores imediatamente acima
- `users where score < S orderBy score desc limit 4` → 4 jogadores imediatamente abaixo
- `users where score == S` → empates
- `users where score > S` (quantidade) → posição do jogador

## Exportação do banco
```json
{
  "_info": {
    "projeto": "jogodavelha-98ef4",
    "exportadoEm": "2026-12-07T03:26:52.517958+00:00",
    "formato": "JSON (coleção -> id do documento -> campos)",
    "colecoes": {
      "users": 2,
      "games": 6,
      "matches": 1
    }
  },
  "users": {
    "0Uq4CmLBcfealLmD8eWfbGG3MWv2": {
      "score": 0,
      "name": "lucas",
      "createdAt": "2026-12-07T02:37:45.673Z",
      "wins": 0,
      "email": "lucas@gmail.com",
      "losses": 2,
      "isBot": false,
      "draws": 1
    },
    "2dZRq95V09cc1oBMLav3AQWBdrs2": {
      "name": "pedro",
      "losses": 2,
      "wins": 1,
      "score": 10,
      "email": "pedro@gmail.com",
      "draws": 0,
      "createdAt": "2026-12-07T02:26:17.369Z",
      "isBot": false
    }
  },
  "games": {
    "MkEaovLeQbsBZG0GEg2A": {
      "result": "loss",
      "difficulty": "medio",
      "uid": "2dZRq95V09cc1oBMLav3AQWBdrs2",
      "points": 0,
      "mode": "single",
      "playedAt": "2026-12-07T02:26:32.945Z"
    },
    "NSrYetXZJydfaUL0RWCz": {
      "difficulty": "medio",
      "result": "draw",
      "mode": "single",
      "points": 0,
      "playedAt": "2026-12-07T02:38:13.631Z",
      "uid": "0Uq4CmLBcfealLmD8eWfbGG3MWv2"
    },
    "RxaxNyiTPPv6Pty7QPhE": {
      "result": "win",
      "points": 10,
      "uid": "2dZRq95V09cc1oBMLav3AQWBdrs2",
      "playedAt": "2026-12-07T02:26:37.609Z",
      "difficulty": "medio",
      "mode": "single"
    },
    "ZdeURNza1rwa0S9oAbs9": {
      "points": 0,
      "result": "loss",
      "mode": "single",
      "uid": "0Uq4CmLBcfealLmD8eWfbGG3MWv2",
      "playedAt": "2026-12-07T02:38:18.400Z",
      "difficulty": "medio"
    },
    "ckczOVpjHnxd8qCUr2sX": {
      "uid": "2dZRq95V09cc1oBMLav3AQWBdrs2",
      "playedAt": "2026-12-07T02:26:26.501Z",
      "difficulty": "medio",
      "result": "loss",
      "points": 0,
      "mode": "single"
    },
    "uWHictLIpbNYb4gyOrQl": {
      "points": 0,
      "mode": "single",
      "result": "loss",
      "uid": "0Uq4CmLBcfealLmD8eWfbGG3MWv2",
      "difficulty": "medio",
      "playedAt": "2026-12-07T02:38:23.486Z"
    }
  },
  "matches": {
    "XOtUBlKYDiI9Yx2VIQAv": {
      "status": "waiting",
      "board": [
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        ""
      ],
      "winner": null,
      "turn": "X",
      "createdAt": "2026-12-07T02:26:42.955Z",
      "updatedAt": "2026-12-07T02:26:42.955Z",
      "playerX": {
        "uid": "2dZRq95V09cc1oBMLav3AQWBdrs2",
        "name": "pedro"
      },
      "players": [
        "2dZRq95V09cc1oBMLav3AQWBdrs2"
      ],
      "winLine": null,
      "playerO": null
    }
  }
}
