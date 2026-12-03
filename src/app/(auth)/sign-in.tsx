import { useMutation } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useState } from 'react';

import { api } from '@/api/client';
import { bannerMessage, fieldError, unwrap } from '@/api/errors';
import { useSession } from '@/auth/session';
import { Button, ErrorBanner, Muted, Screen, TextField, Title } from '@/ui/components';

export default function SignIn() {
  const { signIn } = useSession();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const login = useMutation({
    mutationFn: () => unwrap(api.POST('/api/v1/auth/login', { body: { email: email.trim(), password } })),
    onSuccess: (token) => token.accessToken && signIn(token.accessToken),
  });

  return (
    <Screen>
      <Title style={{ marginTop: 48 }}>SaaS Fitness</Title>
      <Muted>Treino, alimentação, recuperação e evolução em um só lugar.</Muted>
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
      <TextField
        label="Senha"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete="current-password"
        textContentType="password"
        onSubmitEditing={() => login.mutate()}
        error={fieldError(login.error, 'password')}
      />
      <ErrorBanner message={bannerMessage(login.error, ['email', 'password'])} />
      <Button title="Entrar" onPress={() => login.mutate()} loading={login.isPending} />
      <Button title="Criar conta" variant="secondary" onPress={() => router.push('/register')} />
      <Button title="Esqueci minha senha" variant="link" onPress={() => router.push('/forgot-password')} />
    </Screen>
  );
}
