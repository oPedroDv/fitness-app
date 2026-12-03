import { router } from 'expo-router';
import { Alert, Linking, Platform } from 'react-native';

import { useSession } from '@/auth/session';
import { FEEDBACK_URL } from '@/config';
import { useAccount, useProfile } from '@/features/account/api';
import { formatDate, formatNumber } from '@/lib/format';
import { EXPERIENCE_LEVEL, label, MODALITY } from '@/lib/labels';
import { Body, Button, Card, ErrorBanner, Muted, Screen, Section } from '@/ui/components';

export default function AccountTab() {
  const { signOut } = useSession();
  const account = useAccount();
  const profile = useProfile();
  const p = profile.data;

  const confirmSignOut = () => {
    if (Platform.OS === 'web') return signOut({ revoke: true });
    Alert.alert('Sair', 'Deseja sair desta conta neste aparelho?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Sair', style: 'destructive', onPress: () => signOut({ revoke: true }) },
    ]);
  };

  return (
    <Screen refreshing={account.isRefetching} onRefresh={() => Promise.all([account.refetch(), profile.refetch()])}>
      <Section title="Conta">
        <Card>
          <Body style={{ fontWeight: '600' }}>{account.data?.displayName}</Body>
          <Muted>{account.data?.email}</Muted>
          {account.data?.createdAt ? <Muted>Desde {formatDate(account.data.createdAt)}</Muted> : null}
        </Card>
        <ErrorBanner message={account.error?.message} />
      </Section>

      <Section title="Perfil" action={<Button title="Editar" variant="link" onPress={() => router.push('/profile')} />}>
        <Card>
          {p?.configured ? (
            <>
              <Body>{p.modalities?.map((m) => label(MODALITY, m)).join(', ')}</Body>
              <Muted>
                {label(EXPERIENCE_LEVEL, p.experienceLevel)}
                {p.heightCm ? ` · ${formatNumber(p.heightCm)} cm` : ''}
                {p.birthDate ? ` · nascimento ${formatDate(p.birthDate)}` : ''}
              </Muted>
            </>
          ) : (
            <Muted>Perfil ainda não configurado.</Muted>
          )}
        </Card>
      </Section>

      {FEEDBACK_URL ? (
        <Button title="Enviar sugestão ou problema" variant="secondary" onPress={() => Linking.openURL(FEEDBACK_URL)} />
      ) : null}
      <Button title="Sair" variant="secondary" onPress={confirmSignOut} />
      <Button title="Excluir conta" variant="link" onPress={() => router.push('/delete-account')} />
    </Screen>
  );
}
