import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { bannerMessage, fieldError } from '@/api/errors';
import { DSText, Icon, PrimaryButton, TextField, useDS } from '@/ui/inoveo';
import { fontFamily } from '@/ui/inoveo/tokens';

import { usePasswordReset } from '../api';
import { AuthLayout } from '../components/auth-layout';
import { PasswordField } from '../components/password-field';

/** Redefinição com o token do link (aberto pelo app em `/reset-password?token=…`, ou colado). */
export function ResetPasswordScreen() {
  const { c } = useDS();
  const params = useLocalSearchParams<{ token?: string }>();
  const [token, setToken] = useState(params.token ?? '');
  const [newPassword, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [localError, setLocalError] = useState<string>();
  const reset = usePasswordReset();
  const error = reset.error;
  const leave = () => (router.canDismiss() ? router.dismissAll() : router.replace('/sign-in'));
  const submit = () => {
    if (newPassword.length < 8) {
      setLocalError('Use pelo menos 8 caracteres.');
      return;
    }
    if (newPassword !== confirmation) {
      setLocalError('As senhas não coincidem.');
      return;
    }
    setLocalError(undefined);
    reset.mutate({ token: token.trim(), newPassword });
  };
  const banner = localError ?? bannerMessage(error, params.token ? ['newPassword'] : ['token', 'newPassword']);

  if (reset.isSuccess) {
    return (
      <AuthLayout title="Senha alterada" onBack={leave} backIcon="close">
        <View style={{ backgroundColor: c.surface.primary, borderWidth: 1, borderColor: c.border.subtle, borderRadius: 22, padding: 22, gap: 14, alignItems: 'flex-start' }}>
          <View style={{ width: 48, height: 48, borderRadius: 14, backgroundColor: c.brand.soft, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="check-circle" size={26} color={c.brand.primary} />
          </View>
          <DSText tone="secondary" style={{ fontSize: 14, lineHeight: 21 }}>
            Entre com a nova senha. As outras sessões da conta foram encerradas.
          </DSText>
          <PrimaryButton title="Ir para entrar" onPress={leave} style={{ alignSelf: 'stretch' }} />
        </View>
      </AuthLayout>
    );
  }
  return (
    <AuthLayout title="Nova senha" subtitle="Escolha uma senha com pelo menos 8 caracteres." onBack={leave} backIcon="close">
      {params.token ? null : (
        <TextField label="Código do link" value={token} onChangeText={setToken} autoCapitalize="none" error={fieldError(error, 'token')} />
      )}
      <PasswordField label="Nova senha" value={newPassword} onChangeText={setPassword} autoComplete="new-password" error={fieldError(error, 'newPassword')} />
      <PasswordField label="Confirmar senha" value={confirmation} onChangeText={setConfirmation} autoComplete="new-password" onSubmitEditing={submit} />
      {banner ? (
        <DSText accessibilityRole="alert" style={{ fontFamily: fontFamily[600], fontSize: 13, color: c.feedback.error }}>
          {banner}
        </DSText>
      ) : null}
      <PrimaryButton title="Salvar senha" onPress={submit} loading={reset.isPending} loadingTitle="Salvando…" />
    </AuthLayout>
  );
}
