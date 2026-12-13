import { useEffect, useState } from 'react';
import { ActivityIndicator, TextInput, View } from 'react-native';

import { useAccount } from '@/features/account';
import { Avatar, BrandMark, DSScreen, DSText, Icon, Press, SecondaryButton, ds, useDS } from '@/ui/inoveo';
import { router } from 'expo-router';

import { useChallenges, useCurrentChallenge, useFeed, useGroups, useUnreadCount, type Post } from '../api';
import { CommentsSheet } from '../components/comments-sheet';
import { ComposerSheet } from '../components/composer-sheet';
import { NotificationsSheet } from '../components/notifications-sheet';
import { PostMenuSheet } from '../components/post-menu-sheet';
import { GradientFill } from '../components/gradient-fill';
import { ChallengeCard } from '../components/challenge-card';
import { ChallengeSheet } from '../components/challenge-sheet';
import { FilterChips, type CommunityFilter } from '../components/filter-chips';
import { GroupRow } from '../components/group-row';
import { PostCard } from '../components/post-card';
import { SquadSheet } from '../components/squad-sheet';
import { initialsOf } from '../model/format';

/** Busca com espera de 300 ms (COMUNIDADE-BACKEND §7). */
function useDebounced(value: string, ms = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), ms);
    return () => clearTimeout(timer);
  }, [value, ms]);
  return debounced;
}

/**
 * Aba Comunidade (protótipo, ADR 0022): cabeçalho, título, busca, chips Todos · Desafios · Conquistas · Grupos, card
 * do Desafio da Semana e o feed por cursor. Conquistas ficam vazias nesta entrega (CM-14).
 */
export function CommunityScreen() {
  const { c } = useDS();
  const account = useAccount();
  const [filter, setFilter] = useState<CommunityFilter>('Todos');
  const [query, setQuery] = useState('');
  const q = useDebounced(query).trim();
  const searching = q.length >= 2;
  const [commentsFor, setCommentsFor] = useState<Post | null>(null);
  const [menuFor, setMenuFor] = useState<Post | null>(null);
  const [composing, setComposing] = useState(false);
  const [notifying, setNotifying] = useState(false);
  const [creatingChallenge, setCreatingChallenge] = useState(false);
  const [squadMode, setSquadMode] = useState<'create' | 'join' | null>(null);
  const unread = useUnreadCount();

  const showFeed = filter === 'Todos' || filter === 'Conquistas';
  const feed = useFeed(filter === 'Conquistas' ? 'achievements' : 'all', q, showFeed);
  const challenge = useCurrentChallenge();
  const challenges = useChallenges(filter === 'Desafios');
  const groups = useGroups('mine', filter === 'Grupos');
  const discover = useGroups('discover', filter === 'Grupos');

  const posts = feed.data?.pages.flatMap((page) => page.items ?? []) ?? [];
  const showChallenge = filter === 'Todos' && !searching && !!challenge.data;
  const allGroups = [...(groups.data ?? []), ...(discover.data ?? [])];

  const emptyCard = (message: string) => (
    <View style={{ paddingVertical: 28, paddingHorizontal: 20, borderRadius: 18, borderWidth: 1, borderStyle: 'dashed', borderColor: c.border.subtle }}>
      <DSText style={{ textAlign: 'center', fontFamily: ds.fontFamily[500], fontSize: 13, color: c.text.secondary }}>{message}</DSText>
    </View>
  );

  return (
    <DSScreen
      padding={18}
      gap={0}
      refreshing={feed.isRefetching || challenge.isRefetching}
      onRefresh={() => Promise.all([feed.refetch(), challenge.refetch(), challenges.refetch(), groups.refetch(), discover.refetch()])}
      onEndReached={() => feed.hasNextPage && !feed.isFetchingNextPage && feed.fetchNextPage()}
      overlay={
        <>
          <Press
            onPress={() => setComposing(true)}
            accessibilityRole="button"
            accessibilityLabel="Nova publicação"
            pressedScale={0.92}
            style={{ position: 'absolute', right: 15, bottom: 16, width: 42, height: 42, borderRadius: 21, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', shadowColor: ds.fixed.shadow, shadowOpacity: 0.35, shadowRadius: 10, shadowOffset: { width: 0, height: 8 }, elevation: 8 }}>
            <GradientFill radius={21} vertical />
            <Icon name="add" size={28} color={c.text.onBrand} />
          </Press>
          <CommentsSheet post={commentsFor} onClose={() => setCommentsFor(null)} />
          <PostMenuSheet post={menuFor} onClose={() => setMenuFor(null)} />
          {/* Montada de novo a cada abertura: começa vazia. */}
          <ComposerSheet key={composing ? 'open' : 'closed'} visible={composing} onClose={() => setComposing(false)} />
          <ChallengeSheet key={creatingChallenge ? 'challenge-open' : 'challenge-closed'} visible={creatingChallenge} onClose={() => setCreatingChallenge(false)} />
          <SquadSheet key={squadMode ?? 'squad-closed'} mode={squadMode} onClose={() => setSquadMode(null)} />
          <NotificationsSheet visible={notifying} onClose={() => setNotifying(false)} />
        </>
      }>
      <View style={{ height: 64, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <BrandMark />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 11 }}>
          <Press
            onPress={() => setNotifying(true)}
            accessibilityRole="button"
            accessibilityLabel={unread.data ? `Notificações, ${unread.data} novas` : 'Notificações'}
            pressedScale={0.94}
            style={{ width: 38, height: 38, borderRadius: 19, borderWidth: 1, borderColor: c.border.strong, backgroundColor: c.surface.primary, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="notifications-none" size={22} color={c.text.primary} />
            {unread.data ? <View style={{ position: 'absolute', top: 2, right: 2, width: 8, height: 8, borderRadius: 4, backgroundColor: c.brand.primary }} /> : null}
          </Press>
          <Press onPress={() => router.push('/account')} accessibilityRole="button" accessibilityLabel="Abrir Conta" pressedScale={0.94}>
            <Avatar initials={initialsOf(account.data?.displayName)} size={38} />
          </Press>
        </View>
      </View>
      <DSText accessibilityRole="header" style={{ fontFamily: ds.fontFamily[700], fontSize: 30.5, lineHeight: 34, letterSpacing: -0.61 }}>
        Comunidade
      </DSText>
      <DSText style={{ marginTop: 4, fontFamily: ds.fontFamily[500], fontSize: 14, lineHeight: 18, color: c.text.secondary }}>
        Evolua junto com pessoas que têm{'\n'}os mesmos objetivos que você.
      </DSText>

      <View style={{ marginTop: 13, height: 38, borderRadius: 19, backgroundColor: c.surface.primary, borderWidth: 1, borderColor: c.border.subtle, flexDirection: 'row', alignItems: 'center', gap: 9, paddingLeft: 14, paddingRight: 6 }}>
        <Icon name="search" size={21} color={c.text.soft} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Buscar na comunidade..."
          placeholderTextColor={c.text.tertiary}
          accessibilityLabel="Buscar na comunidade"
          returnKeyType="search"
          style={{ flex: 1, minWidth: 0, height: '100%', padding: 0, color: c.text.primary, fontFamily: ds.fontFamily[500], fontSize: 13 }}
        />
        {query ? (
          <Press onPress={() => setQuery('')} accessibilityRole="button" accessibilityLabel="Limpar busca" style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: c.surface.elevated, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="close" size={16} color={c.text.primary} />
          </Press>
        ) : null}
      </View>

      <View style={{ marginTop: 12.5 }}>
        <FilterChips value={filter} onChange={setFilter} />
      </View>

      {showChallenge ? (
        <View style={{ marginTop: 12.5 }}>
          <ChallengeCard challenge={challenge.data!} />
        </View>
      ) : null}
      {filter === 'Desafios' ? (
        <View style={{ marginTop: 12.5, gap: 10 }}>
          <SecondaryButton title="Criar desafio" icon="add" onPress={() => setCreatingChallenge(true)} />
          {(challenges.data ?? []).map((item) => (
            <ChallengeCard key={item.id} challenge={item} />
          ))}
          {challenges.isSuccess && !challenges.data.length ? emptyCard('Nenhum desafio ativo agora.') : null}
        </View>
      ) : null}

      {filter === 'Grupos' ? (
        <View style={{ marginTop: 12.5, gap: 10 }}>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <SecondaryButton title="Criar squad" icon="group-add" onPress={() => setSquadMode('create')} style={{ flex: 1 }} />
            <SecondaryButton title="Usar código" icon="vpn-key" onPress={() => setSquadMode('join')} style={{ flex: 1 }} />
          </View>
          {allGroups.map((group) => (
            <GroupRow key={group.id} group={group} onOpen={group.viewer?.isMember ? () => router.push(`/community/group/${group.id}`) : undefined} />
          ))}
          {groups.isSuccess && !allGroups.length ? emptyCard('Você ainda não participa de nenhum grupo.') : null}
        </View>
      ) : null}

      {showFeed ? (
        <View style={{ marginTop: 16.5, gap: 13.5 }}>
          {posts.map((post) => (
            <PostCard key={post.id} post={post} onComment={() => setCommentsFor(post)} onMore={() => setMenuFor(post)} />
          ))}
          {feed.isPending ? <ActivityIndicator color={c.brand.primary} /> : null}
          {feed.isError ? emptyCard(feed.error.message) : null}
          {feed.isSuccess && !posts.length
            ? emptyCard(searching ? `Nada encontrado para “${q}”.` : filter === 'Conquistas' ? 'Nenhuma conquista publicada ainda.' : 'Nenhuma publicação por aqui ainda.')
            : null}
          {feed.isFetchingNextPage ? <ActivityIndicator color={c.brand.primary} /> : null}
        </View>
      ) : null}
    </DSScreen>
  );
}
