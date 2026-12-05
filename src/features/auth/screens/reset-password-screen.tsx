import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { bannerMessage, fieldError } from '@/api/errors';
import { Button, Card, FieldError, T, TextField } from '@/ui';

import { usePasswordReset } from '../api';
import { AuthLayout } from '../components/auth-layout';
import { PasswordField } from '../components/password-field';

/** Redefinição com o token do link (aberto pelo app em `/reset-password?token=…`, ou colado). */
export function ResetPasswordScreen() {
  const params = useLocalSearchParams<{ token?: string }>();
  const [token, setToken] = useState(params.token ?? '');
  const [newPassword, setPassword] = useState('');
  const reset = usePasswordReset();
  const error = reset.error;
  const leave = () => (router.canDismiss() ? router.dismissAll() : router.replace('/sign-in'));

  if (reset.isSuccess) {
    return (
      <AuthLayout title="Senha alterada" onBack={leave}>
        <Card gap={12}>
          <T variant="bodySm">Entre com a nova senha. As outras sessões da conta foram encerradas.</T>
          <Button title="Ir para entrar" onPress={leave} />
        </Card>
      </AuthLayout>
    );
  }
  return (
    <AuthLayout title="Nova senha" onBack={leave}>
      {params.token ? null : (
        <TextField label="Código do link" value={token} onChangeText={setToken} autoCapitalize="none" error={fieldError(error, 'token')} />
      )}
      <PasswordField
        label="Nova senha"
        value={newPassword}
        onChangeText={setPassword}
        placeholder="Mínimo de 8 caracteres"
        autoComplete="new-password"
        error={fieldError(error, 'newPassword')}
      />
      <FieldError message={bannerMessage(error, params.token ? ['newPassword'] : ['token', 'newPassword'])} />
      <Button title="Salvar nova senha" onPress={() => reset.mutate({ token: token.trim(), newPassword })} loading={reset.isPending} />
    </AuthLayout>
  );
}
