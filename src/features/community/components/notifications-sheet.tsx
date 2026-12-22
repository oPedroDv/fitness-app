import { router } from 'expo-router';
import { useEffect } from 'react';
import { ActivityIndicator, ScrollView, View } from 'react-native';

import { BottomSheet, ds, DSText, EmptyState, Icon, Press, type IconName, useDS } from '@/ui/inoveo';

import { useMarkAllRead, useNotifications, type Notification } from '../api';
import { postAge } from '../model/format';
import { notificationTarget } from '../model/profile';

function describe(n: Notification): { icon: IconName; kind: 'community' | 'achievement'; title: string; sub?: string } {
  const who = n.actor?.name ?? 'Alguém';
  const others = n.othersCount ?? 0;
  switch (n.type) {
    case 'post_liked':
      return { icon: 'favorite', kind: 'community', title: others ? `${who} e mais ${others} curtiram sua publicação` : `${who} curtiu sua publicação` };
    case 'post_commented':
      return { icon: 'chat-bubble', kind: 'community', title: `${who} comentou sua publicação`, sub: n.excerpt };
    // Comunidade v2 (F-12): textos do rascunho do plano, no tom "sem culpa".
    case 'user_followed':
      return { icon: 'person-add', kind: 'community', title: others ? `${who} e mais ${others} começaram a seguir você` : `${who} começou a seguir você` };
    case 'follow_requested':
      return { icon: 'person-add-alt', kind: 'community', title: others ? `${who} e mais ${others} pediram para seguir você` : `${who} pediu para seguir você`, sub: 'Toque para ver os pedidos' };
    case 'follow_accepted':
      return { icon: 'how-to-reg', kind: 'community', title: `${who} aceitou seu pedido` };
    case 'comment_helpful':
      return { icon: 'thumb-up', kind: 'community', title: `Sua resposta ajudou ${who}` };
    case 'challenge_collective_completed':
      return { icon: 'emoji-events', kind: 'achievement', title: 'O squad bateu a meta!', sub: n.excerpt };
    case 'content_removed':
      return { icon: 'info-outline', kind: 'community', title: 'Um conteúdo seu foi removido', sub: n.excerpt ?? 'Ele não seguia as regras da comunidade.' };
    case 'participation_suspended':
      return { icon: 'info-outline', kind: 'community', title: 'Sua participação na comunidade está suspensa', sub: n.excerpt };
    default:
      return { icon: 'emoji-events', kind: 'achievement', title: 'Desafio concluído', sub: n.points ? `${n.excerpt} · ${n.points} pontos` : n.excerpt };
  }
}

/** Abre o destino da notificação (perfil, publicação ou pedidos) depois de fechar a folha. */
function open(n: Notification, onClose: () => void) {
  const target = notificationTarget(n);
  if (!target) return undefined;
  return () => {
    onClose();
    if (target.kind === 'profile') router.push(`/community/profile/${target.id}`);
    else if (target.kind === 'post') router.push(`/community/post/${target.id}`);
    else router.push('/community/requests');
  };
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
          const onPress = open(n, onClose);
          return (
            <Press key={n.id} onPress={onPress} disabled={!onPress} accessibilityRole={onPress ? 'button' : undefined} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: ds.spacing.md, paddingVertical: ds.layout.rowPaddingV, borderBottomWidth: 1, borderColor: c.border.subtle }}>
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
            </Press>
          );
        })}
        {list.isSuccess && !items.length ? (
          <EmptyState
            inline
            icon="notifications-none"
            iconColor={c.data.community}
            message="Nenhuma notificação ainda. Curtidas, comentários, novos seguidores e desafios concluídos aparecem aqui."
          />
        ) : null}
      </ScrollView>
    </BottomSheet>
  );
}
