import { useEffect } from 'react';
import { ActivityIndicator, ScrollView, View } from 'react-native';

import { BottomSheet, DSText, Icon, ds, useDS, type IconName } from '@/ui/inoveo';

import { useMarkAllRead, useNotifications, type Notification } from '../api';
import { postAge } from '../model/format';

function describe(n: Notification): { icon: IconName; title: string; sub?: string } {
  const who = n.actor?.name ?? 'Alguém';
  if (n.type === 'post_liked') {
    const others = n.othersCount ?? 0;
    return { icon: 'favorite', title: others ? `${who} e mais ${others} curtiram sua publicação` : `${who} curtiu sua publicação` };
  }
  if (n.type === 'post_commented') return { icon: 'chat-bubble', title: `${who} comentou sua publicação`, sub: n.excerpt };
  return { icon: 'emoji-events', title: 'Desafio concluído', sub: n.points ? `${n.excerpt} · ${n.points} pontos` : n.excerpt };
}

/** Notificações (protótipo): ícone em `brand.soft`, título, detalhe e quando. Abrir marca tudo como lido. */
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
        {list.isPending ? <ActivityIndicator color={c.brand.primary} /> : null}
        {items.map((n) => {
          const d = describe(n);
          return (
            <View key={n.id} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 14, paddingVertical: 12, borderBottomWidth: 1, borderColor: c.border.subtle }}>
              <View style={{ width: 42, height: 42, borderRadius: 13, backgroundColor: c.brand.soft, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name={d.icon} size={22} color={c.brand.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <DSText style={{ fontFamily: ds.fontFamily[600], fontSize: 15 }}>{d.title}</DSText>
                {d.sub ? <DSText style={{ marginTop: 2, fontFamily: ds.fontFamily[500], fontSize: 13, color: c.text.secondary }} numberOfLines={2}>{d.sub}</DSText> : null}
              </View>
              <DSText style={{ fontFamily: ds.fontFamily[500], fontSize: 12, color: c.text.tertiary }}>{postAge(n.createdAt)}</DSText>
            </View>
          );
        })}
        {list.isSuccess && !items.length ? (
          <DSText style={{ paddingVertical: 16, textAlign: 'center', fontFamily: ds.fontFamily[500], fontSize: 13, color: c.text.secondary }}>
            Nenhuma notificação ainda.
          </DSText>
        ) : null}
      </ScrollView>
    </BottomSheet>
  );
}
