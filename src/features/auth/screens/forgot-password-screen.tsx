import { router } from 'expo-router';
import { useState } from 'react';

import { Button, Card, FieldError, T, TextButton, TextField } from '@/ui';

import { usePasswordRecovery } from '../api';
import { AuthLayout } from '../components/auth-layout';

/** UC-ID-06: pedir o link de nova senha. A resposta é a mesma, exista ou não a conta (RN-ID-05). */
export function ForgotPasswordScreen() {
  const [email, setEmail] = useState('');
  const request = usePasswordRecovery();

  if (request.isSuccess) {
    return (
      <AuthLayout title="Recuperar senha" onBack={() => router.back()}>
        <Card gap={12}>
          <T variant="bodySm">
            Se houver uma conta com <T variant="bodySm" weight="bold">{email.trim()}</T>, enviamos um link para criar uma
            nova senha. Ele vale por 30 minutos.
          </T>
          <Button title="Voltar para entrar" variant="secondary" onPress={() => router.dismissAll()} />
        </Card>
        <TextButton title="Já tenho o código do link" onPress={() => router.push('/reset-password')} style={{ alignSelf: 'center' }} />
      </AuthLayout>
    );
  }
  return (
    <AuthLayout title="Recuperar senha" subtitle="Informe o e-mail da sua conta. Enviaremos um link para criar uma nova senha." onBack={() => router.back()}>
      <TextField label="E-mail" value={email} onChangeText={setEmail} autoCapitalize="none" autoComplete="email" keyboardType="email-address" />
      <FieldError message={request.error?.message} />
      <Button title="Enviar link" onPress={() => request.mutate(email.trim())} loading={request.isPending} disabled={!email.trim()} />
    </AuthLayout>
  );
}
