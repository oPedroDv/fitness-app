import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { bannerMessage, fieldError } from '@/api/errors';
import { DSText, PrimaryButton, TextButton, TextField } from '@/ui/inoveo';

import { useLogin } from '../api';
import { AuthLayout } from '../components/auth-layout';
import { PasswordField } from '../components/password-field';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** UC-ID-02: entrar com e-mail e senha (protótipo "Entrar"). */
export function SignInScreen() {
  const login = useLogin();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [localError, setLocalError] = useState<string>();
  const submit = () => {
    if (!EMAIL.test(email.trim())) {
      setLocalError('Informe um e-mail válido.');
      return;
    }
    setLocalError(undefined);
    login.mutate({ email: email.trim(), password });
  };
  const banner = localError ?? bannerMessage(login.error, ['email', 'password']);

  return (
    <AuthLayout
      title="Bem-vindo"
      titleLight="de volta."
      subtitle="Seu treino continua de onde parou."
      formTitle="Entrar na sua conta"
      footer={
        <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6, marginTop: 12 }}>
          <DSText variant="text" tone="secondary">
            Ainda não tem conta?
          </DSText>
          <TextButton title="Criar conta" tone="brand" onPress={() => router.push('/register')} />
        </View>
      }>
      <TextField
        label="E-mail"
        value={email}
        onChangeText={setEmail}
        placeholder="voce@email.com"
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
        placeholder="••••••••"
        autoComplete="current-password"
        textContentType="password"
        onSubmitEditing={submit}
        error={fieldError(login.error, 'password')}
      />
      {banner ? (
        <DSText accessibilityRole="alert" variant="meta" tone="error">
          {banner}
        </DSText>
      ) : null}
      <PrimaryButton title="Entrar" onPress={submit} loading={login.isPending} loadingTitle="Entrando…" />
      <TextButton title="Esqueci minha senha" onPress={() => router.push('/forgot-password')} style={{ alignSelf: 'center' }} />
    </AuthLayout>
  );
}
