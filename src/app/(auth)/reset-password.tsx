import { useMutation } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { api } from '@/api/client';
import { bannerMessage, fieldError, unwrap } from '@/api/errors';
import { Body, Button, ErrorBanner, Screen, TextField } from '@/ui/components';

/** Redefinição com o token do link (aberto pelo app via `fitnessapp://reset-password?token=…` ou colado). */
export default function ResetPassword() {
  const params = useLocalSearchParams<{ token?: string }>();
  const [token, setToken] = useState(params.token ?? '');
  const [newPassword, setPassword] = useState('');
  const reset = useMutation({
    mutationFn: () => unwrap(api.POST('/api/v1/auth/password-reset', { body: { token: token.trim(), newPassword } })),
  });
  const error = reset.error;

  if (reset.isSuccess) {
    return (
      <Screen>
        <Body>Senha alterada. Entre com a nova senha; as outras sessões foram encerradas.</Body>
        <Button title="Ir para o login" onPress={() => router.dismissAll()} />
      </Screen>
    );
  }
  return (
    <Screen>
      {params.token ? null : (
        <TextField label="Código do link" value={token} onChangeText={setToken} autoCapitalize="none" error={fieldError(error, 'token')} />
      )}
      <TextField
        label="Nova senha"
        value={newPassword}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete="new-password"
        error={fieldError(error, 'newPassword')}
      />
      <ErrorBanner message={bannerMessage(error, params.token ? ['newPassword'] : ['token', 'newPassword'])} />
      <Button title="Salvar nova senha" onPress={() => reset.mutate()} loading={reset.isPending} />
    </Screen>
  );
}
