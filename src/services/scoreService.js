// Serviço de pontuação e ranking (coleções "users" e "games")
import { db, FieldValue } from '../config/firebase';

export const POINTS = { facil: 5, medio: 10, dificil: 20, online: 15 };

// Registra o resultado de uma partida contra o computador.
// O jogador só pontua quando VENCE o computador.
export async function recordSinglePlayerResult(uid, result, difficulty) {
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
export async function getRankingAround(uid) {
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

export async function seedDemoPlayers() {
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
