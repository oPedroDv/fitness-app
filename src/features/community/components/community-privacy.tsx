import { View } from 'react-native';

import { useToast } from '@/ui';
import { DSText, Toggle, useConfirm, useDS } from '@/ui/inoveo';
import { fontFamily } from '@/ui/inoveo/tokens';

import { useAuthorizations, useComposer } from '../api';

/** Conta: as duas autorizações da Comunidade (CM-24 e consentimento dos números), ligar e desfazer. */
export function CommunityPrivacy() {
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

  return (
    <View style={{ backgroundColor: c.surface.primary, borderWidth: 1, borderColor: c.border.subtle, borderRadius: 22, padding: 16, gap: 14 }}>
      <DSText style={{ fontFamily: fontFamily[700], fontSize: 15 }}>Comunidade</DSText>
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
    </View>
  );
}
