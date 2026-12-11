import { router } from 'expo-router';
import { useState } from 'react';
import { Linking, View } from 'react-native';

import { bannerMessage, fieldError } from '@/api/errors';
import { DSText, PrimaryButton, TextField, useDS } from '@/ui/inoveo';
import { fontFamily } from '@/ui/inoveo/tokens';

import { useLegalDocuments, useRegister } from '../api';
import { AuthLayout } from '../components/auth-layout';
import { CheckRow } from '../components/check-row';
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
  const { c } = useDS();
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

  const strong = { fontFamily: fontFamily[700], color: c.text.primary } as const;
  const text = { fontSize: 14, lineHeight: 20, color: c.text.secondary } as const;
  const err = (message?: string) => (message ? <DSText variant="caption" tone="error">{message}</DSText> : null);
  const banner = closed
    ? 'O cadastro está temporariamente indisponível. Tente novamente mais tarde.'
    : missingConsent && !ready
      ? 'Para criar a conta, aceite os termos e autorize o uso dos dados de saúde.'
      : bannerMessage(error, ['displayName', 'email', 'password', 'acceptTerms', 'acceptHealthDataConsent']);

  return (
    <AuthLayout
      title="Criar conta"
      subtitle="Seus dados ficam privados. Só você vê seus treinos, medidas e refeições."
      onBack={() => router.back()}>
      <TextField
        label="Nome"
        value={displayName}
        onChangeText={setDisplayName}
        placeholder="Como quer ser chamado"
        autoComplete="name"
        error={fieldError(error, 'displayName')}
      />
      <TextField
        label="E-mail"
        value={email}
        onChangeText={setEmail}
        placeholder="voce@email.com"
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        error={fieldError(error, 'email')}
      />
      <PasswordField
        label="Senha"
        value={password}
        onChangeText={setPassword}
        placeholder="••••••••"
        hint={password && password.length < 8 ? 'Use pelo menos 8 caracteres' : 'Mínimo de 8 caracteres'}
        autoComplete="new-password"
        textContentType="newPassword"
        error={fieldError(error, 'password')}
      />
      <View>
        <CheckRow label="Li e aceito os termos de uso e a política de privacidade." checked={acceptTerms} onChange={setAcceptTerms}>
          <DSText style={text}>
            Li e aceito os <DSText style={[text, strong]}>Termos de uso</DSText> e a{' '}
            <DSText style={[text, strong]}>Política de privacidade</DSText>.
          </DSText>
        </CheckRow>
        {err(fieldError(error, 'acceptTerms'))}
        <CheckRow
          label="Autorizo o tratamento dos meus dados de saúde (medidas, treinos, alimentação e sono) para uso no app."
          checked={acceptHealthDataConsent}
          onChange={setAcceptHealth}>
          <DSText style={text}>
            Autorizo o tratamento dos meus <DSText style={[text, strong]}>dados de saúde</DSText> (medidas, treinos,
            alimentação e sono) para uso no app.
          </DSText>
        </CheckRow>
        {err(fieldError(error, 'acceptHealthDataConsent'))}
        {documents.length > 0 && (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 16, rowGap: 4, paddingTop: 6, paddingLeft: 36 }}>
            {documents.map((d) => (
              <DSText
                key={d.type}
                accessibilityRole="link"
                onPress={() => d.url && openDocument(d.url)}
                style={{ fontFamily: fontFamily[700], fontSize: 13, color: c.brand.primary }}>
                {DOCUMENT_LABELS[d.type ?? ''] ?? d.type}
              </DSText>
            ))}
          </View>
        )}
      </View>
      <DSText variant="caption" tone="tertiary">Os textos dos termos e do consentimento estão em validação jurídica.</DSText>
      {banner ? <DSText accessibilityRole="alert" style={{ fontFamily: fontFamily[600], fontSize: 13, color: c.feedback.error }}>{banner}</DSText> : null}
      <View style={{ opacity: ready ? 1 : 0.4, marginTop: 6 }}>
        <PrimaryButton title="Criar conta" onPress={submit} loading={register.isPending} loadingTitle="Criando conta…" />
      </View>
    </AuthLayout>
  );
}
