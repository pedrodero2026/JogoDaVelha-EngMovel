// Serviço de partidas multiplayer por turnos (coleção "matches")
import { db, FieldValue } from '../config/firebase';
import { getResult } from '../game/ticTacToe';
import { POINTS } from './scoreService';

const matches = db.collection('matches');
const sortByUpdated = (list) =>
  list.sort((a, b) => ((b.updatedAt && b.updatedAt.toMillis()) || 0) - ((a.updatedAt && a.updatedAt.toMillis()) || 0));

export async function createMatch(user) {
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

export function joinMatch(matchId, user) {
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
export function makeMove(matchId, index, uid) {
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

export function cancelMatch(matchId) {
  return matches.doc(matchId).update({ status: 'canceled', updatedAt: FieldValue.serverTimestamp() });
}

export function subscribeMatch(matchId, cb, onError) {
  return matches.doc(matchId).onSnapshot((s) => cb(s.exists ? { id: s.id, ...s.data() } : null), onError);
}

// Partidas abertas aguardando adversário (ordenação no cliente para dispensar índices compostos)
export function subscribeOpenMatches(uid, cb, onError) {
  return matches.where('status', '==', 'waiting').onSnapshot((snap) => {
    cb(sortByUpdated(snap.docs.map((d) => ({ id: d.id, ...d.data() })).filter((m) => m.playerX.uid !== uid)));
  }, onError);
}

// Todas as partidas (N partidas simultâneas) das quais o usuário participa
export function subscribeMyMatches(uid, cb, onError) {
  return matches.where('players', 'array-contains', uid).onSnapshot((snap) => {
    cb(sortByUpdated(snap.docs.map((d) => ({ id: d.id, ...d.data() })).filter((m) => m.status !== 'canceled')));
  }, onError);
}
