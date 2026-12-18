import { useEffect } from 'react';
import { ActivityIndicator, ScrollView, View } from 'react-native';

import { BottomSheet, ds, DSText, EmptyState, Icon, type IconName, useDS } from '@/ui/inoveo';

import { useMarkAllRead, useNotifications, type Notification } from '../api';
import { postAge } from '../model/format';

function describe(n: Notification): { icon: IconName; kind: 'community' | 'achievement'; title: string; sub?: string } {
  const who = n.actor?.name ?? 'Alguém';
  if (n.type === 'post_liked') {
    const others = n.othersCount ?? 0;
    return { icon: 'favorite', kind: 'community', title: others ? `${who} e mais ${others} curtiram sua publicação` : `${who} curtiu sua publicação` };
  }
  if (n.type === 'post_commented') return { icon: 'chat-bubble', kind: 'community', title: `${who} comentou sua publicação`, sub: n.excerpt };
  return { icon: 'emoji-events', kind: 'achievement', title: 'Desafio concluído', sub: n.points ? `${n.excerpt} · ${n.points} pontos` : n.excerpt };
}

/**
 * Notificações (protótipo): ícone na cor do tipo (curtida e comentário em comunidade, desafio em conquista; ADR 0004 do
 * app), título, detalhe e quando. Abrir marca tudo como lido.
 */
export function NotificationsSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { c } = useDS();
  const list = useNotifications(visible);
  const markAll = useMarkAllRead();
  const items = list.data?.items ?? [];
  const hasUnread = items.some((n) => !n.read);

  useEffect(() => {
    if (visible && hasUnread && !markAll.isPending) markAll.mutate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, hasUnread]);

  return (
    <BottomSheet visible={visible} onClose={onClose} title="Notificações">
      <ScrollView style={{ maxHeight: 480 }}>
        {list.isPending ? <ActivityIndicator color={c.text.secondary} /> : null}
        {items.map((n) => {
          const d = describe(n);
          const color = c.data[d.kind];
          return (
            <View key={n.id} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: ds.spacing.md, paddingVertical: ds.layout.rowPaddingV, borderBottomWidth: 1, borderColor: c.border.subtle }}>
              <View style={{ width: 40, height: 40, borderRadius: ds.radius.control, backgroundColor: ds.alpha(color, 0.16), alignItems: 'center', justifyContent: 'center' }}>
                <Icon name={d.icon} size={20} color={color} />
              </View>
              <View style={{ flex: 1 }}>
                <DSText variant="text">{d.title}</DSText>
                {d.sub ? (
                  <DSText variant="meta" style={{ marginTop: 2 }} numberOfLines={2}>
                    {d.sub}
                  </DSText>
                ) : null}
              </View>
              <DSText variant="meta">{postAge(n.createdAt)}</DSText>
            </View>
          );
        })}
        {list.isSuccess && !items.length ? (
          <EmptyState
            inline
            icon="notifications-none"
            iconColor={c.data.community}
            message="Nenhuma notificação ainda. Curtidas, comentários e desafios concluídos aparecem aqui."
          />
        ) : null}
      </ScrollView>
    </BottomSheet>
  );
}
