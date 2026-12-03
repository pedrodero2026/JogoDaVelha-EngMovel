// Ranking: 4 jogadores acima, o jogador autenticado e 4 jogadores abaixo
import React, { useCallback, useEffect, useState } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { DataTable, Card, Paragraph, Button, ActivityIndicator, Snackbar } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import AppHeader from '../components/AppHeader';
import { useAuth } from '../context/AuthContext';
import { getRankingAround, seedDemoPlayers } from '../services/scoreService';

export default function RankingScreen({ navigation }) {
  const { player } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setData(await getRankingAround(player.uid));
    } catch (e) {
      setError(e.message);
    }
    setLoading(false);
  }, [player.uid]);

  useEffect(() => { load(); }, [load]);

  async function seed() {
    try { await seedDemoPlayers(); await load(); } catch (e) { setError(e.message); }
  }

  const medal = (pos) => (pos <= 3 ? ['#D4AF37', '#A8A9AD', '#CD7F32'][pos - 1] : null);

  return (
    <View style={{ flex: 1, backgroundColor: '#F4F3FF' }}>
      <AppHeader title="Ranking" navigation={navigation} actions={[{ icon: 'refresh', onPress: load }]} />
      <ScrollView contentContainerStyle={styles.container}
        refreshControl={<RefreshControl refreshing={false} onRefresh={load} />}>
        {data && (
          <Card style={styles.card}>
            <Card.Content>
              <Paragraph style={styles.center}>
                Sua posição: <Paragraph style={styles.bold}>{data.me.position}º</Paragraph> de {data.total} jogadores
                {'  '}•{'  '}<Paragraph style={styles.bold}>{data.me.score} pts</Paragraph>
              </Paragraph>
            </Card.Content>
          </Card>
        )}
        {loading && !data ? <ActivityIndicator style={{ marginTop: 32 }} /> : (
          <Card>
            <DataTable>
              <DataTable.Header>
                <DataTable.Title style={styles.colPos}>#</DataTable.Title>
                <DataTable.Title style={styles.colName}>Jogador</DataTable.Title>
                <DataTable.Title numeric>Pontos</DataTable.Title>
              </DataTable.Header>
              {data && data.rows.map((row) => (
                <DataTable.Row key={row.id} style={row.isMe && styles.meRow}>
                  <DataTable.Cell style={styles.colPos}>
                    {medal(row.position)
                      ? <MaterialCommunityIcons name="medal" size={18} color={medal(row.position)} />
                      : null}
                    {` ${row.position}º`}
                  </DataTable.Cell>
                  <DataTable.Cell style={styles.colName}>
                    {row.isMe ? `${row.name} (você)` : row.name}
                  </DataTable.Cell>
                  <DataTable.Cell numeric>{row.score}</DataTable.Cell>
                </DataTable.Row>
              ))}
            </DataTable>
          </Card>
        )}
        {data && data.total < 9 && (
          <View style={{ marginTop: 16 }}>
            <Paragraph style={styles.center}>
              Há menos de 9 jogadores cadastrados. Adicione jogadores de demonstração:
            </Paragraph>
            <Button mode="outlined" icon="account-plus" onPress={seed} style={{ marginTop: 8 }}>
              Gerar jogadores de demonstração
            </Button>
          </View>
        )}
      </ScrollView>
      <Snackbar visible={!!error} onDismiss={() => setError('')}>{error}</Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16 },
  card: { marginBottom: 12 },
  center: { textAlign: 'center' },
  bold: { fontWeight: 'bold' },
  colPos: { flex: 0.8 },
  colName: { flex: 3 },
  meRow: { backgroundColor: '#E4E1FF' },
});
