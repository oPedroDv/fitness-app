import * as Linking from 'expo-linking';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Share, View } from 'react-native';

import { useToast } from '@/ui';
import { Avatar, DSScreen, DSStackHeader, DSText, SecondaryButton, ds, useConfirm, useDS } from '@/ui/inoveo';

import { useFeed, useGroup, useInviteCode, useSquadActions, type Post } from '../api';
import { CommentsSheet } from '../components/comments-sheet';
import { PostCard } from '../components/post-card';
import { PostMenuSheet } from '../components/post-menu-sheet';
import { initialsOf } from '../model/format';

/** Squad (CM-25): membros, convite por código ou link, publicações do grupo e sair. */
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
    leave.mutate(id, { onSuccess: () => router.back(), onError: (error) => toast(error.message) });
  };

  return (
    <DSScreen
      padding={20}
      gap={16}
      header={<DSStackHeader onBack={() => router.back()} title={g?.name ?? 'Squad'} subtitle={g ? `${g.membersCount} ${g.membersCount === 1 ? 'membro' : 'membros'}` : undefined} />}
      onEndReached={() => feed.hasNextPage && !feed.isFetchingNextPage && feed.fetchNextPage()}
      overlay={
        <>
          <CommentsSheet post={commentsFor} onClose={() => setCommentsFor(null)} />
          <PostMenuSheet post={menuFor} onClose={() => setMenuFor(null)} />
        </>
      }>
      {group.isPending ? <ActivityIndicator color={c.brand.primary} /> : null}
      {group.isError ? <DSText tone="secondary">{group.error.message}</DSText> : null}
      {g ? (
        <>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14 }}>
            {(g.members ?? []).map((m) => (
              <View key={m.id} style={{ alignItems: 'center', gap: 4, width: 60 }}>
                <Avatar initials={initialsOf(m.name)} uri={m.avatarUrl} size={44} />
                <DSText style={{ fontFamily: ds.fontFamily[500], fontSize: 11.5, color: c.text.secondary }} numberOfLines={1}>
                  {m.name?.split(' ')[0]}
                </DSText>
              </View>
            ))}
          </View>
          {code ? (
            <View style={{ borderRadius: 18, borderWidth: 1, borderColor: c.border.brand, backgroundColor: c.surface.highlight, padding: 16, gap: 10 }}>
              <DSText style={{ fontFamily: ds.fontFamily[500], fontSize: 12.5, color: c.brand.primary }}>Código de convite</DSText>
              <DSText selectable style={{ fontFamily: ds.fontFamily[700], fontSize: 28, letterSpacing: 4 }}>{code}</DSText>
              <DSText style={{ fontFamily: ds.fontFamily[500], fontSize: 12, color: c.text.secondary }}>
                {(g.membersCount ?? 0) >= 5 ? 'O squad está completo (5 pessoas).' : 'Squads têm até 5 pessoas. Quem receber o código entra em Grupos › Usar código.'}
              </DSText>
              <SecondaryButton title="Compartilhar convite" onPress={share} />
            </View>
          ) : null}
          <View style={{ gap: 13.5 }}>
            {posts.map((post) => (
              <PostCard key={post.id} post={post} onComment={() => setCommentsFor(post)} onMore={() => setMenuFor(post)} />
            ))}
            {feed.isSuccess && !posts.length ? (
              <DSText style={{ textAlign: 'center', paddingVertical: 20, fontFamily: ds.fontFamily[500], fontSize: 13, color: c.text.secondary }}>
                Nenhuma publicação no squad ainda. Publique pelo botão + e escolha o squad.
              </DSText>
            ) : null}
          </View>
          {isMember ? <SecondaryButton title="Sair do squad" onPress={onLeave} /> : null}
        </>
      ) : null}
    </DSScreen>
  );
}
