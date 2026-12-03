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
No console do Google Cloud / Firebase: Firestore → **Importar/Exportar → Exportar**
(precisa do plano Blaze e de um bucket do Cloud Storage). Baixe a pasta gerada
(`AAAA-MM-DDTHH:MM:SS_xxxxx/` contendo `*.overall_export_metadata` e `all_namespaces/...`)
e **copie-a para esta pasta `bd`**.
