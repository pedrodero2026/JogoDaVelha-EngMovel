import React, { useState } from 'react';
import { View, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { TextInput, Button, Title, Paragraph, HelperText } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { login, translateAuthError } from '../services/authService';

export default function LoginScreen({ navigation }) {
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
