import { router } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';

import { useToast } from '@/ui';
import { Avatar, Card, DSScreen, DSStackHeader, DSText, EmptyState, Press, ds, useDS } from '@/ui/inoveo';

import { useFollowRequestActions, useFollowRequests } from '../api';
import { initialsOf, postAge } from '../model/format';

/**
 * Pedidos para seguir (F-05 passo 4, UC-CM-31): quem pediu para seguir o perfil fechado. Aceitar avisa a pessoa;
 * recusar só tira o pedido da lista (ninguém é avisado, RN-CM-29). Tocar no nome abre o perfil.
 */
export function FollowRequestsScreen() {
  const { c } = useDS();
  const toast = useToast();
  const list = useFollowRequests();
  const { accept, decline } = useFollowRequestActions();
  const items = list.data?.pages.flatMap((p) => p.items ?? []) ?? [];
  const back = () => (router.canGoBack() ? router.back() : router.replace('/community'));
  const busy = (id: string | undefined) => (accept.isPending && accept.variables === id) || (decline.isPending && decline.variables === id);

  return (
    <DSScreen
      padding={ds.layout.screenMargin}
      gap={ds.layout.groupGap}
      header={<DSStackHeader onBack={back} title="Pedidos para seguir" />}
      onEndReached={() => list.hasNextPage && !list.isFetchingNextPage && list.fetchNextPage()}>
      {list.isPending ? <ActivityIndicator color={c.text.secondary} style={{ marginTop: 80 }} /> : null}
      {list.isSuccess && !items.length ? (
        <EmptyState icon="person-add-alt" title="Nenhum pedido agora" message="Quando alguém pedir para seguir você, o pedido aparece aqui." />
      ) : null}
      {items.length ? (
        <Card style={{ paddingVertical: 0 }}>
          {items.map((r, index) => (
            <View key={r.id} style={{ flexDirection: 'row', alignItems: 'center', gap: ds.spacing.md, paddingVertical: ds.layout.rowPaddingV, borderTopWidth: index ? 1 : 0, borderColor: c.border.subtle }}>
              <Press onPress={() => r.id && router.push(`/community/profile/${r.id}`)} accessibilityRole="button" style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: ds.spacing.md, minWidth: 0 }}>
                <Avatar initials={initialsOf(r.name)} uri={r.avatarUrl} size={40} />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <DSText variant="labelStrong" numberOfLines={1}>
                    {r.name}
                  </DSText>
                  {r.requestedAt ? <DSText variant="meta">{postAge(r.requestedAt)}</DSText> : null}
                </View>
              </Press>
              <Press
                onPress={() => r.id && decline.mutate(r.id, { onError: (e) => toast(e.message) })}
                disabled={busy(r.id)}
                accessibilityRole="button"
                accessibilityLabel={`Recusar o pedido de ${r.name}`}
                style={{ height: 36, paddingHorizontal: 14, borderRadius: ds.radius.pill, backgroundColor: c.layer.raised, justifyContent: 'center' }}>
                <DSText variant="labelStrong">Recusar</DSText>
              </Press>
              <Press
                onPress={() => r.id && accept.mutate(r.id, { onError: (e) => toast(e.message) })}
                disabled={busy(r.id)}
                accessibilityRole="button"
                accessibilityLabel={`Aceitar o pedido de ${r.name}`}
                style={{ height: 36, paddingHorizontal: 14, borderRadius: ds.radius.pill, backgroundColor: c.text.primary, justifyContent: 'center' }}>
                <DSText variant="labelStrong" style={{ color: c.background.primary }}>
                  Aceitar
                </DSText>
              </Press>
            </View>
          ))}
        </Card>
      ) : null}
    </DSScreen>
  );
}
