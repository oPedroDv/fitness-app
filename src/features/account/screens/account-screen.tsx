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
  ds,
  DSScreen,
  DSText,
  Icon,
  Press,
  SegmentedControl,
  TextButton,
  TextField,
  useConfirm,
  useDS,
  useWideLayout,
} from '@/ui/inoveo';
import { radius } from '@/ui/inoveo/tokens';

import { useAccount, useDeleteAccount, useProfile } from '../api';
import { AccountWide } from '../components/account-wide';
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
 * Aba Conta (Instrumento, ADR 0005 do app): a pessoa no topo sem placa, com "Editar perfil"; aparência, comunidade,
 * opções em linhas, a nota de privacidade, sair e excluir (UC-ID-05..07, UC-PR-01/03). Em tela larga (web), as mesmas
 * opções em `AccountWide`.
 */
export function AccountScreen() {
  const { c } = useDS();
  const wide = useWideLayout();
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
  const deleteSheet = <DeleteAccountSheet visible={deleting} onClose={() => setDeleting(false)} onDeleted={() => signOut()} />;

  if (wide) {
    return (
      <>
        <AccountWide
          name={account.data?.displayName}
          email={account.data?.email}
          initials={initials(account.data?.displayName)}
          error={account.error?.message ?? profile.error?.message}
          profile={
            profile.isPending ? <ActivityIndicator color={c.text.secondary} /> : profile.error ? null : <ProfileCard key={profile.dataUpdatedAt} profile={profile.data} bare />
          }
          appearance={<SegmentedControl options={APPEARANCE} value={appearance} onChange={setAppearance} accessibilityLabel="Aparência" />}
          onSurvey={() => router.push('/onboarding')}
          onFeedback={FEEDBACK_URL ? () => Linking.openURL(FEEDBACK_URL) : undefined}
          onSignOut={onSignOut}
          onDelete={() => setDeleting(true)}
          version={version}
        />
        {deleteSheet}
      </>
    );
  }

  return (
    <DSScreen
      padding={ds.layout.screenMargin}
      gap={28}
      refreshing={account.isRefetching}
      onRefresh={() => Promise.all([account.refetch(), profile.refetch()])}>
      <DSText accessibilityRole="header" variant="pageTitle" style={{ paddingVertical: ds.spacing.xs }}>
        Conta
      </DSText>

      <View style={{ gap: ds.layout.groupGap }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
          <Avatar initials={initials(account.data?.displayName)} size={64} tone="ink" />
          <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
            <DSText variant="sectionTitle" numberOfLines={1}>
              {account.data?.displayName ?? ' '}
            </DSText>
            <DSText variant="label" tone="secondary" numberOfLines={1}>
              {account.data?.email ?? ' '}
            </DSText>
          </View>
          <Press
            onPress={() => setEditing((v) => !v)}
            accessibilityRole="button"
            accessibilityState={{ expanded: showProfile }}
            style={{ height: 40, paddingHorizontal: 16, borderRadius: radius.pill, backgroundColor: c.layer.raised, justifyContent: 'center' }}>
            <DSText variant="labelStrong">{showProfile ? 'Fechar' : 'Editar perfil'}</DSText>
          </Press>
        </View>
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
      </View>

      <View style={{ gap: 10 }}>
        <DSText variant="sectionLabel">
          Aparência
        </DSText>
        <SegmentedControl options={APPEARANCE} value={appearance} onChange={setAppearance} accessibilityLabel="Aparência" />
      </View>

      <Card level="list">
        <CommunityPrivacy rows />
        <SettingRow title="Questionário inicial" detail="Objetivo, rotina e saúde" onPress={() => router.push('/onboarding')} divider />
        {FEEDBACK_URL ? <SettingRow title="Enviar feedback" detail="Conte o que podemos melhorar" onPress={() => Linking.openURL(FEEDBACK_URL)} divider /> : null}
      </Card>

      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingHorizontal: 2 }}>
        <Icon name="lock" size={18} color={c.text.secondary} />
        <DSText variant="label" tone="secondary" style={{ flex: 1, lineHeight: 20 }}>
          <DSText variant="labelStrong">Seus dados são privados. </DSText>
          Treinos, medidas, sono e refeições só aparecem na comunidade quando você compartilha.
        </DSText>
      </View>

      <View>
        <Press onPress={onSignOut} accessibilityRole="button" pressedScale={1} style={{ paddingVertical: ds.spacing.lg, borderTopWidth: 1, borderTopColor: c.border.subtle }}>
          <DSText variant="value">Sair da conta</DSText>
        </Press>
        <Press
          onPress={() => setDeleting(true)}
          accessibilityRole="button"
          pressedScale={1}
          style={{ paddingVertical: ds.spacing.lg, borderTopWidth: 1, borderBottomWidth: 1, borderColor: c.border.subtle }}>
          <DSText variant="value" tone="error">
            Excluir minha conta
          </DSText>
        </Press>
        {version ? (
          <DSText variant="meta" style={{ textAlign: 'center', marginTop: ds.spacing.xl }}>
            {version}
          </DSText>
        ) : null}
      </View>

      {deleteSheet}
    </DSScreen>
  );
}

/** Linha de opção da Conta: título, detalhe e seta, sem ícone colorido (Instrumento). */
function SettingRow({ title, detail, onPress, divider }: { title: string; detail: string; onPress: () => void; divider?: boolean }) {
  const { c } = useDS();
  return (
    <Press
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${detail}`}
      pressedScale={1}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
        paddingVertical: 16,
        paddingHorizontal: ds.layout.rowPaddingH,
        borderTopWidth: divider ? 1 : 0,
        borderTopColor: c.border.subtle,
      }}>
      <View style={{ flex: 1, gap: 2 }}>
        <DSText variant="value">{title}</DSText>
        <DSText variant="meta">{detail}</DSText>
      </View>
      <Icon name="chevron-right" size={20} color={c.text.secondary} />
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
