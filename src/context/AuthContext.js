// Contexto global de autenticação: expõe o usuário logado e seu perfil (Firestore)
import React, { createContext, useContext, useEffect, useState } from 'react';
import { auth, db } from '../config/firebase';

const AuthContext = createContext({ user: null, profile: null, loading: true });

export function AuthProvider({ children }) {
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

export const useAuth = () => useContext(AuthContext);
