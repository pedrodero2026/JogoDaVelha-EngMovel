// Velha Arena — versão em arquivo único para o Expo Snack.
// Gerado automaticamente a partir da pasta src/ do repositório (código organizado em módulos lá).
// Cada bloco abaixo corresponde a um arquivo da arquitetura original.

import firebase from 'firebase';
import 'firebase/auth';
import 'firebase/firestore';
import { DefaultTheme, Appbar, TextInput, Button, Title, Paragraph, HelperText, Card, Avatar, Chip, Snackbar, DataTable, ActivityIndicator, List, Subheading, Badge, Provider as PaperProvider } from 'react-native-paper';
import React, { createContext, useContext, useEffect, useState, useRef, useCallback } from 'react';
import { View, TouchableOpacity, StyleSheet, Dimensions, KeyboardAvoidingView, Platform, ScrollView, RefreshControl, BackHandler } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';

// Mini carregador de módulos (simula os arquivos separados do projeto)
const __factories = {};
const __cache = {};
function __define(name, factory) { __factories[name] = factory; }
function __require(name) {
  if (!__cache[name]) __cache[name] = __factories[name]();
  return __cache[name];
}

// ===================== config/firebase.js =====================
__define('config/firebase.js', () => {
// Configuração e inicialização do Firebase (SDK v8 - mesmo padrão usado em aula)




// Credenciais Firebase
const firebaseConfig = {
  apiKey: 'AIzaSyAXaYVIEEuK2OhEnWPGc4vkpRJy4JpNryg',
  authDomain: 'jogodavelha-98ef4.firebaseapp.com',
  projectId: 'jogodavelha-98ef4',
  storageBucket: 'jogodavelha-98ef4.firebasestorage.app',
  messagingSenderId: '1090887622867',
  appId: '1:1090887622867:web:0464b8733937f8cc8c7426',
  measurementId: 'G-L0YZQM9BFR',
};

// Inicializar Firebase apenas uma vez
if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
  // Long polling evita problemas de conexão do Firestore no React Native / Expo Go
  firebase.firestore().settings({ experimentalForceLongPolling: true });
}

const auth = firebase.auth();
const db = firebase.firestore();
const FieldValue = firebase.firestore.FieldValue;

return { default: firebase, auth: auth, db: db, FieldValue: FieldValue };
});

// ===================== config/theme.js =====================
__define('config/theme.js', () => {
const theme = {
  ...DefaultTheme,
  roundness: 10,
  colors: {
    ...DefaultTheme.colors,
    primary: '#4B3FD8',
    accent: '#FF6B6B',
    background: '#F4F3FF',
  },
};

const markColors = { X: '#4B3FD8', O: '#FF6B6B' };

return { theme: theme, markColors: markColors };
});

// ===================== game/ticTacToe.js =====================
__define('game/ticTacToe.js', () => {
// Regras do Jogo da Velha e inteligência artificial do computador (Minimax)
const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

// Retorna { winner: 'X'|'O'|'draw', line } ou null se o jogo continua
function getResult(board) {
  for (const line of LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line };
    }
  }
  if (board.every(Boolean)) return { winner: 'draw', line: null };
  return null;
}

const emptyCells = (board) => board.map((v, i) => (v ? null : i)).filter((i) => i !== null);
const other = (mark) => (mark === 'X' ? 'O' : 'X');

// Minimax com poda alfa-beta
function minimax(board, current, ai, depth, alpha, beta) {
  const result = getResult(board);
  if (result) {
    if (result.winner === ai) return 10 - depth;
    if (result.winner === 'draw') return 0;
    return depth - 10;
  }
  const maximizing = current === ai;
  let best = maximizing ? -Infinity : Infinity;
  for (const i of emptyCells(board)) {
    board[i] = current;
    const s = minimax(board, other(current), ai, depth + 1, alpha, beta);
    board[i] = '';
    if (maximizing) { best = Math.max(best, s); alpha = Math.max(alpha, s); }
    else { best = Math.min(best, s); beta = Math.min(beta, s); }
    if (beta <= alpha) break;
  }
  return best;
}

function bestMove(board, ai) {
  // Abertura: tabuleiro vazio -> centro ou canto (evita processamento desnecessário)
  if (board.every((v) => !v)) return [0, 2, 4, 6, 8][Math.floor(Math.random() * 5)];
  let best = -Infinity;
  let move = null;
  for (const i of emptyCells(board)) {
    const copy = [...board];
    copy[i] = ai;
    const s = minimax(copy, other(ai), ai, 1, -Infinity, Infinity);
    if (s > best) { best = s; move = i; }
  }
  return move;
}

// Probabilidade de o computador fazer a jogada perfeita em cada nível.
// Nenhum nível é 100% perfeito, então o jogador SEMPRE tem chance de vencer.
const DIFFICULTIES = {
  facil: { label: 'Fácil', smart: 0.25 },
  medio: { label: 'Médio', smart: 0.6 },
  dificil: { label: 'Difícil', smart: 0.85 },
};

function getComputerMove(board, ai, difficulty) {
  const free = emptyCells(board);
  if (Math.random() < DIFFICULTIES[difficulty].smart) return bestMove(board, ai);
  return free[Math.floor(Math.random() * free.length)];
}

return { LINES: LINES, getResult: getResult, DIFFICULTIES: DIFFICULTIES, getComputerMove: getComputerMove };
});

// ===================== services/authService.js =====================
__define('services/authService.js', () => {
// Serviço de autenticação: cadastro, login e logout no Firebase Auth
const { auth, db, FieldValue } = __require('config/firebase.js');

async function register(name, email, password) {
  const cred = await auth.createUserWithEmailAndPassword(email.trim(), password);
  await cred.user.updateProfile({ displayName: name.trim() });
  // Cria o documento do jogador na coleção "users" (usado no ranking)
  await db.collection('users').doc(cred.user.uid).set({
    name: name.trim(),
    email: email.trim().toLowerCase(),
    score: 0,
    wins: 0,
    losses: 0,
    draws: 0,
    isBot: false,
    createdAt: FieldValue.serverTimestamp(),
  });
  return cred.user;
}

function login(email, password) {
  return auth.signInWithEmailAndPassword(email.trim(), password);
}

function logout() {
  return auth.signOut();
}

function translateAuthError(error) {
  const map = {
    'auth/invalid-email': 'E-mail inválido.',
    'auth/user-not-found': 'Usuário não encontrado.',
    'auth/wrong-password': 'Senha incorreta.',
    'auth/invalid-credential': 'E-mail ou senha incorretos.',
    'auth/email-already-in-use': 'Este e-mail já está cadastrado.',
    'auth/weak-password': 'A senha deve ter pelo menos 6 caracteres.',
    'auth/too-many-requests': 'Muitas tentativas. Tente novamente mais tarde.',
    'auth/network-request-failed': 'Falha de conexão. Verifique sua internet.',
  };
  return map[error && error.code] || (error && error.message) || 'Erro inesperado.';
}

return { register: register, login: login, logout: logout, translateAuthError: translateAuthError };
});

// ===================== services/scoreService.js =====================
__define('services/scoreService.js', () => {
// Serviço de pontuação e ranking (coleções "users" e "games")
const { db, FieldValue } = __require('config/firebase.js');

const POINTS = { facil: 5, medio: 10, dificil: 20, online: 15 };

// Registra o resultado de uma partida contra o computador.
// O jogador só pontua quando VENCE o computador.
async function recordSinglePlayerResult(uid, result, difficulty) {
  const points = result === 'win' ? POINTS[difficulty] : 0;
  const counter = { win: 'wins', loss: 'losses', draw: 'draws' }[result];
  const batch = db.batch();
  batch.update(db.collection('users').doc(uid), {
    score: FieldValue.increment(points),
    [counter]: FieldValue.increment(1),
  });
  batch.set(db.collection('games').doc(), {
    uid,
    mode: 'single',
    difficulty,
    result,
    points,
    playedAt: FieldValue.serverTimestamp(),
  });
  await batch.commit();
  return points;
}

const toRow = (doc) => ({ id: doc.id, ...doc.data() });

// Monta o ranking "ao redor" do jogador:
// 4 com pontuação imediatamente superior, o jogador e 4 com pontuação imediatamente inferior.
async function getRankingAround(uid) {
  const users = db.collection('users');
  const meSnap = await users.doc(uid).get();
  if (!meSnap.exists) throw new Error('Jogador não encontrado.');
  const me = toRow(meSnap);
  const S = me.score || 0;

  const [higherAll, aboveSnap, tiesSnap, belowSnap] = await Promise.all([
    users.where('score', '>', S).get(), // total de jogadores à frente (posição)
    users.where('score', '>', S).orderBy('score', 'asc').limit(4).get(),
    users.where('score', '==', S).get(),
    users.where('score', '<', S).orderBy('score', 'desc').limit(4).get(),
  ]);

  const higherCount = higherAll.size;
  const above = aboveSnap.docs.map(toRow).reverse(); // ordem decrescente
  const ties = tiesSnap.docs
    .map(toRow)
    .filter((u) => u.id !== uid)
    .sort((a, b) => (a.name || '').localeCompare(b.name || ''));

  // Jogadores empatados ficam antes do usuário atual
  const before = [...above, ...ties];
  const firstPos = higherCount - above.length + 1;
  const beforeWithPos = before.map((u, i) => ({ ...u, position: firstPos + i }));
  const myPos = higherCount + ties.length + 1;

  const rows = [
    ...beforeWithPos.slice(-4),
    { ...me, position: myPos, isMe: true },
    ...belowSnap.docs.map((d, i) => ({ ...toRow(d), position: myPos + 1 + i })),
  ];

  const totalSnap = await users.get();
  return { rows, total: totalSnap.size, me: { ...me, position: myPos } };
}

// Cria jogadores fictícios para demonstração do ranking (mínimo de 9 usuários)
const BOT_NAMES = [
  'Ana Souza', 'Bruno Lima', 'Carla Mendes', 'Diego Rocha', 'Elisa Prado',
  'Felipe Nunes', 'Gabriela Reis', 'Hugo Alves', 'Isabela Costa', 'João Martins',
  'Karen Dias', 'Lucas Teixeira',
];

async function seedDemoPlayers() {
  const batch = db.batch();
  BOT_NAMES.forEach((name, i) => {
    const wins = Math.floor(Math.random() * 15);
    batch.set(db.collection('users').doc(`bot_${i + 1}`), {
      name,
      email: `bot${i + 1}@demo.com`,
      score: wins * 10,
      wins,
      losses: Math.floor(Math.random() * 10),
      draws: Math.floor(Math.random() * 5),
      isBot: true,
      createdAt: FieldValue.serverTimestamp(),
    });
  });
  await batch.commit();
}

return { POINTS: POINTS, recordSinglePlayerResult: recordSinglePlayerResult, getRankingAround: getRankingAround, seedDemoPlayers: seedDemoPlayers };
});

// ===================== services/matchService.js =====================
__define('services/matchService.js', () => {
// Serviço de partidas multiplayer por turnos (coleção "matches")
const { db, FieldValue } = __require('config/firebase.js');
const { getResult } = __require('game/ticTacToe.js');
const { POINTS } = __require('services/scoreService.js');

const matches = db.collection('matches');
const sortByUpdated = (list) =>
  list.sort((a, b) => ((b.updatedAt && b.updatedAt.toMillis()) || 0) - ((a.updatedAt && a.updatedAt.toMillis()) || 0));

async function createMatch(user) {
  const ref = await matches.add({
    playerX: { uid: user.uid, name: user.name },
    playerO: null,
    players: [user.uid],
    board: Array(9).fill(''),
    turn: 'X',
    status: 'waiting', // waiting | playing | finished | canceled
    winner: null, // 'X' | 'O' | 'draw'
    winLine: null,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  });
  return ref.id;
}

function joinMatch(matchId, user) {
  const ref = matches.doc(matchId);
  return db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    const m = snap.data();
    if (!snap.exists || m.status !== 'waiting') throw new Error('Esta partida não está mais disponível.');
    if (m.playerX.uid === user.uid) throw new Error('Você não pode entrar na sua própria partida.');
    tx.update(ref, {
      playerO: { uid: user.uid, name: user.name },
      players: [m.playerX.uid, user.uid],
      status: 'playing',
      updatedAt: FieldValue.serverTimestamp(),
    });
  });
}

// Faz uma jogada validando (em transação) se é a vez do jogador.
// Ao terminar a partida, atualiza a pontuação dos dois jogadores.
function makeMove(matchId, index, uid) {
  const ref = matches.doc(matchId);
  return db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    const m = snap.data();
    if (m.status !== 'playing') throw new Error('A partida não está em andamento.');
    const mark = m.playerX.uid === uid ? 'X' : m.playerO && m.playerO.uid === uid ? 'O' : null;
    if (!mark) throw new Error('Você não participa desta partida.');
    if (m.turn !== mark) throw new Error('Aguarde a vez do adversário.');
    if (m.board[index]) throw new Error('Posição já ocupada.');

    const board = [...m.board];
    board[index] = mark;
    const result = getResult(board);
    const update = { board, updatedAt: FieldValue.serverTimestamp() };

    if (result) {
      update.status = 'finished';
      update.winner = result.winner;
      update.winLine = result.line;
      const xRef = db.collection('users').doc(m.playerX.uid);
      const oRef = db.collection('users').doc(m.playerO.uid);
      if (result.winner === 'draw') {
        tx.update(xRef, { draws: FieldValue.increment(1) });
        tx.update(oRef, { draws: FieldValue.increment(1) });
      } else {
        const [winRef, loseRef] = result.winner === 'X' ? [xRef, oRef] : [oRef, xRef];
        tx.update(winRef, { score: FieldValue.increment(POINTS.online), wins: FieldValue.increment(1) });
        tx.update(loseRef, { losses: FieldValue.increment(1) });
      }
    } else {
      update.turn = mark === 'X' ? 'O' : 'X';
    }
    tx.update(ref, update);
  });
}

function cancelMatch(matchId) {
  return matches.doc(matchId).update({ status: 'canceled', updatedAt: FieldValue.serverTimestamp() });
}

function subscribeMatch(matchId, cb, onError) {
  return matches.doc(matchId).onSnapshot((s) => cb(s.exists ? { id: s.id, ...s.data() } : null), onError);
}

// Partidas abertas aguardando adversário (ordenação no cliente para dispensar índices compostos)
function subscribeOpenMatches(uid, cb, onError) {
  return matches.where('status', '==', 'waiting').onSnapshot((snap) => {
    cb(sortByUpdated(snap.docs.map((d) => ({ id: d.id, ...d.data() })).filter((m) => m.playerX.uid !== uid)));
  }, onError);
}

// Todas as partidas (N partidas simultâneas) das quais o usuário participa
function subscribeMyMatches(uid, cb, onError) {
  return matches.where('players', 'array-contains', uid).onSnapshot((snap) => {
    cb(sortByUpdated(snap.docs.map((d) => ({ id: d.id, ...d.data() })).filter((m) => m.status !== 'canceled')));
  }, onError);
}

return { createMatch: createMatch, joinMatch: joinMatch, makeMove: makeMove, cancelMatch: cancelMatch, subscribeMatch: subscribeMatch, subscribeOpenMatches: subscribeOpenMatches, subscribeMyMatches: subscribeMyMatches };
});

// ===================== context/AuthContext.js =====================
__define('context/AuthContext.js', () => {
// Contexto global de autenticação: expõe o usuário logado e seu perfil (Firestore)

const { auth, db } = __require('config/firebase.js');

const AuthContext = createContext({ user: null, profile: null, loading: true });

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => auth.onAuthStateChanged((u) => {
    setUser(u);
    if (!u) setProfile(null);
    setLoading(false);
  }), []);

  // Escuta o documento do jogador em tempo real (pontuação sempre atualizada)
  useEffect(() => {
    if (!user) return undefined;
    return db.collection('users').doc(user.uid).onSnapshot(
      (snap) => setProfile(snap.exists ? { id: snap.id, ...snap.data() } : null),
      () => setProfile(null)
    );
  }, [user]);

  const player = user
    ? { uid: user.uid, name: (profile && profile.name) || user.displayName || user.email }
    : null;

  return (
    <AuthContext.Provider value={{ user, profile, player, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

const useAuth = () => useContext(AuthContext);

return { AuthProvider: AuthProvider, useAuth: useAuth };
});

// ===================== components/AppHeader.js =====================
__define('components/AppHeader.js', () => {
function AppHeader({ title, subtitle, navigation, actions = [] }) {
  return (
    <Appbar.Header>
      {navigation && navigation.canGoBack && <Appbar.BackAction onPress={navigation.goBack} />}
      <Appbar.Content title={title} subtitle={subtitle} />
      {actions.map((a) => <Appbar.Action key={a.icon} icon={a.icon} onPress={a.onPress} />)}
    </Appbar.Header>
  );
}

return { default: AppHeader };
});

// ===================== components/Board.js =====================
__define('components/Board.js', () => {
// Tabuleiro 3x3 reutilizado nos modos single-player e multiplayer



const { markColors } = __require('config/theme.js');

const SIZE = Math.min(Dimensions.get('window').width - 48, 360);

function Board({ board, onPress, disabled, winLine }) {
  return (
    <View style={styles.board}>
      {board.map((value, i) => {
        const highlighted = winLine && winLine.includes(i);
        return (
          <TouchableOpacity
            key={i}
            style={[styles.cell, highlighted && styles.highlight]}
            onPress={() => onPress(i)}
            disabled={disabled || !!value}
            activeOpacity={0.6}
          >
            {value === 'X' && <MaterialCommunityIcons name="close" size={SIZE / 4} color={markColors.X} />}
            {value === 'O' && <MaterialCommunityIcons name="circle-outline" size={SIZE / 4.6} color={markColors.O} />}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  board: {
    width: SIZE, height: SIZE, flexDirection: 'row', flexWrap: 'wrap', alignSelf: 'center',
    backgroundColor: '#fff', borderRadius: 16, overflow: 'hidden', elevation: 4,
    shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 8, shadowOffset: { width: 0, height: 3 },
  },
  cell: {
    width: SIZE / 3, height: SIZE / 3, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: '#E3E1F7',
  },
  highlight: { backgroundColor: '#FFF3C4' },
});

return { default: Board };
});

// ===================== screens/LoginScreen.js =====================
__define('screens/LoginScreen.js', () => {
const { login, translateAuthError } = __require('services/authService.js');

function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    if (!email || !password) { setError('Informe e-mail e senha.'); return; }
    setError(''); setLoading(true);
    try {
      await login(email, password); // o AuthContext redireciona para a Home
    } catch (e) {
      setError(translateAuthError(e));
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.logo}>
          <MaterialCommunityIcons name="pound" size={72} color="#4B3FD8" />
          <Title style={styles.title}>Velha Arena</Title>
          <Paragraph>Entre para jogar e subir no ranking</Paragraph>
        </View>
        <TextInput label="E-mail" mode="outlined" value={email} onChangeText={setEmail}
          keyboardType="email-address" autoCapitalize="none" left={<TextInput.Icon name="email" icon="email" />} style={styles.input} />
        <TextInput label="Senha" mode="outlined" value={password} onChangeText={setPassword}
          secureTextEntry={!showPass} left={<TextInput.Icon name="lock" icon="lock" />}
          right={<TextInput.Icon name={showPass ? 'eye-off' : 'eye'} icon={showPass ? 'eye-off' : 'eye'} onPress={() => setShowPass(!showPass)} />}
          style={styles.input} />
        <HelperText type="error" visible={!!error}>{error}</HelperText>
        <Button mode="contained" onPress={handleLogin} loading={loading} disabled={loading} contentStyle={styles.btn}>
          Entrar
        </Button>
        <Button onPress={() => navigation.navigate('Register')} style={{ marginTop: 12 }}>
          Não tem conta? Cadastre-se
        </Button>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: 'center', padding: 24, backgroundColor: '#F4F3FF' },
  logo: { alignItems: 'center', marginBottom: 32 },
  title: { fontSize: 32, fontWeight: 'bold', color: '#4B3FD8', marginTop: 8 },
  input: { marginBottom: 8 },
  btn: { paddingVertical: 6 },
});

return { default: LoginScreen };
});

// ===================== screens/RegisterScreen.js =====================
__define('screens/RegisterScreen.js', () => {
const AppHeader = __require('components/AppHeader.js').default;
const { register, translateAuthError } = __require('services/authService.js');

// Apenas os campos necessários: nome (exibido no ranking), e-mail e senha
function RegisterScreen({ navigation }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleRegister() {
    if (name.trim().length < 3) return setError('Informe seu nome (mínimo 3 letras).');
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError('Informe um e-mail válido.');
    if (password.length < 6) return setError('A senha deve ter pelo menos 6 caracteres.');
    if (password !== confirm) return setError('As senhas não conferem.');
    setError(''); setLoading(true);
    try {
      await register(name, email, password); // já fica autenticado e vai para a Home
    } catch (e) {
      setError(translateAuthError(e));
      setLoading(false);
    }
    return undefined;
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <AppHeader title="Cadastro" navigation={navigation} />
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Title style={styles.title}>Crie sua conta</Title>
        <TextInput label="Nome" mode="outlined" value={name} onChangeText={setName} style={styles.input}
          left={<TextInput.Icon name="account" icon="account" />} />
        <TextInput label="E-mail" mode="outlined" value={email} onChangeText={setEmail} style={styles.input}
          keyboardType="email-address" autoCapitalize="none" left={<TextInput.Icon name="email" icon="email" />} />
        <TextInput label="Senha" mode="outlined" value={password} onChangeText={setPassword} style={styles.input}
          secureTextEntry left={<TextInput.Icon name="lock" icon="lock" />} />
        <TextInput label="Confirmar senha" mode="outlined" value={confirm} onChangeText={setConfirm} style={styles.input}
          secureTextEntry left={<TextInput.Icon name="lock-check" icon="lock-check" />} />
        <HelperText type="error" visible={!!error}>{error}</HelperText>
        <Button mode="contained" onPress={handleRegister} loading={loading} disabled={loading} contentStyle={{ paddingVertical: 6 }}>
          Cadastrar
        </Button>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 24, backgroundColor: '#F4F3FF' },
  title: { marginBottom: 16 },
  input: { marginBottom: 8 },
});

return { default: RegisterScreen };
});

// ===================== screens/HomeScreen.js =====================
__define('screens/HomeScreen.js', () => {
const AppHeader = __require('components/AppHeader.js').default;
const { useAuth } = __require('context/AuthContext.js');
const { logout } = __require('services/authService.js');

function Stat({ label, value }) {
  return (
    <View style={styles.stat}>
      <Title>{value != null ? value : '-'}</Title>
      <Paragraph style={styles.statLabel}>{label}</Paragraph>
    </View>
  );
}

function HomeScreen({ navigation }) {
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

return { default: HomeScreen };
});

// ===================== screens/GameScreen.js =====================
__define('screens/GameScreen.js', () => {
// Jogo da Velha single-player contra o computador



const AppHeader = __require('components/AppHeader.js').default;
const Board = __require('components/Board.js').default;
const { useAuth } = __require('context/AuthContext.js');
const { getResult, getComputerMove, DIFFICULTIES } = __require('game/ticTacToe.js');
const { recordSinglePlayerResult, POINTS } = __require('services/scoreService.js');

const HUMAN = 'X';
const CPU = 'O';
const emptyBoard = () => Array(9).fill('');

function GameScreen({ navigation }) {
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

return { default: GameScreen };
});

// ===================== screens/RankingScreen.js =====================
__define('screens/RankingScreen.js', () => {
// Ranking: 4 jogadores acima, o jogador autenticado e 4 jogadores abaixo




const AppHeader = __require('components/AppHeader.js').default;
const { useAuth } = __require('context/AuthContext.js');
const { getRankingAround, seedDemoPlayers } = __require('services/scoreService.js');

function RankingScreen({ navigation }) {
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

return { default: RankingScreen };
});

// ===================== screens/LobbyScreen.js =====================
__define('screens/LobbyScreen.js', () => {
// Lobby multiplayer: criar partida, entrar em partidas abertas e ver as N partidas em andamento



const AppHeader = __require('components/AppHeader.js').default;
const { useAuth } = __require('context/AuthContext.js');
const { createMatch, joinMatch, subscribeMyMatches, subscribeOpenMatches } = __require('services/matchService.js');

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

function LobbyScreen({ navigation }) {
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

return { default: LobbyScreen };
});

// ===================== screens/OnlineGameScreen.js =====================
__define('screens/OnlineGameScreen.js', () => {
// Partida multiplayer em tempo real: cada jogador espera a vez do outro



const AppHeader = __require('components/AppHeader.js').default;
const Board = __require('components/Board.js').default;
const { useAuth } = __require('context/AuthContext.js');
const { subscribeMatch, makeMove, cancelMatch } = __require('services/matchService.js');
const { POINTS } = __require('services/scoreService.js');
const { markColors } = __require('config/theme.js');

function OnlineGameScreen({ navigation, route }) {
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

return { default: OnlineGameScreen };
});

// ===================== navigation/AppNavigator.js =====================
__define('navigation/AppNavigator.js', () => {
// Navegação em pilha simples (sem dependências extras, compatível com Expo Snack)



const { useAuth } = __require('context/AuthContext.js');

const LoginScreen = __require('screens/LoginScreen.js').default;
const RegisterScreen = __require('screens/RegisterScreen.js').default;
const HomeScreen = __require('screens/HomeScreen.js').default;
const GameScreen = __require('screens/GameScreen.js').default;
const RankingScreen = __require('screens/RankingScreen.js').default;
const LobbyScreen = __require('screens/LobbyScreen.js').default;
const OnlineGameScreen = __require('screens/OnlineGameScreen.js').default;

const publicScreens = { Login: LoginScreen, Register: RegisterScreen };
const privateScreens = {
  Home: HomeScreen,
  Game: GameScreen,
  Ranking: RankingScreen,
  Lobby: LobbyScreen,
  OnlineGame: OnlineGameScreen,
};

function AppNavigator() {
  const { user, loading } = useAuth();
  const initial = user ? 'Home' : 'Login';
  const [stack, setStack] = useState([{ name: initial, params: {} }]);

  // Ao logar/deslogar, reinicia a pilha na tela adequada
  useEffect(() => { setStack([{ name: initial, params: {} }]); }, [initial]);

  const navigation = {
    navigate: (name, params = {}) => setStack((s) => [...s, { name, params }]),
    replace: (name, params = {}) => setStack((s) => [...s.slice(0, -1), { name, params }]),
    goBack: () => setStack((s) => (s.length > 1 ? s.slice(0, -1) : s)),
    canGoBack: stack.length > 1,
  };

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (stack.length > 1) { navigation.goBack(); return true; }
      return false;
    });
    return () => sub.remove();
  }, [stack.length]);

  if (loading) {
    return <View style={styles.center}><ActivityIndicator size="large" /></View>;
  }

  const screens = user ? privateScreens : publicScreens;
  const route = stack[stack.length - 1];
  const Screen = screens[route.name] || screens[initial];
  return <Screen key={stack.length + route.name} navigation={navigation} route={route} />;
}

const styles = StyleSheet.create({ center: { flex: 1, alignItems: 'center', justifyContent: 'center' } });

return { default: AppNavigator };
});

// ===================== App.js =====================
__define('App.js', () => {
// Ponto de entrada da aplicação



const { AuthProvider } = __require('context/AuthContext.js');
const AppNavigator = __require('navigation/AppNavigator.js').default;
const { theme } = __require('config/theme.js');

function App() {
  return (
    <PaperProvider theme={theme}>
      <StatusBar style="light" />
      <AuthProvider>
        <AppNavigator />
      </AuthProvider>
    </PaperProvider>
  );
}

return { default: App };
});

export default function Root() {
  const App = __require('App.js').default;
  return <App />;
}
