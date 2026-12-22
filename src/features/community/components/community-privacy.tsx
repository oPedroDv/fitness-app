import { View } from 'react-native';

import { useToast } from '@/ui';
import { Card, CardHeader, ds, Toggle, useConfirm, useDS } from '@/ui/inoveo';

import { useAuthorizations, useComposer } from '../api';

/**
 * Conta: as duas autorizações da Comunidade (CM-24 e consentimento dos números), ligar e desfazer. `bare` tira o card e o
 * título, para a linha da Conta em tela larga.
 */
export function CommunityPrivacy({ bare }: { bare?: boolean } = {}) {
  const { c } = useDS();
  const toast = useToast();
  const confirm = useConfirm();
  const composer = useComposer(true);
  const { openCommunity, sharing } = useAuthorizations();
  const open = !!composer.data?.openCommunity;
  const numbers = !!composer.data?.sharingConsent;
  const onError = (error: Error) => toast(error.message);

  const toggleOpen = async (next: boolean) => {
    const ok = next
      ? await confirm('Participar da comunidade aberta?', 'Suas publicações para "Todos" e seus desafios ficam visíveis para todas as pessoas do app.', 'Participar')
      : await confirm('Sair da comunidade aberta?', 'Suas publicações para "Todos" e seus desafios deixam de aparecer para os outros. Seus squads continuam iguais.', 'Desativar');
    if (ok) openCommunity.mutate(next, { onError });
  };

  const toggleNumbers = async (next: boolean) => {
    const ok = next
      ? await confirm('Compartilhar seus números?', 'Você escolhe em cada publicação quais números aparecem (peso, treinos, conformidade).', 'Permitir')
      : await confirm('Parar de compartilhar números?', 'Os números são retirados das publicações que você já fez.', 'Parar', { danger: true });
    if (ok) sharing.mutate(next, { onError });
  };

  const toggles = (
    <>
      <Toggle
        value={open}
        onChange={toggleOpen}
        disabled={composer.isPending || openCommunity.isPending}
        label="Participar da comunidade aberta"
        detail="Publicações para Todos e desafios visíveis para todos"
      />
      <Toggle
        value={numbers}
        onChange={toggleNumbers}
        disabled={composer.isPending || sharing.isPending}
        label="Compartilhar meus números"
        detail="Peso, treinos e conformidade, só os que você escolher"
      />
    </>
  );
  if (bare) return <View style={{ gap: ds.spacing.xs }}>{toggles}</View>;
  return (
    <Card level="standard" style={{ gap: ds.spacing.xs }}>
      <CardHeader icon="group" iconColor={c.data.community} title="Comunidade" />
      {toggles}
    </Card>
  );
}
