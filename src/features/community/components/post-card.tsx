import * as Linking from 'expo-linking';
import * as Clipboard from 'expo-clipboard';
import { Share, View } from 'react-native';

import { useToast } from '@/ui';
import { Avatar, DSText, Icon, Press, ds, useDS, type IconName } from '@/ui/inoveo';

import { useToggleLike, useToggleSave, type Post } from '../api';
import { count, initialsOf, postAge, statValue, type StatItem, type WorkoutAttachment } from '../model/format';

/** Ícone e cor de cada número (protótipo: Peso, Treinos, Conformidade). */
function statStyle(key: string | undefined, c: ReturnType<typeof useDS>['c']): { icon: IconName; color: string } {
  if (key === 'sessions_week') return { icon: 'local-fire-department', color: c.data.energy };
  if (key === 'adherence') return { icon: 'star', color: c.data.achievement };
  return { icon: 'monitor-weight', color: c.brand.primary };
}

function WorkoutBlock({ workout }: { workout: WorkoutAttachment }) {
  const { c } = useDS();
  return (
    <View style={{ marginTop: 4, minHeight: 62, borderRadius: 11, paddingVertical: 8, paddingHorizontal: 14, justifyContent: 'center', backgroundColor: c.surface.attach, borderWidth: 1, borderColor: c.border.subtle }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
        <Icon name="check-circle" size={17} color={c.brand.primary} />
        <DSText style={{ fontFamily: ds.fontFamily[500], fontSize: 12, lineHeight: 15, color: c.brand.primary }}>Treino Concluído</DSText>
      </View>
      <DSText style={{ fontFamily: ds.fontFamily[500], fontSize: 12.5, lineHeight: 15 }}>{workout.name}</DSText>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
        <Icon name="schedule" size={15} color={c.text.soft} />
        <DSText style={{ fontFamily: ds.fontFamily[500], fontSize: 12, lineHeight: 15 }}>{workout.durationMin} min</DSText>
      </View>
    </View>
  );
}

function StatsBlock({ items }: { items: StatItem[] }) {
  const { c } = useDS();
  return (
    <View style={{ marginTop: 4, minHeight: 45, borderRadius: 11, flexDirection: 'row', backgroundColor: c.surface.attach, borderWidth: 1, borderColor: c.border.subtle }}>
      {items.map((item, index) => {
        const style = statStyle(item.key, c);
        return (
          // Colunas 34% · 30% · 36% como no protótipo (3 números); com menos, divididas por igual.
          <View key={item.key ?? index} style={{ flex: items.length === 3 ? [34, 30, 36][index] : 1, flexDirection: 'row', alignItems: 'flex-start', gap: 8, paddingTop: 8, paddingBottom: 6, paddingLeft: 14, minWidth: 0 }}>
            {index > 0 ? <View style={{ position: 'absolute', left: 0, top: 11, bottom: 10, width: 1, backgroundColor: c.border.strong }} /> : null}
            <View style={{ marginTop: -2 }}>
              <Icon name={style.icon} size={19} color={style.color} />
            </View>
            <View style={{ minWidth: 0, flexShrink: 1 }}>
              <DSText style={{ fontFamily: ds.fontFamily[700], fontSize: 13.5, lineHeight: 15 }} numberOfLines={1}>
                {statValue(item)}
              </DSText>
              <DSText style={{ marginTop: 1, fontFamily: ds.fontFamily[500], fontSize: 11, lineHeight: 13, color: c.text.secondary }} numberOfLines={1}>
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
  const soft = c.text.soft;

  const action = (label: string, icon: IconName, color: string, onPress: (() => void) | undefined, value?: string) => (
    <Press
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      pressedScale={0.92}
      style={{ height: 32, minWidth: 32, flexDirection: 'row', alignItems: 'center', gap: 5 }}>
      <Icon name={icon} size={19} color={color} />
      {value !== undefined ? <DSText style={{ fontFamily: ds.fontFamily[500], fontSize: 12.5, color }}>{value}</DSText> : null}
    </Press>
  );

  return (
    <View style={{ backgroundColor: c.surface.primary, borderWidth: 1, borderColor: c.border.subtle, borderRadius: 18, paddingTop: 9, paddingHorizontal: 14 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12.5, paddingRight: 36 }}>
        <Avatar initials={initialsOf(post.author?.name)} uri={post.author?.avatarUrl} size={38} />
        <View style={{ minWidth: 0 }}>
          <DSText style={{ fontFamily: ds.fontFamily[600], fontSize: 13, lineHeight: 15 }} numberOfLines={1}>
            {post.author?.name}
          </DSText>
          <DSText style={{ marginTop: 1, fontFamily: ds.fontFamily[500], fontSize: 11.5, lineHeight: 13, color: c.text.secondary }}>
            {postAge(post.createdAt)}
          </DSText>
        </View>
      </View>
      {onMore ? (
        <Press onPress={onMore} accessibilityRole="button" accessibilityLabel="Mais opções" style={{ position: 'absolute', top: 6, right: 3, width: 36, height: 36, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="more-horiz" size={22} color={soft} />
        </Press>
      ) : null}
      {post.text ? <DSText style={{ marginTop: 4, fontFamily: ds.fontFamily[500], fontSize: 12.5, lineHeight: 15 }}>{post.text}</DSText> : null}
      {post.kind === 'workout' && attachment ? <WorkoutBlock workout={attachment} /> : null}
      {post.kind === 'stats' && attachment?.items?.length ? <StatsBlock items={attachment.items} /> : null}
      <View style={{ flexDirection: 'row', alignItems: 'center', height: 32, marginTop: 2, gap: 18 }}>
        {action(liked ? 'Descurtir' : 'Curtir', liked ? 'favorite' : 'favorite-border', liked ? c.brand.primary : soft, () =>
          post.id && like.mutate({ id: post.id, liked: !liked }, { onError: (error) => toast(error.message) }),
          count(post.likesCount),
        )}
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
          style={{ width: 32, height: 32, marginLeft: -8, alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ transform: [{ scaleX: -1 }] }}>
            <Icon name="reply" size={21} color={soft} />
          </View>
        </Press>
        <View style={{ marginLeft: 'auto' }}>
          {action(saved ? 'Remover dos salvos' : 'Salvar', saved ? 'bookmark' : 'bookmark-border', saved ? c.brand.primary : soft, () =>
            post.id &&
            save.mutate(
              { id: post.id, saved: !saved },
              { onSuccess: () => toast(saved ? 'Removido dos salvos' : 'Publicação salva'), onError: (error) => toast(error.message) },
            ),
          )}
        </View>
      </View>
    </View>
  );
}
