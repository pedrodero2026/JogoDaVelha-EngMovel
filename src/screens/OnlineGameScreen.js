// Partida multiplayer em tempo real: cada jogador espera a vez do outro
import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Title, Paragraph, Button, Snackbar, ActivityIndicator, Card } from 'react-native-paper';
import AppHeader from '../components/AppHeader';
import Board from '../components/Board';
import { useAuth } from '../context/AuthContext';
import { subscribeMatch, makeMove, cancelMatch } from '../services/matchService';
import { POINTS } from '../services/scoreService';
import { markColors } from '../config/theme';

export default function OnlineGameScreen({ navigation, route }) {
  const { matchId } = route.params;
  const { player } = useAuth();
  const [match, setMatch] = useState(null);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => subscribeMatch(matchId, setMatch, (e) => setError(e.message)), [matchId]);

  if (!match) {
    return <View style={styles.center}><ActivityIndicator size="large" /></View>;
  }

  const myMark = match.playerX.uid === player.uid ? 'X' : 'O';
  const myTurn = match.status === 'playing' && match.turn === myMark;

  async function handlePress(i) {
    if (!myTurn || sending) return;
    setSending(true);
    try { await makeMove(matchId, i, player.uid); } catch (e) { setError(e.message); }
    setSending(false);
  }

  async function handleCancel() {
    try { await cancelMatch(matchId); navigation.goBack(); } catch (e) { setError(e.message); }
  }

  let status;
  if (match.status === 'waiting') status = 'Aguardando um adversário entrar...';
  else if (match.status === 'canceled') status = 'Partida cancelada.';
  else if (match.status === 'finished') {
    status = match.winner === 'draw' ? 'Deu velha! Empate.'
      : match.winner === myMark ? `Você venceu! +${POINTS.online} pontos 🎉` : 'Você perdeu 😢';
  } else status = myTurn ? `Sua vez (${myMark})` : 'Aguardando jogada do adversário...';

  const nameO = match.playerO ? match.playerO.name : '???';

  return (
    <View style={{ flex: 1, backgroundColor: '#F4F3FF' }}>
      <AppHeader title="Partida online" navigation={navigation} />
      <ScrollView contentContainerStyle={styles.container}>
        <Card style={styles.players}>
          <Card.Content style={styles.playersRow}>
            <Paragraph style={[styles.player, { color: markColors.X }, match.turn === 'X' && styles.active]}>
              X: {match.playerX.name}{myMark === 'X' ? ' (você)' : ''}
            </Paragraph>
            <Paragraph style={[styles.player, { color: markColors.O }, match.turn === 'O' && styles.active]}>
              O: {nameO}{myMark === 'O' ? ' (você)' : ''}
            </Paragraph>
          </Card.Content>
        </Card>
        <Title style={styles.status}>{status}</Title>
        <Board board={match.board} onPress={handlePress} disabled={!myTurn || sending} winLine={match.winLine} />
        {match.status === 'waiting' && (
          <Button mode="outlined" icon="close" onPress={handleCancel} style={styles.btn}>Cancelar partida</Button>
        )}
        <Button mode="contained" icon="view-list" onPress={navigation.goBack} style={styles.btn}>
          Voltar ao lobby
        </Button>
        <Paragraph style={styles.hint}>
          Você pode sair e jogar outras partidas; o tabuleiro é atualizado em tempo real.
        </Paragraph>
      </ScrollView>
      <Snackbar visible={!!error} onDismiss={() => setError('')}>{error}</Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  container: { padding: 16 },
  players: { marginBottom: 8 },
  playersRow: { flexDirection: 'row', justifyContent: 'space-between' },
  player: { fontWeight: 'bold', flex: 1, textAlign: 'center' },
  active: { textDecorationLine: 'underline' },
  status: { textAlign: 'center', marginVertical: 16 },
  btn: { marginTop: 16 },
  hint: { textAlign: 'center', color: '#777', marginTop: 12 },
});
