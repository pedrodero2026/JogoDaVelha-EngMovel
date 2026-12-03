// Navegação em pilha simples (sem dependências extras, compatível com Expo Snack)
import React, { useEffect, useState } from 'react';
import { BackHandler, View, StyleSheet } from 'react-native';
import { ActivityIndicator } from 'react-native-paper';
import { useAuth } from '../context/AuthContext';

import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import HomeScreen from '../screens/HomeScreen';
import GameScreen from '../screens/GameScreen';
import RankingScreen from '../screens/RankingScreen';
import LobbyScreen from '../screens/LobbyScreen';
import OnlineGameScreen from '../screens/OnlineGameScreen';

const publicScreens = { Login: LoginScreen, Register: RegisterScreen };
const privateScreens = {
  Home: HomeScreen,
  Game: GameScreen,
  Ranking: RankingScreen,
  Lobby: LobbyScreen,
  OnlineGame: OnlineGameScreen,
};

export default function AppNavigator() {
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
