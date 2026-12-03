import { useState } from 'react';

import { bannerMessage, fieldError } from '@/api/errors';
import { useSession } from '@/auth/session';
import { useDeleteAccount } from '@/features/account/api';
import { Body, Button, ErrorBanner, Screen, TextField } from '@/ui/components';

/** UC-ID-07: exclusão definitiva, confirmada com a senha. */
export default function DeleteAccount() {
  const { signOut } = useSession();
  const remove = useDeleteAccount();
  const [password, setPassword] = useState('');
  return (
    <Screen>
      <Body>
        A exclusão é definitiva: perfil, objetivos, planos, sessões, medições, refeições e registros de recuperação
        serão apagados e não poderão ser recuperados.
      </Body>
      <TextField label="Confirme com sua senha" value={password} onChangeText={setPassword} secureTextEntry error={fieldError(remove.error, 'password')} />
      <ErrorBanner message={bannerMessage(remove.error, ['password'])} />
      <Button
        title="Excluir minha conta"
        variant="danger"
        loading={remove.isPending}
        disabled={!password}
        onPress={() => remove.mutate(password, { onSuccess: () => signOut() })}
      />
    </Screen>
  );
}
