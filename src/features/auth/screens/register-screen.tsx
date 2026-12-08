import { router } from 'expo-router';
import { useState } from 'react';
import { Linking, View } from 'react-native';

import { bannerMessage, fieldError } from '@/api/errors';
import { Button, CheckboxRow, FieldError, Muted, T, TextField } from '@/ui';

import { useLegalDocuments, useRegister } from '../api';
import { AuthLayout } from '../components/auth-layout';
import { PasswordField } from '../components/password-field';

const DOCUMENT_LABELS: Record<string, string> = {
  TERMS_OF_USE: 'Termos de uso',
  PRIVACY_POLICY: 'Política de privacidade',
  HEALTH_DATA: 'Consentimento de dados de saúde',
};

/** Só abre endereços web: o endereço vem do servidor, mas não deve abrir outro tipo de link. */
function openDocument(url: string) {
  if (/^https?:\/\//i.test(url)) {
    void Linking.openURL(url);
  }
}

/**
 * UC-ID-01: cadastro com aceite dos termos e do consentimento de dados de saúde (PD-03). Os links e as versões dos
 * documentos vêm do servidor; sem eles publicados, o cadastro fica fechado (ADR 0019, V-02).
 */
export function RegisterScreen() {
  const register = useRegister();
  const legal = useLegalDocuments();
  const documents = legal.data?.documents ?? [];
  const closed = legal.data?.registrationAvailable === false;
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [acceptHealthDataConsent, setAcceptHealth] = useState(false);
  const [missingConsent, setMissingConsent] = useState(false);
  const ready = acceptTerms && acceptHealthDataConsent && !closed;
  const error = register.error;

  const submit = () => {
    if (closed) {
      return;
    }
    if (!ready) {
      setMissingConsent(true);
      return;
    }
    setMissingConsent(false);
    const acceptedDocumentVersions = documents.length
      ? Object.fromEntries(documents.map((d) => [d.type ?? '', d.version ?? '']))
      : undefined;
    register.mutate({
      displayName: displayName.trim(),
      email: email.trim(),
      password,
      acceptTerms,
      acceptHealthDataConsent,
      acceptedDocumentVersions,
    });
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
        {documents.length > 0 && (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 16, rowGap: 4, paddingTop: 4 }}>
            {documents.map((d) => (
              <T
                key={d.type}
                variant="bodySm"
                weight="semibold"
                color="accentInk"
                accessibilityRole="link"
                onPress={() => d.url && openDocument(d.url)}>
                {DOCUMENT_LABELS[d.type ?? ''] ?? d.type}
              </T>
            ))}
          </View>
        )}
      </View>
      <Muted size={13}>Os textos dos termos e do consentimento estão em validação jurídica.</Muted>
      <FieldError
        message={
          closed
            ? 'O cadastro está temporariamente indisponível. Tente novamente mais tarde.'
            : missingConsent && !ready
            ? 'Para criar a conta, aceite os termos e autorize o uso dos dados de saúde.'
            : bannerMessage(error, ['displayName', 'email', 'password', 'acceptTerms', 'acceptHealthDataConsent'])
        }
      />
      <Button title="Criar conta" onPress={submit} loading={register.isPending} dimmed={!ready} />
    </AuthLayout>
  );
}
