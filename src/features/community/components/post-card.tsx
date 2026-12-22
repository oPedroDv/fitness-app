import * as Linking from 'expo-linking';
import * as Clipboard from 'expo-clipboard';
import { Share, View } from 'react-native';

import { useToast } from '@/ui';
import { Avatar, cardSurface, DSText, Icon, motion, Pop, Press, Skeleton, SkeletonGroup, SkeletonText, ds, useDS, type IconName } from '@/ui/inoveo';

import { useToggleLike, useToggleSave, type Post } from '../api';
import { count, initialsOf, postAge, statValue, type StatItem, type WorkoutAttachment } from '../model/format';

/** Ícone e cor de cada número (protótipo: Peso, Treinos, Conformidade), nas cores por tipo de dado (ADR 0004 do app). */
function statStyle(key: string | undefined, c: ReturnType<typeof useDS>['c']): { icon: IconName; color: string } {
  if (key === 'sessions_week') return { icon: 'local-fire-department', color: c.data.energy };
  if (key === 'adherence') return { icon: 'star', color: c.data.achievement };
  return { icon: 'monitor-weight', color: c.data.body };
}

function WorkoutBlock({ workout }: { workout: WorkoutAttachment }) {
  const { c } = useDS();
  return (
    <View style={{ marginTop: ds.spacing.sm, borderRadius: ds.radius.control, paddingVertical: ds.spacing.md, paddingHorizontal: ds.layout.rowPaddingH, gap: 2, backgroundColor: c.layer.raised }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <Icon name="check-circle" size={16} color={c.data.training} />
        <DSText variant="overline" tone="brand">
          Treino concluído
        </DSText>
      </View>
      <DSText variant="cardTitle">{workout.name}</DSText>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <Icon name="schedule" size={15} color={c.data.time} />
        <DSText variant="meta" numeric>{`${workout.durationMin} min`}</DSText>
      </View>
    </View>
  );
}

function StatsBlock({ items }: { items: StatItem[] }) {
  const { c } = useDS();
  return (
    <View style={{ marginTop: ds.spacing.sm, borderRadius: ds.radius.control, flexDirection: 'row', backgroundColor: c.layer.raised }}>
      {items.map((item, index) => {
        const style = statStyle(item.key, c);
        return (
          // Colunas 34% · 30% · 36% como no protótipo (3 números); com menos, divididas por igual.
          <View key={item.key ?? index} style={{ flex: items.length === 3 ? [34, 30, 36][index] : 1, flexDirection: 'row', alignItems: 'flex-start', gap: 6, paddingVertical: 10, paddingLeft: ds.spacing.md, paddingRight: 4, minWidth: 0 }}>
            {index > 0 ? <View style={{ position: 'absolute', left: 0, top: 12, bottom: 12, width: 1, backgroundColor: c.border.subtle }} /> : null}
            <Icon name={style.icon} size={18} color={style.color} />
            <View style={{ minWidth: 0, flexShrink: 1 }}>
              <DSText variant="text" numeric numberOfLines={1}>
                {statValue(item)}
              </DSText>
              <DSText variant="meta" numberOfLines={1}>
                {item.label}
              </DSText>
            </View>
          </View>
        );
      })}
    </View>
  );
}

/**
 * Post do feed (protótipo): autor e quando, texto, anexo (treino ou números) e a barra de ações. Curtir e salvar
 * respondem na hora; comentar e o menu "•••" chegam na etapa seguinte da aba.
 */
/** Link do post (`/p/{id}`, COMUNIDADE-BACKEND §1): quem pode ver o post abre a publicação com os comentários. */
export function postLink(id: string) {
  return Linking.createURL(`/p/${id}`);
}

export function PostCard({ post, onComment, onMore }: { post: Post; onComment?: () => void; onMore?: () => void }) {
  const { c } = useDS();
  const toast = useToast();
  const like = useToggleLike();
  const save = useToggleSave();
  const liked = !!post.viewer?.liked;
  const saved = !!post.viewer?.saved;
  const attachment = post.attachment as (WorkoutAttachment & { items?: StatItem[] }) | undefined;
  const soft = c.text.secondary;

  const action = (label: string, icon: IconName, color: string, onPress: (() => void) | undefined, value?: string, on = false) => (
    <Press
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      pressedScale={0.92}
      style={{ height: 44, minWidth: 36, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <Pop on={on}>
        <Icon name={icon} size={20} color={color} />
      </Pop>
      {value !== undefined ? (
        <DSText variant="meta" numeric style={{ color }}>
          {value}
        </DSText>
      ) : null}
    </Press>
  );

  return (
    <View style={{ ...cardSurface(c), paddingTop: ds.layout.cardPadding, paddingHorizontal: ds.layout.cardPadding, paddingBottom: ds.spacing.xs }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: ds.spacing.md, paddingRight: 36 }}>
        <Avatar initials={initialsOf(post.author?.name)} uri={post.author?.avatarUrl} size={40} />
        <View style={{ minWidth: 0, flexShrink: 1 }}>
          <DSText variant="cardTitle" numberOfLines={1}>
            {post.author?.name}
          </DSText>
          <DSText variant="meta">{postAge(post.createdAt)}</DSText>
        </View>
      </View>
      {onMore ? (
        <Press onPress={onMore} accessibilityRole="button" accessibilityLabel="Mais opções" style={{ position: 'absolute', top: 12, right: 8, width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="more-horiz" size={22} color={soft} />
        </Press>
      ) : null}
      {post.text ? (
        <DSText variant="text" style={{ marginTop: ds.spacing.md }}>
          {post.text}
        </DSText>
      ) : null}
      {post.kind === 'workout' && attachment ? <WorkoutBlock workout={attachment} /> : null}
      {post.kind === 'stats' && attachment?.items?.length ? <StatsBlock items={attachment.items} /> : null}
      <View style={{ flexDirection: 'row', alignItems: 'center', height: 44, marginTop: ds.spacing.xs, gap: 18 }}>
        {action(liked ? 'Descurtir' : 'Curtir', liked ? 'favorite' : 'favorite-border', liked ? c.data.community : soft, () => {
          if (!post.id) return;
          if (!liked) motion.tapHaptic('light');
          like.mutate({ id: post.id, liked: !liked }, { onError: (error) => toast(error.message, 'error') });
        }, count(post.likesCount), liked)}
        {action('Comentar', 'chat-bubble-outline', soft, onComment, String(post.commentsCount ?? 0))}
        <Press
          onPress={async () => {
            if (!post.id) return;
            const link = postLink(post.id);
            try {
              await Clipboard.setStringAsync(link);
              toast('Link da publicação copiado');
            } catch {
              // Sem acesso à área de transferência: oferece o compartilhamento do sistema.
              Share.share({ message: link });
            }
          }}
          accessibilityRole="button"
          accessibilityLabel="Compartilhar"
          pressedScale={0.92}
          style={{ width: 44, height: 44, marginLeft: -10, alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ transform: [{ scaleX: -1 }] }}>
            <Icon name="reply" size={21} color={soft} />
          </View>
        </Press>
        <View style={{ marginLeft: 'auto' }}>
          {action(saved ? 'Remover dos salvos' : 'Salvar', saved ? 'bookmark' : 'bookmark-border', saved ? c.brand.primary : soft, () =>
            post.id &&
            save.mutate(
              { id: post.id, saved: !saved },
              { onSuccess: () => toast(saved ? 'Removido dos salvos' : 'Publicação salva'), onError: (error) => toast(error.message, 'error') },
            ),
            undefined,
            saved,
          )}
        </View>
      </View>
    </View>
  );
}

/** Publicação no esqueleto (microinteração 5): autor, duas linhas de texto e a fileira de ações, nas medidas do card. */
export function PostCardSkeleton() {
  const { c } = useDS();
  return (
    <SkeletonGroup style={{ ...cardSurface(c), paddingTop: ds.layout.cardPadding, paddingHorizontal: ds.layout.cardPadding, paddingBottom: ds.spacing.xs }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: ds.spacing.md }}>
        <Skeleton width={40} height={40} radius={20} />
        <View style={{ flex: 1 }}>
          <SkeletonText variant="cardTitle" width="45%" />
          <SkeletonText variant="meta" width="20%" />
        </View>
      </View>
      <SkeletonText variant="text" width="90%" style={{ marginTop: ds.spacing.md }} />
      <SkeletonText variant="text" width="55%" />
      <View style={{ flexDirection: 'row', alignItems: 'center', height: 44, marginTop: ds.spacing.xs, gap: 18 }}>
        <Skeleton width={36} height={18} radius={4} />
        <Skeleton width={36} height={18} radius={4} />
        <Skeleton width={22} height={18} radius={4} />
      </View>
    </SkeletonGroup>
  );
}
