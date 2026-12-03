import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Card, Button, Title, Paragraph, Avatar } from 'react-native-paper';
import AppHeader from '../components/AppHeader';
import { useAuth } from '../context/AuthContext';
import { logout } from '../services/authService';

function Stat({ label, value }) {
  return (
    <View style={styles.stat}>
      <Title>{value != null ? value : '-'}</Title>
      <Paragraph style={styles.statLabel}>{label}</Paragraph>
    </View>
  );
}

export default function HomeScreen({ navigation }) {
  const { profile, player } = useAuth();
  const p = profile || {};
  return (
    <View style={{ flex: 1, backgroundColor: '#F4F3FF' }}>
      <AppHeader title="Velha Arena" actions={[{ icon: 'logout', onPress: logout }]} />
      <ScrollView contentContainerStyle={styles.container}>
        <Card style={styles.card}>
          <Card.Title title={`Olá, ${player.name}!`} subtitle="Seu desempenho"
            left={(props) => <Avatar.Icon {...props} icon="account" />} />
          <Card.Content style={styles.stats}>
            <Stat label="Pontos" value={p.score} />
            <Stat label="Vitórias" value={p.wins} />
            <Stat label="Empates" value={p.draws} />
            <Stat label="Derrotas" value={p.losses} />
          </Card.Content>
        </Card>
        <Button mode="contained" icon="robot" style={styles.btn} contentStyle={styles.btnContent}
          onPress={() => navigation.navigate('Game')}>Jogar contra o computador</Button>
        <Button mode="contained" icon="account-multiple" color="#FF6B6B" style={styles.btn} contentStyle={styles.btnContent}
          onPress={() => navigation.navigate('Lobby')}>Multiplayer online</Button>
        <Button mode="outlined" icon="trophy" style={styles.btn} contentStyle={styles.btnContent}
          onPress={() => navigation.navigate('Ranking')}>Ranking</Button>
        <Paragraph style={styles.rules}>
          Vença o computador para pontuar: Fácil +5, Médio +10, Difícil +20. Vitória online: +15.
        </Paragraph>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16 },
  card: { marginBottom: 24 },
  stats: { flexDirection: 'row', justifyContent: 'space-around' },
  stat: { alignItems: 'center' },
  statLabel: { fontSize: 12, color: '#666' },
  btn: { marginBottom: 14 },
  btnContent: { paddingVertical: 8 },
  rules: { textAlign: 'center', color: '#666', marginTop: 8 },
});
