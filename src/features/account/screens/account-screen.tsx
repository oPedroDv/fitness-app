import { useState } from 'react';
import { Linking, View } from 'react-native';

import { bannerMessage, fieldError } from '@/api/errors';
import { useSession } from '@/auth/session';
import { FEEDBACK_URL } from '@/config';
import type { Appearance } from '@/lib/preferences';
import {
  Button,
  Card,
  confirm,
  FieldError,
  H1,
  ListRow,
  Loading,
  Muted,
  Screen,
  Section,
  Segmented,
  Sheet,
  SheetTitle,
  T,
  TextField,
  useTheme,
} from '@/ui';

import { useAccount, useDeleteAccount, useProfile } from '../api';
import { ProfileCard } from '../components/profile-card';

const APPEARANCE: { value: Appearance; label: string }[] = [
  { value: 'system', label: 'Sistema' },
  { value: 'light', label: 'Claro' },
  { value: 'dark', label: 'Escuro' },
];

/** Aba Conta: dados da conta, perfil, aparência, sair e exclusão (UC-ID-05..07, UC-PR-01/03). */
export function AccountScreen() {
  const { signOut } = useSession();
  const { appearance, setAppearance } = useTheme();
  const account = useAccount();
  const profile = useProfile();
  const [deleting, setDeleting] = useState(false);

  const onSignOut = async () => {
    if (await confirm('Sair', 'Deseja sair desta conta neste aparelho?', 'Sair')) signOut({ revoke: true });
  };

  return (
    <Screen refreshing={account.isRefetching} onRefresh={() => Promise.all([account.refetch(), profile.refetch()])}>
      <H1>Conta</H1>
      <Card gap={2}>
        <T variant="h2" size={18}>{account.data?.displayName}</T>
        <Muted>{account.data?.email}</Muted>
      </Card>
      <FieldError message={account.error?.message} />

      <Section title="Perfil">
        {profile.isPending ? <Loading /> : <ProfileCard key={profile.dataUpdatedAt} profile={profile.data} />}
        <FieldError message={profile.error?.message} />
      </Section>

      <Section title="Aparência">
        <Segmented options={APPEARANCE} value={appearance} onChange={(v) => v && setAppearance(v)} />
      </Section>

      <Muted>
        Seus registros de treino, alimentação e recuperação são visíveis só para você e tratados como dados sensíveis.
      </Muted>

      <View>
        {FEEDBACK_URL ? (
          <ListRow onPress={() => Linking.openURL(FEEDBACK_URL)} label="Enviar feedback">
            <T weight="semibold">Enviar feedback ›</T>
          </ListRow>
        ) : null}
        <ListRow onPress={onSignOut} label="Sair">
          <T weight="semibold">Sair</T>
        </ListRow>
        <ListRow onPress={() => setDeleting(true)} label="Excluir conta">
          <T weight="semibold" color="danger">Excluir conta</T>
        </ListRow>
      </View>

      <DeleteAccountSheet visible={deleting} onClose={() => setDeleting(false)} onDeleted={() => signOut()} />
    </Screen>
  );
}

/** UC-ID-07: exclusão definitiva, confirmada com a senha. */
function DeleteAccountSheet({ visible, onClose, onDeleted }: { visible: boolean; onClose: () => void; onDeleted: () => void }) {
  const remove = useDeleteAccount();
  const [password, setPassword] = useState('');
  return (
    <Sheet visible={visible} onClose={onClose} title="Excluir conta">
      <SheetTitle>Excluir conta?</SheetTitle>
      <Muted>
        A exclusão é definitiva: perfil, objetivos, planos, sessões, medições, refeições e registros de recuperação serão
        apagados e não poderão ser recuperados.
      </Muted>
      <TextField
        label="Confirme com sua senha"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete="current-password"
        error={fieldError(remove.error, 'password')}
      />
      <FieldError message={bannerMessage(remove.error, ['password'])} />
      <Button
        title="Excluir minha conta"
        variant="dangerFilled"
        loading={remove.isPending}
        disabled={!password}
        onPress={() => remove.mutate(password, { onSuccess: onDeleted })}
      />
      <Button title="Cancelar" variant="secondary" onPress={onClose} />
    </Sheet>
  );
}
