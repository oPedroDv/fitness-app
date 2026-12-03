import { useMutation } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useState } from 'react';

import { api } from '@/api/client';
import { unwrap } from '@/api/errors';
import { Body, Button, ErrorBanner, Screen, TextField } from '@/ui/components';

/** UC-ID-06: a resposta é sempre a mesma, exista ou não a conta (RN-ID-05). */
export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const request = useMutation({
    mutationFn: () => unwrap(api.POST('/api/v1/auth/password-recovery', { body: { email: email.trim() } })),
  });

  if (request.isSuccess) {
    return (
      <Screen>
        <Body>
          Se houver uma conta com esse e-mail, enviamos um link para criar uma nova senha. Ele vale por 30 minutos.
        </Body>
        <Button title="Já tenho o código do link" variant="secondary" onPress={() => router.push('/reset-password')} />
        <Button title="Voltar para o login" variant="link" onPress={() => router.dismissAll()} />
      </Screen>
    );
  }
  return (
    <Screen>
      <Body>Informe o e-mail da sua conta.</Body>
      <TextField label="E-mail" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
      <ErrorBanner message={request.error?.message} />
      <Button title="Enviar link" onPress={() => request.mutate()} loading={request.isPending} />
    </Screen>
  );
}
