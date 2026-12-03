// Serviço de autenticação: cadastro, login e logout no Firebase Auth
import { auth, db, FieldValue } from '../config/firebase';

export async function register(name, email, password) {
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

export function login(email, password) {
  return auth.signInWithEmailAndPassword(email.trim(), password);
}

export function logout() {
  return auth.signOut();
}

export function translateAuthError(error) {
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
