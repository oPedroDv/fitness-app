import * as Linking from 'expo-linking';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Share, View } from 'react-native';

import { useToast } from '@/ui';
import { Avatar, Card, DSScreen, DSStackHeader, DSText, EmptyState, Icon, SecondaryButton, ds, useConfirm, useDS } from '@/ui/inoveo';

import { useFeed, useGroup, useInviteCode, useSquadActions, type Post } from '../api';
import { CommentsSheet } from '../components/comments-sheet';
import { PostCard } from '../components/post-card';
import { PostMenuSheet } from '../components/post-menu-sheet';
import { initialsOf } from '../model/format';

/** Squad (CM-25): membros, convite por código ou link, publicações do grupo e sair. O convite é o card de destaque (ADR 0004 do app). */
export function GroupScreen() {
  const { c } = useDS();
  const toast = useToast();
  const confirm = useConfirm();
  const { id } = useLocalSearchParams<{ id: string }>();
  const group = useGroup(id);
  const g = group.data;
  const isMember = !!g?.viewer?.isMember;
  const invite = useInviteCode(id, isMember && g?.privacy === 'private');
  const feed = useFeed('all', '', isMember, id);
  const { leave } = useSquadActions();
  const [commentsFor, setCommentsFor] = useState<Post | null>(null);
  const [menuFor, setMenuFor] = useState<Post | null>(null);
  const posts = feed.data?.pages.flatMap((page) => page.items ?? []) ?? [];
  const code = invite.data;

  const share = () => {
    if (!code) return;
    const link = Linking.createURL(`/invite/${code}`);
    Share.share({ message: `Entre no meu squad "${g?.name}" no INOVEO: use o código ${code} ou abra ${link}` });
  };

  const onLeave = async () => {
    if (!id || !(await confirm('Sair do squad?', 'Você deixa de ver as publicações do squad. Se for a última pessoa, o squad é apagado.', 'Sair', { danger: true }))) return;
    leave.mutate(id, { onSuccess: () => router.back(), onError: (error) => toast(error.message, 'error') });
  };

  return (
    <DSScreen
      padding={ds.layout.screenMargin}
      gap={ds.spacing.lg}
      header={<DSStackHeader onBack={() => router.back()} title={g?.name ?? 'Squad'} subtitle={g ? `${g.membersCount} ${g.membersCount === 1 ? 'membro' : 'membros'}` : undefined} />}
      onEndReached={() => feed.hasNextPage && !feed.isFetchingNextPage && feed.fetchNextPage()}
      overlay={
        <>
          <CommentsSheet post={commentsFor} onClose={() => setCommentsFor(null)} />
          <PostMenuSheet post={menuFor} onClose={() => setMenuFor(null)} />
        </>
      }>
      {group.isPending ? <ActivityIndicator color={c.text.secondary} /> : null}
      {group.isError ? (
        <DSText variant="meta" tone="error">
          {group.error.message}
        </DSText>
      ) : null}
      {g ? (
        <>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: ds.spacing.md }}>
            {(g.members ?? []).map((m) => (
              <View key={m.id} style={{ alignItems: 'center', gap: ds.spacing.xs, width: 60 }}>
                <Avatar initials={initialsOf(m.name)} uri={m.avatarUrl} size={44} />
                <DSText variant="meta" numberOfLines={1}>
                  {m.name?.split(' ')[0]}
                </DSText>
              </View>
            ))}
          </View>
          {code ? (
            <Card level="hero" style={{ padding: ds.layout.cardPadding, gap: ds.spacing.sm }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Icon name="vpn-key" size={16} color={c.data.community} />
                <DSText variant="overline">Código de convite</DSText>
              </View>
              <DSText variant="numberLarge" selectable style={{ letterSpacing: 4 }}>
                {code}
              </DSText>
              <DSText variant="meta">
                {(g.membersCount ?? 0) >= 5 ? 'O squad está completo (5 pessoas).' : 'Squads têm até 5 pessoas. Quem receber o código entra em Grupos › Usar código.'}
              </DSText>
              <SecondaryButton title="Compartilhar convite" icon="ios-share" onPress={share} style={{ marginTop: ds.spacing.xs }} />
            </Card>
          ) : null}
          <View style={{ gap: ds.layout.groupGap }}>
            {posts.map((post) => (
              <PostCard key={post.id} post={post} onComment={() => setCommentsFor(post)} onMore={() => setMenuFor(post)} />
            ))}
            {feed.isSuccess && !posts.length ? (
              <EmptyState
                icon="forum"
                iconColor={c.data.community}
                title="Nenhuma publicação no squad"
                message="Publique pelo + da barra e escolha o squad como destino."
              />
            ) : null}
          </View>
          {isMember ? <SecondaryButton title="Sair do squad" onPress={onLeave} /> : null}
        </>
      ) : null}
    </DSScreen>
  );
}
