import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Card, ds, DSText, Icon, PrimaryButton, SecondaryButton, TextButton, TextField, useDS } from '@/ui/inoveo';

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
          <Card level="standard" style={{ padding: ds.layout.heroPadding, gap: ds.spacing.md, alignItems: 'flex-start' }}>
            <View style={{ width: 48, height: 48, borderRadius: ds.radius.control, backgroundColor: c.brand.soft, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="mark-email-read" size={26} color={c.brand.primary} />
            </View>
            <DSText variant="cardTitle">Verifique seu e-mail</DSText>
            <DSText variant="text" tone="secondary">
              {`Se existir uma conta com ${email.trim()}, o link chega em alguns minutos. Ele vale por 30 minutos.`}
            </DSText>
            <SecondaryButton title="Voltar para entrar" onPress={() => router.dismissAll()} style={{ alignSelf: 'stretch' }} />
          </Card>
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
