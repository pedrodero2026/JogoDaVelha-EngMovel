// Jogo da Velha single-player contra o computador
import React, { useEffect, useRef, useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Button, Chip, Title, Paragraph, Snackbar } from 'react-native-paper';
import AppHeader from '../components/AppHeader';
import Board from '../components/Board';
import { useAuth } from '../context/AuthContext';
import { getResult, getComputerMove, DIFFICULTIES } from '../game/ticTacToe';
import { recordSinglePlayerResult, POINTS } from '../services/scoreService';

const HUMAN = 'X';
const CPU = 'O';
const emptyBoard = () => Array(9).fill('');

export default function GameScreen({ navigation }) {
  const { player } = useAuth();
  const [difficulty, setDifficulty] = useState('medio');
  const [board, setBoard] = useState(emptyBoard());
  const [humanStarts, setHumanStarts] = useState(true);
  const [turn, setTurn] = useState(HUMAN);
  const [result, setResult] = useState(null);
  const [message, setMessage] = useState('');
  const [score, setScore] = useState({ win: 0, loss: 0, draw: 0 });
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  // Jogada do computador
  useEffect(() => {
    if (turn !== CPU || result) return undefined;
    timer.current = setTimeout(() => {
      const next = [...board];
      next[getComputerMove(board, CPU, difficulty)] = CPU;
      setBoard(next);
      finishTurn(next, HUMAN);
    }, 500);
    return () => clearTimeout(timer.current);
  }, [turn, result, board]);

  function finishTurn(next, nextTurn) {
    const r = getResult(next);
    if (r) {
      setResult(r);
      saveResult(r.winner === HUMAN ? 'win' : r.winner === 'draw' ? 'draw' : 'loss');
    } else {
      setTurn(nextTurn);
    }
  }

  async function saveResult(outcome) {
    setScore((s) => ({ ...s, [outcome]: s[outcome] + 1 }));
    try {
      const pts = await recordSinglePlayerResult(player.uid, outcome, difficulty);
      setMessage(outcome === 'win' ? `Você venceu! +${pts} pontos` : outcome === 'draw' ? 'Empate! Sem pontos.' : 'O computador venceu.');
    } catch (e) {
      setMessage('Erro ao salvar resultado: ' + e.message);
    }
  }

  function handlePress(i) {
    if (turn !== HUMAN || result || board[i]) return;
    const next = [...board];
    next[i] = HUMAN;
    setBoard(next);
    finishTurn(next, CPU);
  }

  function newGame() {
    clearTimeout(timer.current);
    const starts = !humanStarts; // alterna quem começa
    setHumanStarts(starts);
    setBoard(emptyBoard());
    setResult(null);
    setTurn(starts ? HUMAN : CPU);
  }

  const inProgress = !result && board.some(Boolean);
  const status = result
    ? result.winner === 'draw' ? 'Deu velha! (empate)' : result.winner === HUMAN ? 'Você venceu! 🎉' : 'O computador venceu 🤖'
    : turn === HUMAN ? 'Sua vez (X)' : 'Computador pensando...';

  return (
    <View style={{ flex: 1, backgroundColor: '#F4F3FF' }}>
      <AppHeader title="Contra o computador" subtitle={player.name} navigation={navigation} />
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.chips}>
          {Object.entries(DIFFICULTIES).map(([key, d]) => (
            <Chip key={key} selected={difficulty === key} disabled={inProgress} style={styles.chip}
              onPress={() => setDifficulty(key)}>{`${d.label} (+${POINTS[key]})`}</Chip>
          ))}
        </View>
        <Paragraph style={styles.score}>
          Sessão — Vitórias: {score.win} | Empates: {score.draw} | Derrotas: {score.loss}
        </Paragraph>
        <Title style={styles.status}>{status}</Title>
        <Board board={board} onPress={handlePress} disabled={turn !== HUMAN || !!result} winLine={result && result.line} />
        <Button mode="contained" icon="refresh" onPress={newGame} style={styles.btn}>
          {result ? 'Jogar novamente' : 'Reiniciar'}
        </Button>
      </ScrollView>
      <Snackbar visible={!!message} onDismiss={() => setMessage('')} duration={2500}>{message}</Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16 },
  chips: { flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap' },
  chip: { margin: 4 },
  score: { textAlign: 'center', marginTop: 8, color: '#555' },
  status: { textAlign: 'center', marginVertical: 16 },
  btn: { marginTop: 24 },
});
