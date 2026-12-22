import * as Linking from 'expo-linking';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Share, View } from 'react-native';

import { useToast } from '@/ui';
import { Avatar, BottomSheet, cardSurface, DSScreen, DSText, Icon, IconButton, Press, SecondaryButton, ds, useConfirm, useDS } from '@/ui/inoveo';

import { useFeed, useGroup, useInviteCode, useSquadActions, type Group, type Post } from '../api';
import { ComposerSheet } from '../components/composer-sheet';
import { JoinGroupSheet } from '../components/join-group-sheet';
import { count, initialsOf, postAge } from '../model/format';
import { categoryLabel, parseRules } from '../model/groups';

type Tab = 'talk' | 'about';

/** Marca de grupo oficial no topo (mock "ComGrupo"): as três lâminas, um pouco maiores que na lista. */
function OfficialMarkLarge() {
  const { c } = useDS();
  const blade = (color: string, skew: string) => <View style={{ width: 4, height: 12, borderRadius: 1, backgroundColor: color, transform: [{ skewX: skew }] }} />;
  return (
    <View style={{ flexDirection: 'row', gap: 1, paddingLeft: 2 }}>
      {blade(c.brand.primary, '-26deg')}
      {blade(c.text.primary, '26deg')}
      {blade(c.brand.primary, '-26deg')}
    </View>
  );
}

/** Publicação na conversa do grupo (mock "ComGrupo"): avatar 36, nome e idade, chip Pergunta, texto e o rodapé. */
function GroupPost({ post }: { post: Post }) {
  const { c } = useDS();
  const question = post.kind === 'question';
  const comments = post.commentsCount ?? 0;
  const foot = question
    ? `${comments} ${comments === 1 ? 'resposta' : 'respostas'}${post.helpfulCommentId ? ' · 1 ajudou' : ''}`
    : `Dar força · ${count(post.likesCount)} · ${comments} ${comments === 1 ? 'comentário' : 'comentários'}`;
  return (
    <Press
      onPress={() => post.id && router.push(`/community/post/${post.id}`)}
      accessibilityRole="button"
      pressedScale={1}
      style={{ gap: 10, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: c.border.subtle }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Avatar initials={initialsOf(post.author?.name)} uri={post.author?.avatarUrl} size={36} />
        <View style={{ flex: 1, minWidth: 0 }}>
          <DSText variant="sectionLabel" numberOfLines={1}>
            {post.author?.name}
          </DSText>
          <DSText variant="meta">{postAge(post.createdAt)}</DSText>
        </View>
        {question ? (
          <View style={{ height: 26, paddingHorizontal: 10, borderRadius: 13, backgroundColor: c.layer.raised, justifyContent: 'center' }}>
            <DSText variant="metaStrong" tone="primary">
              Pergunta
            </DSText>
          </View>
        ) : null}
      </View>
      {post.text ? (
        <DSText variant="text" style={{ lineHeight: 23 }}>
          {post.text}
        </DSText>
      ) : null}
      <DSText variant="metaStrong" numeric style={{ color: question && post.helpfulCommentId ? c.brand.primary : c.text.secondary }}>
        {foot}
      </DSText>
    </Press>
  );
}

/** Sobre o grupo: regras numeradas e moderação; no squad, as pessoas e o código de convite. */
function About({ group, code, onShare, onReport }: { group: Group; code?: string; onShare: () => void; onReport: () => void }) {
  const { c } = useDS();
  const rules = parseRules(group.rules);
  const squad = group.privacy === 'private';
  return (
    <View style={{ gap: 20 }}>
      {rules.length ? (
        <View style={{ gap: 10 }}>
          <DSText variant="cardTitle">Regras</DSText>
          {rules.map((rule, i) => (
            <View key={i} style={{ flexDirection: 'row', gap: 12 }}>
              <DSText variant="sectionLabel" tone="secondary" numeric style={{ width: 20 }}>
                {String(i + 1)}
              </DSText>
              <DSText variant="commentText" style={{ flex: 1, lineHeight: 21 }}>
                {rule}
              </DSText>
            </View>
          ))}
        </View>
      ) : null}
      {group.official ? (
        <View style={{ gap: 10 }}>
          <DSText variant="cardTitle">Moderação</DSText>
          <DSText variant="commentText" tone="secondary" style={{ lineHeight: 21 }}>
            Equipe INOVEO. Publicações denunciadas são revisadas em até um dia útil.
          </DSText>
        </View>
      ) : null}
      {squad ? (
        <View style={{ gap: 12 }}>
          <DSText variant="cardTitle">Pessoas</DSText>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: ds.spacing.md }}>
            {(group.members ?? []).map((m) => (
              <View key={m.id} style={{ alignItems: 'center', gap: ds.spacing.xs, width: 60 }}>
                <Avatar initials={initialsOf(m.name)} uri={m.avatarUrl} size={44} />
                <DSText variant="meta" numberOfLines={1}>
                  {m.name?.split(' ')[0]}
                </DSText>
              </View>
            ))}
          </View>
        </View>
      ) : null}
      {code ? (
        <View style={{ ...cardSurface(c), borderRadius: 20, padding: ds.layout.cardPadding, gap: ds.spacing.sm }}>
          <DSText variant="meta">Código de convite</DSText>
          <DSText variant="numberLarge" selectable style={{ letterSpacing: 4 }}>
            {code}
          </DSText>
          <DSText variant="meta">
            {(group.membersCount ?? 0) >= 5 ? 'O squad está completo (5 pessoas).' : 'Squads têm até 5 pessoas. Quem receber o código entra em Grupos › Entrar com código.'}
          </DSText>
          <SecondaryButton title="Compartilhar convite" icon="ios-share" onPress={onShare} style={{ marginTop: ds.spacing.xs }} />
        </View>
      ) : null}
      {!squad ? (
        <Press onPress={onReport} accessibilityRole="button" pressedScale={1} style={{ alignSelf: 'flex-start', height: 40, justifyContent: 'center' }}>
          <DSText variant="sectionLabel" style={{ color: c.feedback.error }}>
            Denunciar grupo
          </DSText>
        </Press>
      ) : null}
    </View>
  );
}

/**
 * Página do grupo (mock "ComGrupo"): voltar e mais opções; a linha de grupo oficial com a categoria, o nome, a
 * descrição e os números; Entrar no grupo (com o aceite das regras) ou Fazer uma pergunta e Membro (sair); as abas
 * Conversas e Sobre o grupo. O squad (CM-25), que o mock não mostra, usa o mesmo esqueleto, com as pessoas e o convite
 * em Sobre o grupo.
 */
export function GroupScreen() {
  const { c } = useDS();
  const toast = useToast();
  const confirm = useConfirm();
  const { id } = useLocalSearchParams<{ id: string }>();
  const group = useGroup(id);
  const g = group.data;
  const isMember = !!g?.viewer?.isMember;
  const squad = g?.privacy === 'private';
  const invite = useInviteCode(id, isMember && squad);
  const feed = useFeed('all', '', !!g && (isMember || !squad), id);
  const { leave, report } = useSquadActions();
  const [tab, setTab] = useState<Tab>('talk');
  const [joining, setJoining] = useState(false);
  const [asking, setAsking] = useState(false);
  const [menu, setMenu] = useState(false);
  const posts = feed.data?.pages.flatMap((page) => page.items ?? []) ?? [];
  const code = invite.data;
  const back = () => (router.canGoBack() ? router.back() : router.replace('/community'));

  const share = () => {
    if (!code) return;
    const link = Linking.createURL(`/invite/${code}`);
    Share.share({ message: `Entre no meu squad "${g?.name}" no INOVEO: use o código ${code} ou abra ${link}` });
  };

  const onLeave = async () => {
    setMenu(false);
    const ok = squad
      ? await confirm('Sair do squad?', 'Você deixa de ver as publicações do squad. Se for a última pessoa, o squad é apagado.', 'Sair', { danger: true })
      : await confirm('Sair do grupo?', 'Dá para entrar de novo quando quiser.', 'Sair', { danger: true });
    if (!id || !ok) return;
    leave.mutate(id, { onSuccess: () => (squad ? back() : undefined), onError: (error) => toast(error.message) });
  };

  const onReport = async () => {
    setMenu(false);
    if (!id || !(await confirm('Denunciar grupo?', 'O grupo some das suas sugestões e a moderação revisa.', 'Denunciar', { danger: true }))) return;
    report.mutate(id, { onSuccess: () => toast('Denúncia enviada'), onError: (error) => toast(error.message) });
  };

  const kicker = g?.official ? ['Grupo oficial INOVEO', categoryLabel(g.category)].filter(Boolean).join(' · ') : squad ? 'Squad privado' : 'Grupo público';
  const numbers = g
    ? squad
      ? `${count(g.membersCount)} ${g.membersCount === 1 ? 'pessoa' : 'pessoas'}`
      : `${count(g.membersCount)} ${g.membersCount === 1 ? 'membro' : 'membros'} · ${count(g.activeThisWeek)} ativos esta semana`
    : '';

  return (
    <DSScreen
      padding={ds.layout.screenMargin}
      gap={22}
      header={
        <View style={{ height: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <IconButton icon="chevron-left" accessibilityLabel="Voltar" onPress={back} />
          {g ? <IconButton icon="more-horiz" accessibilityLabel="Mais opções" onPress={() => setMenu(true)} /> : null}
        </View>
      }
      onEndReached={() => tab === 'talk' && feed.hasNextPage && !feed.isFetchingNextPage && feed.fetchNextPage()}
      overlay={
        <>
          <JoinGroupSheet groupId={joining ? (id ?? null) : null} onClose={() => setJoining(false)} />
          {g && asking ? <ComposerSheet visible onClose={() => setAsking(false)} initialKind={squad ? 'post' : 'question'} initialGroupId={g.id} /> : null}
          <BottomSheet visible={menu} onClose={() => setMenu(false)} title="Opções do grupo">
            <View style={{ gap: ds.spacing.xs }}>
              {!squad ? (
                <Press onPress={onReport} accessibilityRole="button" style={{ height: 52, justifyContent: 'center' }}>
                  <DSText variant="labelStrong">Denunciar grupo</DSText>
                </Press>
              ) : null}
              {isMember ? (
                <Press onPress={onLeave} accessibilityRole="button" style={{ height: 52, justifyContent: 'center' }}>
                  <DSText variant="labelStrong" style={{ color: c.feedback.error }}>
                    {squad ? 'Sair do squad' : 'Sair do grupo'}
                  </DSText>
                </Press>
              ) : null}
              <SecondaryButton title="Cancelar" onPress={() => setMenu(false)} style={{ marginTop: ds.spacing.xs }} />
            </View>
          </BottomSheet>
        </>
      }>
      {group.isPending ? <ActivityIndicator color={c.text.secondary} style={{ marginTop: 60 }} /> : null}
      {group.isError ? (
        <DSText variant="meta" tone="error">
          {group.error.message}
        </DSText>
      ) : null}
      {g ? (
        <>
          <View style={{ gap: 10 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              {g.official ? <OfficialMarkLarge /> : null}
              <DSText variant="label" tone="secondary">
                {kicker}
              </DSText>
            </View>
            <DSText variant="heroTitle" accessibilityRole="header">
              {g.name}
            </DSText>
            {g.description ? (
              <DSText variant="text" tone="secondary" style={{ lineHeight: 23 }}>
                {g.description}
              </DSText>
            ) : null}
            <DSText variant="textSmall" tone="secondary" numeric>
              {numbers}
            </DSText>
          </View>

          {!isMember ? (
            <Press
              onPress={() => setJoining(true)}
              accessibilityRole="button"
              style={{ height: 52, borderRadius: 26, backgroundColor: c.text.primary, alignItems: 'center', justifyContent: 'center' }}>
              <DSText variant="value" style={{ color: c.background.primary }}>
                Entrar no grupo
              </DSText>
            </Press>
          ) : (
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Press
                onPress={() => setAsking(true)}
                accessibilityRole="button"
                style={{ flex: 1, height: 52, borderRadius: 26, backgroundColor: ds.fixed.pulse.fill, alignItems: 'center', justifyContent: 'center' }}>
                <DSText variant="value" style={{ color: ds.fixed.pulse.onFill }}>
                  {squad ? 'Publicar no squad' : 'Fazer uma pergunta'}
                </DSText>
              </Press>
              <Press
                onPress={onLeave}
                accessibilityRole="button"
                accessibilityLabel={squad ? 'Membro. Toque para sair do squad' : 'Membro. Toque para sair do grupo'}
                style={{ height: 52, paddingHorizontal: 18, borderRadius: 26, backgroundColor: c.layer.raised, alignItems: 'center', justifyContent: 'center' }}>
                <DSText variant="sectionLabel">Membro</DSText>
              </Press>
            </View>
          )}

          <View accessibilityRole="tablist" style={{ flexDirection: 'row', gap: 18, borderBottomWidth: 1, borderBottomColor: c.border.subtle }}>
            {(
              [
                ['talk', 'Conversas'],
                ['about', 'Sobre o grupo'],
              ] as const
            ).map(([key, label]) => {
              const on = tab === key;
              return (
                <Press
                  key={key}
                  onPress={() => setTab(key)}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: on }}
                  pressedScale={1}
                  style={{ height: 40, justifyContent: 'center', borderBottomWidth: 2, borderBottomColor: on ? c.text.primary : 'transparent', marginBottom: -1 }}>
                  <DSText variant={on ? 'sectionLabel' : 'unit'} tone={on ? 'primary' : 'secondary'}>
                    {label}
                  </DSText>
                </Press>
              );
            })}
          </View>

          {tab === 'talk' ? (
            <View style={{ gap: 4 }}>
              {g.activeChallenge?.id ? (
                <View style={{ ...cardSurface(c), borderRadius: 20, paddingVertical: 16, paddingHorizontal: ds.layout.rowPaddingH, gap: 10, marginBottom: 8 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <DSText variant="meta">Desafio do grupo</DSText>
                    <Icon name="chevron-right" size={16} color={c.text.secondary} />
                  </View>
                  <DSText variant="cardTitle">{g.activeChallenge.title}</DSText>
                </View>
              ) : null}
              {posts.map((post) => (
                <GroupPost key={post.id} post={post} />
              ))}
              {feed.isPending && (isMember || !squad) ? <ActivityIndicator color={c.text.secondary} style={{ marginTop: 16 }} /> : null}
              {feed.isSuccess && !posts.length ? (
                <DSText variant="meta" style={{ paddingVertical: 16, lineHeight: 19 }}>
                  {squad ? 'Nenhuma publicação no squad ainda.' : 'Nenhuma conversa ainda. Comece com uma pergunta.'}
                </DSText>
              ) : null}
              {feed.isFetchingNextPage ? <ActivityIndicator color={c.text.secondary} style={{ marginTop: 16 }} /> : null}
            </View>
          ) : (
            <About group={g} code={code} onShare={share} onReport={onReport} />
          )}
        </>
      ) : null}
    </DSScreen>
  );
}
