import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Linking, View } from 'react-native';

import { bannerMessage, fieldError } from '@/api/errors';
import { useSession } from '@/auth/session';
import { FEEDBACK_URL } from '@/config';
import { CommunityPrivacy } from '@/features/community';
import type { Appearance } from '@/lib/preferences';
import { useTheme } from '@/ui';
import {
  Avatar,
  BottomSheet,
  Card,
  CardHeader,
  ds,
  DSScreen,
  DSText,
  Icon,
  ListRow,
  Press,
  SecondaryButton,
  SegmentedControl,
  TextButton,
  TextField,
  useConfirm,
  useDS,
} from '@/ui/inoveo';
import { radius } from '@/ui/inoveo/tokens';

import { useAccount, useDeleteAccount, useProfile } from '../api';
import { ProfileCard } from '../components/profile-card';

const APPEARANCE: { value: Appearance; label: string }[] = [
  { value: 'system', label: 'Sistema' },
  { value: 'light', label: 'Claro' },
  { value: 'dark', label: 'Escuro' },
];

const initials = (name?: string) =>
  (name ?? '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

/**
 * Aba Conta (protótipo): dados e perfil, aparência, privacidade, feedback, sair e exclusão (UC-ID-05..07, UC-PR-01/03).
 * ADR 0004 do app: o cartão da pessoa é o destaque; cada opção tem o ícone num quadrado colorido, como nos Ajustes.
 */
export function AccountScreen() {
  const { c } = useDS();
  const confirm = useConfirm();
  const { signOut } = useSession();
  const { appearance, setAppearance } = useTheme();
  const account = useAccount();
  const profile = useProfile();
  const [deleting, setDeleting] = useState(false);
  const [editing, setEditing] = useState(false);
  const showProfile = editing || profile.data?.configured === false;

  const onSignOut = async () => {
    if (await confirm('Sair da conta?', 'Você precisará entrar de novo neste aparelho.', 'Sair')) signOut({ revoke: true });
  };
  const version = [Constants.expoConfig?.name, Constants.expoConfig?.version].filter(Boolean).join(' ');

  return (
    <DSScreen
      padding={ds.layout.screenMargin}
      gap={ds.layout.groupGap}
      refreshing={account.isRefetching}
      onRefresh={() => Promise.all([account.refetch(), profile.refetch()])}>
      <DSText accessibilityRole="header" variant="pageTitle" style={{ paddingVertical: ds.spacing.xs }}>
        Conta
      </DSText>

      <Card
        level="hero"
        onPress={() => setEditing((v) => !v)}
        expanded={showProfile}
        accessibilityLabel={`${account.data?.displayName ?? 'Perfil'}, ${account.data?.email ?? ''}. ${showProfile ? 'Ocultar perfil' : 'Editar perfil'}`}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <Avatar initials={initials(account.data?.displayName)} size={60} />
        <View style={{ flex: 1, minWidth: 0 }}>
          <DSText variant="sectionTitle" numberOfLines={1}>
            {account.data?.displayName ?? ' '}
          </DSText>
          <DSText variant="meta" numberOfLines={1} style={{ marginTop: 2 }}>
            {account.data?.email ?? ' '}
          </DSText>
        </View>
        <Icon name={showProfile ? 'expand-less' : 'chevron-right'} size={22} color={c.text.secondary} />
      </Card>
      {account.error ? (
        <DSText variant="meta" tone="error">
          {account.error.message}
        </DSText>
      ) : null}
      {showProfile ? (
        profile.isPending ? (
          <ActivityIndicator color={c.text.secondary} />
        ) : (
          <ProfileCard key={profile.dataUpdatedAt} profile={profile.data} />
        )
      ) : null}
      {profile.error ? (
        <DSText variant="meta" tone="error">
          {profile.error.message}
        </DSText>
      ) : null}

      <Card level="standard" style={{ gap: ds.spacing.md }}>
        <CardHeader icon="contrast" iconColor={c.data.hydration} title="Aparência" />
        <SegmentedControl options={APPEARANCE} value={appearance} onChange={setAppearance} accessibilityLabel="Aparência" />
      </Card>

      <CommunityPrivacy />

      <Card level="list">
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: ds.spacing.md, paddingVertical: ds.layout.rowPaddingV, paddingHorizontal: ds.layout.rowPaddingH }}>
          <View style={{ width: 40, height: 40, borderRadius: radius.control, backgroundColor: ds.alpha(c.data.training, 0.16), alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="lock" size={20} color={c.data.training} />
          </View>
          <View style={{ flex: 1 }}>
            <DSText variant="text">Seus dados são privados</DSText>
            <DSText variant="meta" style={{ marginTop: 2 }}>
              Treinos, medidas, sono e refeições ficam visíveis só para você.
            </DSText>
          </View>
        </View>
        <ListRow icon="fact-check" iconColor={c.data.body} title="Questionário inicial" onPress={() => router.push('/onboarding')} divider />
        {FEEDBACK_URL ? <ListRow icon="chat" iconColor={c.data.community} title="Enviar feedback" onPress={() => Linking.openURL(FEEDBACK_URL)} divider /> : null}
        <ListRow icon="logout" title="Sair" onPress={onSignOut} trailing={<View />} divider />
      </Card>

      <SecondaryButton title="Excluir conta" danger onPress={() => setDeleting(true)} style={{ marginTop: ds.spacing.md }} />
      {version ? (
        <DSText variant="meta" style={{ textAlign: 'center' }}>
          {version}
        </DSText>
      ) : null}

      <DeleteAccountSheet visible={deleting} onClose={() => setDeleting(false)} onDeleted={() => signOut()} />
    </DSScreen>
  );
}

/** UC-ID-07: exclusão definitiva, confirmada com a senha (a API exige a senha). */
function DeleteAccountSheet({ visible, onClose, onDeleted }: { visible: boolean; onClose: () => void; onDeleted: () => void }) {
  const { c } = useDS();
  const remove = useDeleteAccount();
  const [password, setPassword] = useState('');
  const banner = bannerMessage(remove.error, ['password']);
  return (
    <BottomSheet visible={visible} onClose={onClose} title="Excluir conta">
      <View style={{ gap: ds.spacing.lg }}>
        <View style={{ width: 48, height: 48, borderRadius: radius.control, backgroundColor: c.feedback.errorSoft, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="warning" size={26} color={c.feedback.error} />
        </View>
        <DSText variant="text" tone="secondary">
          A exclusão é definitiva: perfil, objetivos, planos, sessões, medições, refeições e registros de recuperação serão
          apagados e não poderão ser recuperados.
        </DSText>
        <TextField
          label="Confirme com sua senha"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoComplete="current-password"
          error={fieldError(remove.error, 'password')}
        />
        {banner ? (
          <DSText variant="meta" tone="error">
            {banner}
          </DSText>
        ) : null}
        <Press
          onPress={() => remove.mutate(password, { onSuccess: onDeleted })}
          disabled={!password || remove.isPending}
          accessibilityRole="button"
          accessibilityLabel="Excluir minha conta"
          style={{ height: 54, borderRadius: radius.pill, backgroundColor: c.feedback.error, alignItems: 'center', justifyContent: 'center', opacity: password ? 1 : 0.4 }}>
          {remove.isPending ? (
            <ActivityIndicator color={c.text.onBrand} />
          ) : (
            <DSText variant="cardTitle" style={{ color: c.background.primary }}>
              Excluir minha conta
            </DSText>
          )}
        </Press>
        <TextButton title="Cancelar" onPress={onClose} style={{ alignSelf: 'center' }} />
      </View>
    </BottomSheet>
  );
}
