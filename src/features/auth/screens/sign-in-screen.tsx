import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { bannerMessage, fieldError } from '@/api/errors';
import { DSText, PrimaryButton, TextButton, TextField, useDS } from '@/ui/inoveo';
import { fontFamily } from '@/ui/inoveo/tokens';

import { useLogin } from '../api';
import { AuthLayout } from '../components/auth-layout';
import { PasswordField } from '../components/password-field';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** UC-ID-02: entrar com e-mail e senha (protótipo "Entrar"). */
export function SignInScreen() {
  const { c } = useDS();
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
      title="Bem-vindo de volta"
      subtitle="Entre para continuar seus treinos e registros."
      footer={
        <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6, marginTop: 12 }}>
          <DSText tone="secondary" style={{ fontSize: 14 }}>Ainda não tem conta?</DSText>
          <TextButton title="Criar conta" onPress={() => router.push('/register')} />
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
        <DSText accessibilityRole="alert" style={{ fontFamily: fontFamily[600], fontSize: 13, color: c.feedback.error }}>
          {banner}
        </DSText>
      ) : null}
      <PrimaryButton title="Entrar" onPress={submit} loading={login.isPending} loadingTitle="Entrando…" />
      <TextButton title="Esqueci minha senha" onPress={() => router.push('/forgot-password')} style={{ alignSelf: 'center' }} />
    </AuthLayout>
  );
}
