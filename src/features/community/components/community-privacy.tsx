import { router } from 'expo-router';
import { View } from 'react-native';

import { useToast } from '@/ui';
import { Card, CardHeader, ds, DSText, Icon, ListRow, Press, Toggle, useConfirm, useDS } from '@/ui/inoveo';

import { useAuthorizations, useCommunityFeatures, useCommunityMe, useComposer } from '../api';

/**
 * Conta: as duas autorizações da Comunidade (CM-24 e consentimento dos números), ligar e desfazer. `bare` tira o card e o
 * título, para a linha da Conta em tela larga; `rows` dá só as linhas, com fio entre elas, para abrir a placa de opções
 * da Conta no celular (mock "Conta": interruptores e linhas na mesma placa).
 */
export function CommunityPrivacy({ bare, rows }: { bare?: boolean; rows?: boolean } = {}) {
  const { c } = useDS();
  const toast = useToast();
  const confirm = useConfirm();
  const composer = useComposer(true);
  const { openCommunity, sharing } = useAuthorizations();
  const open = !!composer.data?.openCommunity;
  const numbers = !!composer.data?.sharingConsent;
  const onError = (error: Error) => toast(error.message);
  // Pedidos para seguir (UC-CM-31): com a flag `follow`, para quem tem o perfil fechado ou algum pedido esperando.
  const me = useCommunityMe().data;
  const follow = !!useCommunityFeatures().data?.follow;
  const pending = me?.counts?.pendingRequests ?? 0;
  const showRequests = follow && !!me?.activated && (me.visibility === 'CLOSED' || pending > 0);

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

  if (rows) {
    const row = (first: boolean) => ({
      paddingVertical: 16,
      paddingHorizontal: ds.layout.rowPaddingH,
      borderTopWidth: first ? 0 : 1,
      borderTopColor: c.border.subtle,
    });
    return (
      <>
        <Toggle
          style={row(true)}
          value={open}
          onChange={toggleOpen}
          disabled={composer.isPending || openCommunity.isPending}
          label="Participar da comunidade aberta"
          detail="Publicações para Todos e desafios visíveis para todos"
        />
        <Toggle
          style={row(false)}
          value={numbers}
          onChange={toggleNumbers}
          disabled={composer.isPending || sharing.isPending}
          label="Compartilhar meus números"
          detail="Peso, treinos e conformidade, só os que você escolher"
        />
        {showRequests ? (
          <Press
            onPress={() => router.push('/community/requests')}
            accessibilityRole="button"
            pressedScale={1}
            style={[row(false), { flexDirection: 'row', alignItems: 'center', gap: 14 }]}>
            <View style={{ flex: 1, gap: 2 }}>
              <DSText variant="value">Pedidos para seguir</DSText>
              <DSText variant="meta" tone="secondary">
                {pending ? `${pending} esperando sua resposta` : 'Nenhum pedido agora'}
              </DSText>
            </View>
            <Icon name="chevron-right" size={20} color={c.text.secondary} />
          </Press>
        ) : null}
      </>
    );
  }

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
      {showRequests ? (
        <ListRow
          title="Pedidos para seguir"
          meta={pending ? `${pending} esperando sua resposta` : 'Nenhum pedido agora'}
          icon="person-add-alt"
          iconColor={c.data.community}
          onPress={() => router.push('/community/requests')}
        />
      ) : null}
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
