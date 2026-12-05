import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { bannerMessage, fieldError } from '@/api/errors';
import { Button, CheckboxRow, FieldError, Muted, T, TextField } from '@/ui';

import { useRegister } from '../api';
import { AuthLayout } from '../components/auth-layout';
import { PasswordField } from '../components/password-field';

/** UC-ID-01: cadastro com aceite dos termos e do consentimento de dados de saúde (PD-03). */
export function RegisterScreen() {
  const register = useRegister();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [acceptHealthDataConsent, setAcceptHealth] = useState(false);
  const [missingConsent, setMissingConsent] = useState(false);
  const ready = acceptTerms && acceptHealthDataConsent;
  const error = register.error;

  const submit = () => {
    if (!ready) {
      setMissingConsent(true);
      return;
    }
    setMissingConsent(false);
    register.mutate({ displayName: displayName.trim(), email: email.trim(), password, acceptTerms, acceptHealthDataConsent });
  };

  return (
    <AuthLayout title="Criar conta" onBack={() => router.back()}>
      <TextField label="Nome" value={displayName} onChangeText={setDisplayName} autoComplete="name" error={fieldError(error, 'displayName')} />
      <TextField
        label="E-mail"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        error={fieldError(error, 'email')}
      />
      <PasswordField
        label="Senha"
        value={password}
        onChangeText={setPassword}
        placeholder="Mínimo de 8 caracteres"
        autoComplete="new-password"
        textContentType="newPassword"
        error={fieldError(error, 'password')}
      />
      <View>
        <CheckboxRow label="Li e aceito os termos de uso e a política de privacidade." checked={acceptTerms} onChange={setAcceptTerms}>
          <T variant="bodySm">
            Li e aceito os <T variant="bodySm" weight="semibold" color="accentInk">termos de uso</T> e a{' '}
            <T variant="bodySm" weight="semibold" color="accentInk">política de privacidade</T>.
          </T>
        </CheckboxRow>
        <FieldError message={fieldError(error, 'acceptTerms')} />
        <CheckboxRow
          label="Autorizo o tratamento dos meus dados de saúde (medidas, treinos, alimentação e sono) para uso no app."
          checked={acceptHealthDataConsent}
          onChange={setAcceptHealth}
        />
        <FieldError message={fieldError(error, 'acceptHealthDataConsent')} />
      </View>
      <Muted size={13}>Os textos dos termos e do consentimento estão em validação jurídica.</Muted>
      <FieldError
        message={
          missingConsent && !ready
            ? 'Para criar a conta, aceite os termos e autorize o uso dos dados de saúde.'
            : bannerMessage(error, ['displayName', 'email', 'password', 'acceptTerms', 'acceptHealthDataConsent'])
        }
      />
      <Button title="Criar conta" onPress={submit} loading={register.isPending} dimmed={!ready} />
    </AuthLayout>
  );
}
