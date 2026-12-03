import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';

import { api } from '@/api/client';
import { bannerMessage, fieldError, unwrap } from '@/api/errors';
import { useSession } from '@/auth/session';
import { Button, Checkbox, ErrorBanner, Muted, Screen, TextField } from '@/ui/components';

/** UC-ID-01: cadastro com aceite dos termos e do consentimento de dados de saúde (PD-03). */
export default function Register() {
  const { signIn } = useSession();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [acceptHealthDataConsent, setAcceptHealth] = useState(false);
  const register = useMutation({
    mutationFn: () =>
      unwrap(
        api.POST('/api/v1/auth/register', {
          body: { displayName: displayName.trim(), email: email.trim(), password, acceptTerms, acceptHealthDataConsent },
        }),
      ),
    onSuccess: (token) => token.accessToken && signIn(token.accessToken),
  });
  const error = register.error;
  const fields = ['displayName', 'email', 'password', 'acceptTerms', 'acceptHealthDataConsent'];

  return (
    <Screen>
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
      <TextField
        label="Senha"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete="new-password"
        textContentType="newPassword"
        hint="Mínimo de 8 caracteres."
        error={fieldError(error, 'password')}
      />
      <Checkbox
        label="Li e aceito os termos de uso e a política de privacidade."
        checked={acceptTerms}
        onChange={setAcceptTerms}
        error={fieldError(error, 'acceptTerms')}
      />
      <Checkbox
        label="Autorizo o tratamento dos meus dados de saúde (medidas, treinos, alimentação e sono) para uso no app."
        checked={acceptHealthDataConsent}
        onChange={setAcceptHealth}
        error={fieldError(error, 'acceptHealthDataConsent')}
      />
      <Muted>Os textos dos termos e do consentimento estão em validação jurídica.</Muted>
      <ErrorBanner message={bannerMessage(error, fields)} />
      <Button title="Criar conta" onPress={() => register.mutate()} loading={register.isPending} />
    </Screen>
  );
}
