import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { bannerMessage, fieldError } from '@/api/errors';
import { Button, FieldError, T, TextButton, TextField } from '@/ui';

import { useLogin } from '../api';
import { AuthLayout } from '../components/auth-layout';
import { PasswordField } from '../components/password-field';

/** UC-ID-02: entrar com e-mail e senha. */
export function SignInScreen() {
  const login = useLogin();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const submit = () => login.mutate({ email: email.trim(), password });

  return (
    <AuthLayout title="Entrar" subtitle="Treino, alimentação e recuperação em um só lugar.">
      <TextField
        label="E-mail"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        textContentType="emailAddress"
        error={fieldError(login.error, 'email')}
      />
      <PasswordField
        label="Senha"
        value={password}
        onChangeText={setPassword}
        autoComplete="current-password"
        textContentType="password"
        onSubmitEditing={submit}
        error={fieldError(login.error, 'password')}
      />
      <FieldError message={bannerMessage(login.error, ['email', 'password'])} />
      <Button title="Entrar" onPress={submit} loading={login.isPending} />
      <TextButton title="Esqueci minha senha" onPress={() => router.push('/forgot-password')} style={{ alignSelf: 'center' }} />
      <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 4, marginTop: 12 }}>
        <T variant="bodySm" color="muted">Não tem conta?</T>
        <TextButton title="Criar conta" onPress={() => router.push('/register')} />
      </View>
    </AuthLayout>
  );
}
