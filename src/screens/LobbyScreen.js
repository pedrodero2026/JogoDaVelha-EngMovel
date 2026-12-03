// Lobby multiplayer: criar partida, entrar em partidas abertas e ver as N partidas em andamento
import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Button, Card, List, Subheading, Paragraph, Snackbar, Badge } from 'react-native-paper';
import AppHeader from '../components/AppHeader';
import { useAuth } from '../context/AuthContext';
import { createMatch, joinMatch, subscribeMyMatches, subscribeOpenMatches } from '../services/matchService';

function describe(m, uid) {
  const myMark = m.playerX.uid === uid ? 'X' : 'O';
  const opponent = myMark === 'X' ? m.playerO : m.playerX;
  const vs = opponent ? `vs ${opponent.name}` : 'Aguardando adversário...';
  let status;
  if (m.status === 'waiting') status = 'Esperando alguém entrar';
  else if (m.status === 'playing') status = m.turn === myMark ? 'SUA VEZ!' : 'Vez do adversário';
  else status = m.winner === 'draw' ? 'Empate' : m.winner === myMark ? 'Você venceu' : 'Você perdeu';
  return { vs, status, myTurn: m.status === 'playing' && m.turn === myMark };
}

export default function LobbyScreen({ navigation }) {
  const { player } = useAuth();
  const [mine, setMine] = useState([]);
  const [open, setOpen] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const onErr = (e) => setError(e.message);
    const u1 = subscribeMyMatches(player.uid, setMine, onErr);
    const u2 = subscribeOpenMatches(player.uid, setOpen, onErr);
    return () => { u1(); u2(); };
  }, [player.uid]);

  async function handleCreate() {
    setBusy(true);
    try {
      const id = await createMatch(player);
      navigation.navigate('OnlineGame', { matchId: id });
    } catch (e) { setError(e.message); }
    setBusy(false);
  }

  async function handleJoin(id) {
    try {
      await joinMatch(id, player);
      navigation.navigate('OnlineGame', { matchId: id });
    } catch (e) { setError(e.message); }
  }

  const active = mine.filter((m) => m.status !== 'finished');
  const finished = mine.filter((m) => m.status === 'finished').slice(0, 10);
  const myTurnCount = active.filter((m) => describe(m, player.uid).myTurn).length;

  const renderMatch = (m) => {
    const d = describe(m, player.uid);
    return (
      <List.Item key={m.id} title={d.vs} description={d.status}
        left={(p) => <List.Icon {...p} icon={d.myTurn ? 'gesture-tap' : 'timer-sand'} color={d.myTurn ? '#FF6B6B' : undefined} />}
        right={(p) => <List.Icon {...p} icon="chevron-right" />}
        onPress={() => navigation.navigate('OnlineGame', { matchId: m.id })} />
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#F4F3FF' }}>
      <AppHeader title="Multiplayer" subtitle="Partidas por turnos" navigation={navigation} />
      <ScrollView contentContainerStyle={styles.container}>
        <Button mode="contained" icon="plus" loading={busy} disabled={busy} onPress={handleCreate}
          contentStyle={{ paddingVertical: 6 }}>Criar nova partida</Button>

        <View style={styles.sectionRow}>
          <Subheading style={styles.section}>Minhas partidas ({active.length})</Subheading>
          {myTurnCount > 0 && <Badge style={styles.badge}>{`${myTurnCount} sua vez`}</Badge>}
        </View>
        <Card>{active.length ? active.map(renderMatch) : <Paragraph style={styles.empty}>Nenhuma partida em andamento.</Paragraph>}</Card>

        <Subheading style={styles.section}>Partidas disponíveis ({open.length})</Subheading>
        <Card>
          {open.length ? open.map((m) => (
            <List.Item key={m.id} title={`Criada por ${m.playerX.name}`} description="Toque para entrar como O"
              left={(p) => <List.Icon {...p} icon="account-clock" />}
              right={() => <Button compact onPress={() => handleJoin(m.id)}>Entrar</Button>}
              onPress={() => handleJoin(m.id)} />
          )) : <Paragraph style={styles.empty}>Nenhuma partida aberta. Crie uma!</Paragraph>}
        </Card>

        {finished.length > 0 && (
          <>
            <Subheading style={styles.section}>Finalizadas recentemente</Subheading>
            <Card>{finished.map(renderMatch)}</Card>
          </>
        )}
      </ScrollView>
      <Snackbar visible={!!error} onDismiss={() => setError('')}>{error}</Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 40 },
  sectionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  section: { marginTop: 20, marginBottom: 8, fontWeight: 'bold' },
  badge: { backgroundColor: '#FF6B6B', marginTop: 12, paddingHorizontal: 8 },
  empty: { padding: 16, textAlign: 'center', color: '#777' },
});
