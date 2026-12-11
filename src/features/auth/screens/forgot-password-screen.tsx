import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { DSText, Icon, PrimaryButton, SecondaryButton, TextButton, TextField, useDS } from '@/ui/inoveo';
import { fontFamily } from '@/ui/inoveo/tokens';

import { usePasswordRecovery } from '../api';
import { AuthLayout } from '../components/auth-layout';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** UC-ID-06: pedir o link de nova senha. A resposta é a mesma, exista ou não a conta (RN-ID-05). */
export function ForgotPasswordScreen() {
  const { c } = useDS();
  const [email, setEmail] = useState('');
  const [localError, setLocalError] = useState<string>();
  const request = usePasswordRecovery();
  const submit = () => {
    if (!EMAIL.test(email.trim())) {
      setLocalError('Informe um e-mail válido.');
      return;
    }
    setLocalError(undefined);
    request.mutate(email.trim());
  };

  return (
    <AuthLayout title="Recuperar senha" subtitle="Enviamos um link para você criar uma nova senha." onBack={() => router.back()}>
      {request.isSuccess ? (
        <>
          <View style={{ backgroundColor: c.surface.primary, borderWidth: 1, borderColor: c.border.subtle, borderRadius: 22, padding: 22, gap: 14, alignItems: 'flex-start' }}>
            <View style={{ width: 48, height: 48, borderRadius: 14, backgroundColor: c.brand.soft, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="mark-email-read" size={26} color={c.brand.primary} />
            </View>
            <DSText style={{ fontFamily: fontFamily[700], fontSize: 18 }}>Verifique seu e-mail</DSText>
            <DSText tone="secondary" style={{ fontSize: 14, lineHeight: 21 }}>
              {`Se existir uma conta com ${email.trim()}, o link chega em alguns minutos. Ele vale por 30 minutos.`}
            </DSText>
            <SecondaryButton title="Voltar para entrar" onPress={() => router.dismissAll()} style={{ alignSelf: 'stretch' }} />
          </View>
          <TextButton title="Já tenho o código do link" onPress={() => router.push('/reset-password')} style={{ alignSelf: 'center' }} />
        </>
      ) : (
        <>
          <TextField
            label="E-mail da conta"
            value={email}
            onChangeText={setEmail}
            placeholder="voce@email.com"
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            onSubmitEditing={submit}
            error={localError ?? request.error?.message}
          />
          <PrimaryButton title="Enviar link" onPress={submit} loading={request.isPending} loadingTitle="Enviando…" />
        </>
      )}
    </AuthLayout>
  );
}
