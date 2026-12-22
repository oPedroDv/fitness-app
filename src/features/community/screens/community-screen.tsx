import { useEffect, useState } from 'react';
import { ActivityIndicator, TextInput, View } from 'react-native';

import { useAccount } from '@/features/account';
import { Avatar, BrandMark, Card, DSScreen, DSText, EmptyState, Icon, Press, SecondaryButton, Stagger, ds, useContentLoad, useDS, type IconName } from '@/ui/inoveo';
import { router } from 'expo-router';

import { useChallenges, useCommunityMe, useCurrentChallenge, useFeed, useGroups, useUnreadCount, type Post } from '../api';
import { CommentsSheet } from '../components/comments-sheet';
import { NotificationsSheet } from '../components/notifications-sheet';
import { PostMenuSheet } from '../components/post-menu-sheet';
import { ChallengeCard } from '../components/challenge-card';
import { ChallengeSheet } from '../components/challenge-sheet';
import { CommunityWide } from '../components/community-wide';
import { useWideLayout } from '@/ui/inoveo/use-wide-layout';
import { FilterChips, type CommunityFilter } from '../components/filter-chips';
import { GroupRow } from '../components/group-row';
import { PostCard, PostCardSkeleton } from '../components/post-card';
import { SquadSheet } from '../components/squad-sheet';
import { initialsOf } from '../model/format';
import { ActivationScreen } from './activation-screen';
import { CommunityHome } from './community-home';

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
 * Aba Comunidade. Quem ainda não ativou a Comunidade v2 vê a ativação (F-01, RN-CM-26); "Agora não" mostra o feed dos
 * squads com um atalho para ativar. Backend sem a fase C1 (`null`) ou com erro no perfil: segue o feed de sempre.
 * No celular, o Início redesenhado (`CommunityHome`, protótipo da nova direção); em tela larga, o layout da web.
 */
export function CommunityScreen() {
  const { c } = useDS();
  const me = useCommunityMe();
  const wide = useWideLayout();
  const [later, setLater] = useState(false);
  if (me.isPending) {
    return (
      <DSScreen padding={ds.layout.screenMargin}>
        <ActivityIndicator color={c.text.secondary} style={{ marginTop: 120 }} />
      </DSScreen>
    );
  }
  const pending = !!me.data && !me.data.activated;
  if (pending && !later) return <ActivationScreen me={me.data!} onLater={() => setLater(true)} />;
  const onActivate = pending ? () => setLater(false) : undefined;
  return wide ? <CommunityFeed onActivate={onActivate} /> : <CommunityHome onActivate={onActivate} />;
}

/**
 * Feed da aba Comunidade (protótipo, ADR 0022): cabeçalho, título, busca, chips Todos · Desafios · Conquistas · Grupos, card
 * do Desafio da Semana e o feed por cursor. Conquistas ficam vazias nesta entrega (CM-14). Publicar é pelo + da barra.
 * Hierarquia do ADR 0004 do app: cards sem borda, estados vazios com o próximo passo, ícones na cor do dado.
 */
function CommunityFeed({ onActivate }: { onActivate?: () => void }) {
  const { c } = useDS();
  const account = useAccount();
  const [filter, setFilter] = useState<CommunityFilter>('Todos');
  const [query, setQuery] = useState('');
  const q = useDebounced(query).trim();
  const searching = q.length >= 2;
  const [commentsFor, setCommentsFor] = useState<Post | null>(null);
  const [menuFor, setMenuFor] = useState<Post | null>(null);
  const [notifying, setNotifying] = useState(false);
  const [creatingChallenge, setCreatingChallenge] = useState(false);
  const [squadMode, setSquadMode] = useState<'create' | 'join' | null>(null);
  const unread = useUnreadCount();
  const wide = useWideLayout();

  const showFeed = filter === 'Todos' || filter === 'Conquistas';
  const feed = useFeed(filter === 'Conquistas' ? 'achievements' : 'all', q, showFeed);
  const feedLoad = useContentLoad(feed.isPending && showFeed);
  const challenge = useCurrentChallenge();
  const challenges = useChallenges(filter === 'Desafios');
  const groups = useGroups('mine', filter === 'Grupos');
  const discover = useGroups('discover', filter === 'Grupos');

  const posts = feed.data?.pages.flatMap((page) => page.items ?? []) ?? [];
  const showChallenge = filter === 'Todos' && !searching && !!challenge.data;
  const allGroups = [...(groups.data ?? []), ...(discover.data ?? [])];

  const emptyCard = (icon: IconName, color: string | undefined, title: string, message: string) => (
    <EmptyState icon={icon} iconColor={color} title={title} message={message} />
  );

  const overlay = (
    <>
      <CommentsSheet post={commentsFor} onClose={() => setCommentsFor(null)} />
      <PostMenuSheet post={menuFor} onClose={() => setMenuFor(null)} />
      <ChallengeSheet key={creatingChallenge ? 'challenge-open' : 'challenge-closed'} visible={creatingChallenge} onClose={() => setCreatingChallenge(false)} />
      <SquadSheet key={squadMode ?? 'squad-closed'} mode={squadMode} onClose={() => setSquadMode(null)} />
      <NotificationsSheet visible={notifying} onClose={() => setNotifying(false)} />
    </>
  );
  // Desafios, grupos ou feed, conforme o filtro. Igual nos dois layouts.
  const lists = (
    <>
      {filter === 'Desafios' ? (
        <View style={{ marginTop: ds.layout.groupGap, gap: ds.layout.groupGap }}>
          <SecondaryButton title="Criar desafio" icon="add" onPress={() => setCreatingChallenge(true)} />
          {(challenges.data ?? []).map((item) => (
            <ChallengeCard key={item.id} challenge={item} />
          ))}
          {challenges.isSuccess && !challenges.data.length
            ? emptyCard('emoji-events', c.data.achievement, 'Nenhum desafio ativo', 'Crie um desafio para a semana e convide seu squad a treinar junto.')
            : null}
        </View>
      ) : null}

      {filter === 'Grupos' ? (
        <View style={{ marginTop: ds.layout.groupGap, gap: ds.layout.groupGap }}>
          <View style={{ flexDirection: 'row', gap: ds.spacing.md }}>
            <SecondaryButton title="Criar squad" icon="group-add" onPress={() => setSquadMode('create')} style={{ flex: 1 }} />
            <SecondaryButton title="Usar código" icon="vpn-key" onPress={() => setSquadMode('join')} style={{ flex: 1 }} />
          </View>
          {allGroups.map((group) => (
            <GroupRow key={group.id} group={group} onOpen={group.viewer?.isMember ? () => router.push(`/community/group/${group.id}`) : undefined} />
          ))}
          {groups.isSuccess && !allGroups.length
            ? emptyCard('group', c.data.community, 'Nenhum grupo ainda', 'Crie um squad para treinar com amigos ou entre com o código que alguém te passou.')
            : null}
        </View>
      ) : null}

      {showFeed ? (
        <View style={{ marginTop: ds.layout.groupGap, gap: ds.layout.groupGap }}>
          {feedLoad.skeleton ? (
            <>
              <PostCardSkeleton />
              <PostCardSkeleton />
            </>
          ) : null}
          {posts.map((post, i) => (
            <Stagger key={post.id} index={i} animate={feedLoad.animate}>
              <PostCard post={post} onComment={() => setCommentsFor(post)} onMore={() => setMenuFor(post)} />
            </Stagger>
          ))}
          {feed.isError ? (
            <DSText variant="meta" tone="error">
              {feed.error.message}
            </DSText>
          ) : null}
          {feed.isSuccess && !posts.length
            ? searching
              ? emptyCard('search', undefined, 'Nada encontrado', `Nenhuma publicação com “${q}”. Tente outra palavra.`)
              : filter === 'Conquistas'
                ? emptyCard('emoji-events', c.data.achievement, 'Nenhuma conquista ainda', 'Recordes e desafios concluídos publicados pela comunidade aparecem aqui.')
                : emptyCard('forum', c.data.community, 'Nenhuma publicação ainda', wide ? 'Use “Publicar”, no topo, para compartilhar seu treino ou seus números.' : 'Toque no + da barra para compartilhar seu treino ou seus números.')
            : null}
          {feed.isFetchingNextPage ? <ActivityIndicator color={c.text.secondary} /> : null}
        </View>
      ) : null}
    </>
  );
  const loadMore = () => feed.hasNextPage && !feed.isFetchingNextPage && feed.fetchNextPage();

  if (wide) {
    return (
      <CommunityWide
        filter={filter}
        onFilter={setFilter}
        query={query}
        onQuery={setQuery}
        unread={unread.data ?? 0}
        onNotifications={() => setNotifying(true)}
        challenge={challenge.data ?? undefined}
        onSquad={setSquadMode}
        onEndReached={loadMore}
        overlay={overlay}>
        {lists}
      </CommunityWide>
    );
  }

  return (
    <DSScreen
      padding={ds.layout.screenMargin}
      gap={0}
      refreshing={feed.isRefetching || challenge.isRefetching}
      onRefresh={() => Promise.all([feed.refetch(), challenge.refetch(), challenges.refetch(), groups.refetch(), discover.refetch()])}
      onEndReached={loadMore}
      overlay={overlay}>
      <View style={{ height: 64, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <BrandMark />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 11 }}>
          <Press
            onPress={() => setNotifying(true)}
            accessibilityRole="button"
            accessibilityLabel={unread.data ? `Notificações, ${unread.data} novas` : 'Notificações'}
            pressedScale={0.94}
            style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: c.layer.card, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="notifications-none" size={22} color={c.text.primary} />
            {unread.data ? <View style={{ position: 'absolute', top: 4, right: 4, width: 9, height: 9, borderRadius: 5, borderWidth: 2, borderColor: c.layer.card, backgroundColor: c.data.community }} /> : null}
          </Press>
          <Press onPress={() => router.push('/account')} accessibilityRole="button" accessibilityLabel="Abrir Conta" pressedScale={0.94}>
            <Avatar initials={initialsOf(account.data?.displayName)} size={40} />
          </Press>
        </View>
      </View>
      <DSText accessibilityRole="header" variant="pageTitle">
        Comunidade
      </DSText>
      <DSText variant="text" tone="secondary" style={{ marginTop: ds.spacing.xs }}>
        Evolua junto com pessoas que têm{'\n'}os mesmos objetivos que você.
      </DSText>

      {onActivate ? (
        <Card onPress={onActivate} accessibilityLabel="Ativar a comunidade" style={{ marginTop: ds.layout.groupGap, flexDirection: 'row', alignItems: 'center', gap: ds.spacing.md }}>
          <Icon name="group-add" size={22} color={c.brand.primary} />
          <View style={{ flex: 1 }}>
            <DSText variant="value">Ative sua comunidade</DSText>
            <DSText variant="meta" style={{ marginTop: 2 }}>
              Escolha como você aparece para seguir pessoas e publicar para todos.
            </DSText>
          </View>
          <Icon name="chevron-right" size={22} color={c.text.secondary} />
        </Card>
      ) : null}

      <View style={{ marginTop: ds.layout.groupGap, height: 44, borderRadius: 22, backgroundColor: c.layer.card, flexDirection: 'row', alignItems: 'center', gap: ds.spacing.sm, paddingLeft: 14, paddingRight: 8 }}>
        <Icon name="search" size={21} color={c.text.secondary} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Buscar na comunidade..."
          placeholderTextColor={c.text.tertiary}
          accessibilityLabel="Buscar na comunidade"
          returnKeyType="search"
          style={{ ...ds.type.text, lineHeight: undefined, flex: 1, minWidth: 0, height: '100%', padding: 0, color: c.text.primary }}
        />
        {query ? (
          <Press onPress={() => setQuery('')} accessibilityRole="button" accessibilityLabel="Limpar busca" style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: c.layer.raised, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="close" size={16} color={c.text.primary} />
          </Press>
        ) : null}
      </View>

      <View style={{ marginTop: ds.layout.groupGap }}>
        <FilterChips value={filter} onChange={setFilter} />
      </View>

      {showChallenge ? (
        <View style={{ marginTop: ds.layout.groupGap }}>
          <ChallengeCard challenge={challenge.data!} />
        </View>
      ) : null}
      {lists}
    </DSScreen>
  );
}
