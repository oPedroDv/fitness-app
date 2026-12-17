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
  DSScreen,
  DSText,
  Icon,
  type IconName,
  Press,
  RadialTint,
  SegmentedControl,
  TextButton,
  TextField,
  useConfirm,
  useDS,
} from '@/ui/inoveo';
import { fontFamily, radius } from '@/ui/inoveo/tokens';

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

/** Aba Conta (protótipo): dados e perfil, aparência, privacidade, feedback, sair e exclusão (UC-ID-05..07, UC-PR-01/03). */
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
  const card = { backgroundColor: c.surface.primary, borderWidth: 1, borderColor: c.border.subtle } as const;

  const onSignOut = async () => {
    if (await confirm('Sair da conta?', 'Você precisará entrar de novo neste aparelho.', 'Sair')) signOut({ revoke: true });
  };
  const version = [Constants.expoConfig?.name, Constants.expoConfig?.version].filter(Boolean).join(' ');

  return (
    <DSScreen padding={20} gap={16} refreshing={account.isRefetching} onRefresh={() => Promise.all([account.refetch(), profile.refetch()])}>
      <DSText accessibilityRole="header" variant="titlePage" style={{ paddingVertical: 4 }}>
        Conta
      </DSText>

      <Press
        onPress={() => setEditing((v) => !v)}
        pressedScale={1}
        accessibilityRole="button"
        accessibilityState={{ expanded: showProfile }}
        accessibilityLabel={`${account.data?.displayName ?? 'Perfil'}, ${account.data?.email ?? ''}. ${showProfile ? 'Ocultar perfil' : 'Editar perfil'}`}
        style={[card, { borderRadius: 24, padding: 18, flexDirection: 'row', alignItems: 'center', gap: 14, overflow: 'hidden' }]}>
        <RadialTint id="accountTint" />
        <Avatar initials={initials(account.data?.displayName)} size={60} />
        <View style={{ flex: 1, minWidth: 0 }}>
          <DSText numberOfLines={1} style={{ fontFamily: fontFamily[800], fontSize: 18 }}>{account.data?.displayName ?? ' '}</DSText>
          <DSText numberOfLines={1} tone="secondary" style={{ fontSize: 13, marginTop: 2 }}>{account.data?.email ?? ' '}</DSText>
        </View>
        <Icon name={showProfile ? 'expand-less' : 'chevron-right'} size={22} color={c.text.tertiary} />
      </Press>
      {account.error ? <DSText variant="caption" tone="error">{account.error.message}</DSText> : null}
      {showProfile ? (
        profile.isPending ? (
          <ActivityIndicator color={c.brand.primary} />
        ) : (
          <ProfileCard key={profile.dataUpdatedAt} profile={profile.data} />
        )
      ) : null}
      {profile.error ? <DSText variant="caption" tone="error">{profile.error.message}</DSText> : null}

      <View style={[card, { borderRadius: 22, padding: 16, gap: 12 }]}>
        <DSText style={{ fontFamily: fontFamily[700], fontSize: 15 }}>Aparência</DSText>
        <SegmentedControl options={APPEARANCE} value={appearance} onChange={setAppearance} accessibilityLabel="Aparência" />
      </View>

      <CommunityPrivacy />

      <View style={[card, { borderRadius: 22, overflow: 'hidden' }]}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12, padding: 16, borderBottomWidth: 1, borderBottomColor: c.border.subtle }}>
          <Icon name="lock" size={22} color={c.brand.primary} />
          <View style={{ flex: 1 }}>
            <DSText style={{ fontFamily: fontFamily[700], fontSize: 15 }}>Seus dados são privados</DSText>
            <DSText tone="secondary" style={{ fontSize: 13, lineHeight: 19, marginTop: 3 }}>
              Treinos, medidas, sono e refeições ficam visíveis só para você.
            </DSText>
          </View>
        </View>
        <Row icon="fact-check" title="Questionário inicial" chevron onPress={() => router.push('/onboarding')} divider />
        {FEEDBACK_URL ? <Row icon="chat" title="Enviar feedback" chevron onPress={() => Linking.openURL(FEEDBACK_URL)} divider /> : null}
        <Row icon="logout" title="Sair" onPress={onSignOut} />
      </View>

      <Press
        onPress={() => setDeleting(true)}
        accessibilityRole="button"
        accessibilityLabel="Excluir conta"
        style={{ height: 50, borderRadius: 16, backgroundColor: c.feedback.errorSoft, alignItems: 'center', justifyContent: 'center' }}>
        <DSText style={{ fontFamily: fontFamily[700], fontSize: 15, color: c.feedback.error }}>Excluir conta</DSText>
      </Press>
      {version ? <DSText variant="caption" tone="tertiary" style={{ textAlign: 'center' }}>{version}</DSText> : null}

      <DeleteAccountSheet visible={deleting} onClose={() => setDeleting(false)} onDeleted={() => signOut()} />
    </DSScreen>
  );
}

function Row({ icon, title, onPress, chevron, divider }: { icon: IconName; title: string; onPress: () => void; chevron?: boolean; divider?: boolean }) {
  const { c } = useDS();
  return (
    <Press
      onPress={onPress}
      pressedScale={1}
      accessibilityRole="button"
      accessibilityLabel={title}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, borderBottomWidth: divider ? 1 : 0, borderBottomColor: c.border.subtle }}>
      <Icon name={icon} size={22} color={c.text.secondary} />
      <DSText style={{ flex: 1, fontFamily: fontFamily[600], fontSize: 15 }}>{title}</DSText>
      {chevron ? <Icon name="chevron-right" size={22} color={c.text.tertiary} /> : null}
    </Press>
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
      <View style={{ gap: 14 }}>
        <View style={{ width: 48, height: 48, borderRadius: 14, backgroundColor: c.feedback.errorSoft, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="warning" size={26} color={c.feedback.error} />
        </View>
        <DSText tone="secondary" style={{ fontSize: 14, lineHeight: 21 }}>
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
        {banner ? <DSText variant="caption" tone="error">{banner}</DSText> : null}
        <Press
          onPress={() => remove.mutate(password, { onSuccess: onDeleted })}
          disabled={!password || remove.isPending}
          accessibilityRole="button"
          accessibilityLabel="Excluir minha conta"
          style={{ height: 54, borderRadius: radius.pill, backgroundColor: c.feedback.error, alignItems: 'center', justifyContent: 'center', opacity: password ? 1 : 0.4 }}>
          {remove.isPending ? (
            <ActivityIndicator color={c.text.onBrand} />
          ) : (
            <DSText style={{ fontFamily: fontFamily[800], fontSize: 16, color: c.background.primary }}>Excluir minha conta</DSText>
          )}
        </Press>
        <TextButton title="Cancelar" onPress={onClose} style={{ alignSelf: 'center' }} />
      </View>
    </BottomSheet>
  );
}
