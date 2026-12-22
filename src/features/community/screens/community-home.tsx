import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { Capsule, Card, DSScreen, DSText, EmptyState, Icon, Press, SecondaryButton, SegmentedControl, Stagger, ds, useContentLoad, useDS } from '@/ui/inoveo';

import { useCommunityFeatures, useCurrentChallenge, useFeed, useUnreadCount, type Challenge, type Post } from '../api';
import { ChallengeSheet } from '../components/challenge-sheet';
import { ChallengesArea } from '../components/challenges-area';
import { ExploreArea } from '../components/explore-area';
import { ComposerSheet } from '../components/composer-sheet';
import { GroupsArea } from '../components/groups-area';
import { NotificationsSheet } from '../components/notifications-sheet';
import { PostCard, PostCardSkeleton } from '../components/post-card';
import { PostMenuSheet } from '../components/post-menu-sheet';
import { SquadSheet } from '../components/squad-sheet';
import { FEED_SCOPES, capsuleHead, type FeedScope } from '../model/home';

type Area = 'home' | 'groups' | 'challenges' | 'explore';

/** Lâmina de progresso sobre a Cápsula: trilho da Cápsula e preenchimento verde (você) ou claro (o squad). */
function CapsuleBlade({ value, max, you, label }: { value: number; max: number; you?: boolean; label: string }) {
  const ratio = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(ratio * 100) }}
      style={{ height: 8, marginLeft: 4, borderRadius: 2, overflow: 'hidden', backgroundColor: ds.fixed.capsule.track, transform: [{ skewX: '-26deg' }] }}>
      <View style={{ width: `${ratio * 100}%`, height: '100%', backgroundColor: you ? ds.fixed.pulse.fill : ds.fixed.capsule.text }} />
    </View>
  );
}

/**
 * Desafio em andamento na Cápsula (protótipo `Comunidade`): grupo e prazo, título, o seu progresso e, em desafio de
 * squad, o do squad. Tocar abre a tela do desafio.
 */
function ChallengeCapsule({ challenge, onPress }: { challenge: Challenge; onPress: () => void }) {
  const joined = !!challenge.viewer?.joined;
  const target = challenge.viewer?.target ?? challenge.rule?.target ?? 0;
  const done = challenge.viewer?.progress ?? 0;
  const collective = challenge.group && challenge.collective?.target ? challenge.collective : null;
  const sub = { color: ds.fixed.capsule.sub };
  const strong = { color: ds.fixed.capsule.text };
  return (
    <Press onPress={onPress} accessibilityRole="button" accessibilityLabel={`Desafio ${challenge.title}`} pressedScale={0.98}>
      <Capsule style={{ paddingVertical: 18, paddingHorizontal: 20, gap: ds.spacing.md }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: ds.spacing.sm }}>
          <DSText variant="meta" numberOfLines={1} style={[sub, { flexShrink: 1 }]}>
            {capsuleHead(challenge)}
          </DSText>
          <Icon name="chevron-right" size={16} color={ds.fixed.capsule.sub} />
        </View>
        <DSText variant="sectionTitle" style={strong}>
          {challenge.title}
        </DSText>
        <View style={{ flexDirection: 'row', gap: ds.spacing.lg }}>
          <View style={{ flex: 1, gap: ds.spacing.sm }}>
            <DSText variant="meta" numeric style={sub}>
              {joined ? (
                <>
                  Você <DSText variant="metaStrong" numeric style={strong}>{`${done} de ${target}`}</DSText>
                </>
              ) : (
                'Você ainda não participa'
              )}
            </DSText>
            <CapsuleBlade value={joined ? done : 0} max={target} you label={`Seu progresso: ${joined ? done : 0} de ${target}`} />
          </View>
          {collective ? (
            <View style={{ flex: 1, gap: ds.spacing.sm }}>
              <DSText variant="meta" numeric style={sub}>
                Squad <DSText variant="metaStrong" numeric style={strong}>{`${collective.total ?? 0} de ${collective.target}`}</DSText>
              </DSText>
              <CapsuleBlade value={collective.total ?? 0} max={collective.target ?? 0} label={`Progresso do squad: ${collective.total ?? 0} de ${collective.target}`} />
            </View>
          ) : null}
        </View>
      </Capsule>
    </Press>
  );
}

/** Filtro do feed sublinhado (Seguindo · Grupos · Todos), só com a flag `follow`. */
function ScopeTabs({ value, onChange }: { value: FeedScope; onChange: (scope: FeedScope) => void }) {
  const { c } = useDS();
  return (
    <View accessibilityRole="tablist" accessibilityLabel="Filtro do feed" style={{ flexDirection: 'row', gap: 18, borderBottomWidth: 1, borderColor: c.border.subtle }}>
      {FEED_SCOPES.map((s) => {
        const on = s.value === value;
        return (
          <Press
            key={s.value}
            onPress={() => onChange(s.value)}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            style={{ height: 40, justifyContent: 'center', borderBottomWidth: 2, borderColor: on ? c.text.primary : 'transparent', marginBottom: -1 }}>
            <DSText variant={on ? 'labelStrong' : 'label'} tone={on ? 'primary' : 'secondary'}>
              {s.label}
            </DSText>
          </Press>
        );
      })}
    </View>
  );
}

/**
 * Início da Comunidade no celular (protótipo `Comunidade.dc.html`, direção Instrumento): título com publicar e
 * notificações, áreas Início · Grupos · Desafios · Explorar (com a flag `explore`), o filtro do feed, o desafio na
 * Cápsula e as publicações. Grupos e Desafios mostram as listas atuais até as telas novas (A4).
 */
export function CommunityHome({ onActivate }: { onActivate?: () => void }) {
  const { c } = useDS();
  const features = useCommunityFeatures().data;
  const follow = !!features?.follow;
  const [area, setArea] = useState<Area>('home');
  const [scope, setScope] = useState<FeedScope>('following');
  const [composing, setComposing] = useState(false);
  const [notifying, setNotifying] = useState(false);
  const [menuFor, setMenuFor] = useState<Post | null>(null);
  const [creatingChallenge, setCreatingChallenge] = useState(false);
  const [squadMode, setSquadMode] = useState<'create' | 'join' | null>(null);
  const unread = useUnreadCount();

  // Sem a flag `follow`, os filtros novos não existem no servidor: o feed é o de sempre.
  const feedScope: FeedScope = follow ? scope : 'all';
  const feed = useFeed(feedScope, '', area === 'home');
  const feedLoad = useContentLoad(feed.isPending && area === 'home');
  const challenge = useCurrentChallenge();
  const posts = feed.data?.pages.flatMap((page) => page.items ?? []) ?? [];

  const emptyFeed =
    feedScope === 'following'
      ? { icon: 'group' as const, title: 'Ninguém para mostrar ainda', message: 'Quando você seguir pessoas, as publicações delas aparecem aqui. Em Todos você encontra quem já está publicando.' }
      : feedScope === 'groups'
        ? { icon: 'groups' as const, title: 'Nada nos seus grupos ainda', message: 'As publicações dos grupos de que você participa aparecem aqui.' }
        : { icon: 'forum' as const, title: 'Nenhuma publicação ainda', message: 'Toque no + para compartilhar seu treino ou seus números.' };

  return (
    <DSScreen
      padding={ds.layout.screenMargin}
      gap={20}
      refreshing={feed.isRefetching || challenge.isRefetching}
      onRefresh={() => Promise.all([feed.refetch(), challenge.refetch()])}
      onEndReached={() => area === 'home' && feed.hasNextPage && !feed.isFetchingNextPage && feed.fetchNextPage()}
      overlay={
        <>
          <ComposerSheet key={composing ? 'open' : 'closed'} visible={composing} onClose={() => setComposing(false)} />
          <NotificationsSheet visible={notifying} onClose={() => setNotifying(false)} />
          <PostMenuSheet post={menuFor} onClose={() => setMenuFor(null)} />
          <ChallengeSheet key={creatingChallenge ? 'challenge-open' : 'challenge-closed'} visible={creatingChallenge} onClose={() => setCreatingChallenge(false)} />
          <SquadSheet key={squadMode ?? 'squad-closed'} mode={squadMode} onClose={() => setSquadMode(null)} />
        </>
      }>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: ds.spacing.md }}>
        <DSText variant="pageTitle" accessibilityRole="header">
          Comunidade
        </DSText>
        <View style={{ flexDirection: 'row', gap: ds.spacing.sm }}>
          <Press
            onPress={() => setComposing(true)}
            accessibilityRole="button"
            accessibilityLabel="Nova publicação"
            pressedScale={0.94}
            style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: ds.fixed.pulse.fill, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="add" size={22} color={ds.fixed.pulse.onFill} />
          </Press>
          <Press
            onPress={() => setNotifying(true)}
            accessibilityRole="button"
            accessibilityLabel={unread.data ? `Notificações, ${unread.data} novas` : 'Notificações'}
            pressedScale={0.94}
            style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: c.layer.raised, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="notifications-none" size={22} color={c.text.primary} />
            {unread.data ? (
              <View style={{ position: 'absolute', top: 10, right: 11, width: 8, height: 8, borderRadius: 4, backgroundColor: ds.fixed.pulse.fill, borderWidth: 2, borderColor: c.layer.raised }} />
            ) : null}
          </Press>
        </View>
      </View>

      {onActivate ? (
        <Card onPress={onActivate} accessibilityLabel="Ativar a comunidade" style={{ flexDirection: 'row', alignItems: 'center', gap: ds.spacing.md }}>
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

      <SegmentedControl<Area>
        accessibilityLabel="Áreas da comunidade"
        value={area}
        onChange={setArea}
        options={[
          { value: 'home', label: 'Início' },
          { value: 'groups', label: 'Grupos' },
          { value: 'challenges', label: 'Desafios' },
          // Mock "ComExplorar": a quarta área, com a flag `explore`.
          ...(features?.explore ? [{ value: 'explore' as const, label: 'Explorar' }] : []),
        ]}
      />

      {area === 'home' ? (
        <>
          {follow ? <ScopeTabs value={scope} onChange={setScope} /> : null}
          {challenge.data ? <ChallengeCapsule challenge={challenge.data} onPress={() => router.push(`/community/challenge/${challenge.data!.id}`)} /> : null}
          <View>
            {feedLoad.skeleton ? (
              <>
                <PostCardSkeleton />
                <PostCardSkeleton />
              </>
            ) : null}
            {posts.map((post, i) => (
              <Stagger key={post.id} index={i} animate={feedLoad.animate}>
                <PostCard post={post} onComment={() => post.id && router.push(`/community/post/${post.id}`)} onMore={() => setMenuFor(post)} />
              </Stagger>
            ))}
            {feed.isError ? (
              <DSText variant="meta" tone="error">
                {feed.error.message}
              </DSText>
            ) : null}
            {feed.isSuccess && !posts.length ? (
              <EmptyState icon={emptyFeed.icon} iconColor={c.data.community} title={emptyFeed.title} message={emptyFeed.message}>
                {feedScope === 'following' ? <SecondaryButton title="Ver Todos" onPress={() => setScope('all')} style={{ marginTop: ds.spacing.sm }} /> : null}
              </EmptyState>
            ) : null}
            {feed.isFetchingNextPage ? <ActivityIndicator color={c.text.secondary} style={{ marginTop: ds.spacing.lg }} /> : null}
          </View>
        </>
      ) : null}

      {area === 'groups' ? <GroupsArea onCreateSquad={() => setSquadMode('create')} onJoinCode={() => setSquadMode('join')} /> : null}

      {area === 'challenges' ? <ChallengesArea onCreate={() => setCreatingChallenge(true)} /> : null}

      {area === 'explore' ? <ExploreArea /> : null}
    </DSScreen>
  );
}
