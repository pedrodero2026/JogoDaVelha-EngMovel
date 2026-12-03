// Regras do Jogo da Velha e inteligência artificial do computador (Minimax)
export const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

// Retorna { winner: 'X'|'O'|'draw', line } ou null se o jogo continua
export function getResult(board) {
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
export const DIFFICULTIES = {
  facil: { label: 'Fácil', smart: 0.25 },
  medio: { label: 'Médio', smart: 0.6 },
  dificil: { label: 'Difícil', smart: 0.85 },
};

export function getComputerMove(board, ai, difficulty) {
  const free = emptyCells(board);
  if (Math.random() < DIFFICULTIES[difficulty].smart) return bestMove(board, ai);
  return free[Math.floor(Math.random() * free.length)];
}
