import * as Linking from 'expo-linking';
import { router } from 'expo-router';
import { View } from 'react-native';

import { useToast } from '@/ui';
import { Avatar, cardSurface, DSText, Icon, Press, Skeleton, SkeletonGroup, SkeletonText, ds, useDS } from '@/ui/inoveo';

import { useToggleLike, type Post } from '../api';
import { count, initialsOf, type StatItem, type WorkoutAttachment } from '../model/format';
import { commentLabel, postMeta, reasonLine, statParts } from '../model/home';

/** Lâmina pequena (Instrumento): marca inclinada 26° antes do motivo, no botão "Dar força" e nos anexos. */
function Mark({ color, width = 5, height = 12 }: { color: string; width?: number; height?: number }) {
  return <View style={{ width, height, borderRadius: width > 6 ? 2 : 1, backgroundColor: color, transform: [{ skewX: '-26deg' }] }} />;
}

/** Treino anexado (protótipo `Comunidade`): placa com lâmina, nome, "Treino concluído" e os minutos em numeral leve. */
function WorkoutBlock({ workout }: { workout: WorkoutAttachment }) {
  const { c } = useDS();
  return (
    <View style={{ ...cardSurface(c), borderRadius: ds.radius.card, paddingVertical: 14, paddingHorizontal: ds.spacing.lg, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
      <View style={{ marginLeft: 4 }}>
        <Mark color={c.text.primary} width={8} height={32} />
      </View>
      <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
        <DSText variant="value" numberOfLines={1}>
          {workout.name}
        </DSText>
        <DSText variant="meta">Treino concluído</DSText>
      </View>
      {workout.durationMin ? (
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 3 }}>
          <DSText variant="numberMedium" numeric>
            {String(workout.durationMin)}
          </DSText>
          <DSText variant="meta">min</DSText>
        </View>
      ) : null}
    </View>
  );
}

/** Números anexados: placa em colunas, numeral leve com a unidade pequena e a legenda embaixo. */
function StatsBlock({ items }: { items: StatItem[] }) {
  const { c } = useDS();
  return (
    <View style={{ ...cardSurface(c), borderRadius: ds.radius.card, paddingVertical: 14, flexDirection: 'row' }}>
      {items.map((item, index) => {
        const { value, unit } = statParts(item);
        return (
          <View key={item.key ?? index} style={{ flex: 1, minWidth: 0, gap: 4, paddingHorizontal: ds.spacing.lg, borderLeftWidth: index ? 1 : 0, borderColor: c.border.subtle }}>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 3 }}>
              <DSText variant="numberMedium" numeric numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} style={{ flexShrink: 1 }}>
                {value}
              </DSText>
              {unit ? <DSText variant="meta">{unit}</DSText> : null}
            </View>
            <DSText variant="meta" numberOfLines={1}>
              {item.label}
            </DSText>
          </View>
        );
      })}
    </View>
  );
}

/** Link do post (`/p/{id}`, COMUNIDADE-BACKEND §1): quem pode ver o post abre a publicação com os comentários. */
export function postLink(id: string) {
  return Linking.createURL(`/p/${id}`);
}

/**
 * Post do feed (protótipo `Comunidade.dc.html`): sem placa, separado por linha. Motivo (por que aparece), autor com
 * quando e para quem, "Pergunta", texto, anexo e as pílulas "Dar força" e "Comentar". Salvar e copiar o link ficam
 * no menu "•••".
 */
export function PostCard({ post, onComment, onMore, detail }: { post: Post; onComment?: () => void; onMore?: () => void; detail?: boolean }) {
  const { c } = useDS();
  const toast = useToast();
  const like = useToggleLike();
  const liked = !!post.viewer?.liked;
  const attachment = post.attachment as (WorkoutAttachment & { items?: StatItem[] }) | undefined;
  const reason = reasonLine(post);
  const likes = post.likesCount ?? 0;

  // `detail` (mock "ComPost", publicação aberta): sem linha embaixo, avatar 44, "Pergunta" na linha do autor, texto
  // 19·500 e só "Dar força" (as respostas vêm na própria página).
  const question = post.kind === 'question' ? (
    <View style={{ alignSelf: detail ? 'center' : 'flex-start', height: detail ? 28 : 26, paddingHorizontal: detail ? 12 : 10, borderRadius: 14, backgroundColor: c.layer.raised, justifyContent: 'center' }}>
      <DSText variant="metaStrong" tone="primary">
        Pergunta
      </DSText>
    </View>
  ) : null;
  return (
    <View style={detail ? { gap: ds.spacing.lg } : { paddingVertical: 18, gap: ds.spacing.md, borderBottomWidth: 1, borderColor: c.border.subtle }}>
      {reason ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
          <Mark color={reason.tone === 'following' ? ds.fixed.pulse.fill : c.text.primary} />
          <DSText variant="meta" numberOfLines={1} style={{ flexShrink: 1 }}>
            {reason.text}
          </DSText>
        </View>
      ) : null}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Press
          onPress={post.author?.id ? () => router.push(`/community/profile/${post.author!.id}`) : undefined}
          disabled={!post.author?.id}
          accessibilityRole="button"
          accessibilityLabel={`Abrir o perfil de ${post.author?.name ?? 'quem publicou'}`}
          style={{ flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Avatar initials={initialsOf(post.author?.name)} uri={post.author?.avatarUrl} size={detail ? 44 : 40} />
          <View style={{ flex: 1, minWidth: 0 }}>
            <DSText variant="value" numberOfLines={1}>
              {post.author?.name}
            </DSText>
            <DSText variant="meta" numberOfLines={1}>
              {postMeta(post)}
            </DSText>
          </View>
        </Press>
        {detail ? question : null}
        {onMore && !detail ? (
          <Press onPress={onMore} accessibilityRole="button" accessibilityLabel="Mais opções" style={{ width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="more-horiz" size={20} color={c.text.secondary} />
          </Press>
        ) : null}
      </View>
      {detail ? null : question}
      {post.text ? (
        <DSText variant={detail ? 'postLead' : 'text'} style={detail ? undefined : { lineHeight: 23 }}>
          {post.text}
        </DSText>
      ) : null}
      {post.kind === 'workout' && attachment ? <WorkoutBlock workout={attachment} /> : null}
      {post.kind === 'stats' && attachment?.items?.length ? <StatsBlock items={attachment.items} /> : null}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: ds.spacing.sm }}>
        <Press
          onPress={() => post.id && like.mutate({ id: post.id, liked: !liked }, { onError: (error) => toast(error.message) })}
          accessibilityRole="button"
          accessibilityLabel={`Dar força, ${likes}`}
          accessibilityState={{ selected: liked }}
          pressedScale={0.96}
          style={{ height: 38, paddingHorizontal: 14, borderRadius: 19, backgroundColor: liked ? c.text.primary : c.layer.raised, flexDirection: 'row', alignItems: 'center', gap: 7 }}>
          <Mark color={liked ? ds.fixed.pulse.fill : c.text.tertiary} height={14} />
          <DSText variant="labelStrong" numeric style={{ color: liked ? c.background.primary : c.text.primary }}>
            {`Dar força · ${count(likes)}`}
          </DSText>
        </Press>
        {detail ? null : <Press
          onPress={onComment}
          disabled={!onComment}
          accessibilityRole="button"
          accessibilityLabel={commentLabel(post)}
          pressedScale={0.96}
          style={{ height: 38, paddingHorizontal: 14, borderRadius: 19, backgroundColor: c.layer.raised, justifyContent: 'center' }}>
          <DSText variant="labelStrong" numeric tone="primary">
            {commentLabel(post)}
          </DSText>
        </Press>}
      </View>
    </View>
  );
}

/** Publicação no esqueleto (microinteração 5): autor, duas linhas de texto e as pílulas, nas medidas do post. */
export function PostCardSkeleton() {
  const { c } = useDS();
  return (
    <SkeletonGroup style={{ paddingVertical: 18, gap: ds.spacing.md, borderBottomWidth: 1, borderColor: c.border.subtle }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Skeleton width={40} height={40} radius={20} />
        <View style={{ flex: 1 }}>
          <SkeletonText variant="labelStrong" width="45%" />
          <SkeletonText variant="meta" width="25%" />
        </View>
      </View>
      <View>
        <SkeletonText variant="text" width="90%" />
        <SkeletonText variant="text" width="55%" />
      </View>
      <View style={{ flexDirection: 'row', gap: ds.spacing.sm }}>
        <Skeleton width={120} height={38} radius={19} />
        <Skeleton width={110} height={38} radius={19} />
      </View>
    </SkeletonGroup>
  );
}
