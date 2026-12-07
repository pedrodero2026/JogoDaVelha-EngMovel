import React, { useState } from 'react';
import { StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { TextInput, Button, Title, HelperText } from 'react-native-paper';
import AppHeader from '../components/AppHeader';
import { register, translateAuthError } from '../services/authService';

// Apenas os campos necessários: nome (exibido no ranking), e-mail e senha
export default function RegisterScreen({ navigation }) {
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
