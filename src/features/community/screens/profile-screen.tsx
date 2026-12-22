import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { useToast } from '@/ui';
import {
  Avatar,
  BottomSheet,
  Card,
  DSScreen,
  DSStackHeader,
  DSText,
  EmptyState,
  IconButton,
  Icon,
  PrimaryButton,
  Press,
  SecondaryButton,
  Section,
  ds,
  useConfirm,
  useDS,
} from '@/ui/inoveo';

import { useCommunityFeatures, useProfile, useProfileActions, useProfilePosts, type Post, type PublicProfile } from '../api';
import { PostCard } from '../components/post-card';
import { PostMenuSheet } from '../components/post-menu-sheet';
import { initialsOf } from '../model/format';
import { closedNotice, commonRows, firstName, followButton, interestChips, relationshipOf } from '../model/profile';

/**
 * Perfil de outra pessoa (F-05, UC-CM-26..28; protótipo `ComPerfil.dc.html`): foto, nome, frase e interesses à mostra,
 * o botão de seguir, o que vocês têm em comum e as publicações que quem pede pode ver. O menu denuncia ou bloqueia;
 * depois de bloquear, a tela guarda o que já mostrava, com "Desfazer".
 */
export function ProfileScreen() {
  const { c } = useDS();
  const toast = useToast();
  const ask = useConfirm();
  const { id } = useLocalSearchParams<{ id: string }>();
  const query = useProfile(id);
  const actions = useProfileActions(id);
  const [blocked, setBlocked] = useState<PublicProfile | null>(null);
  const profile = blocked ?? query.data;
  const relationship = relationshipOf(profile);
  // Seguir e as publicações do perfil ficam atrás da flag `follow` (desligada → 404 no servidor).
  const follow = !!useCommunityFeatures().data?.follow;
  const posts = useProfilePosts(id, follow && !!query.data && !blocked);
  const [sheet, setSheet] = useState(false);
  const [menuFor, setMenuFor] = useState<Post | null>(null);
  const back = () => (router.canGoBack() ? router.back() : router.replace('/community'));

  const name = profile?.name ?? '';
  const first = firstName(name);
  const button = follow || blocked ? followButton(relationship, profile?.visibility, !!blocked) : null;
  const busy = actions.follow.isPending || actions.unfollow.isPending;
  const onError = (error: Error) => toast(error.message);

  const onFollow = async () => {
    if (!button?.action) return;
    if (button.action === 'follow') return actions.follow.mutate(undefined, { onError });
    if (button.action === 'cancel') return actions.unfollow.mutate(undefined, { onError });
    if (await ask(`Deixar de seguir ${first}?`, 'As publicações para seguidores deixam de aparecer para você.', 'Deixar de seguir')) {
      actions.unfollow.mutate(undefined, { onError });
    }
  };

  const block = async () => {
    setSheet(false);
    if (!profile || !(await ask(`Bloquear ${first}?`, 'Seu perfil e suas publicações deixam de aparecer para essa pessoa.', 'Bloquear', { danger: true }))) return;
    actions.block.mutate(undefined, { onSuccess: () => setBlocked(profile), onError });
  };
  const unblock = () => actions.unblock.mutate(undefined, { onSuccess: () => setBlocked(null), onError });
  // O perfil denunciado some para quem denunciou (RN-CM-16): a tela fecha depois de enviar.
  const report = () => {
    setSheet(false);
    actions.report.mutate(undefined, {
      onSuccess: () => {
        toast('Denúncia enviada. Obrigado por avisar.');
        back();
      },
      onError,
    });
  };

  const items = posts.data?.pages.flatMap((p) => p.items ?? []) ?? [];
  const common = commonRows(profile);
  const notice = follow ? closedNotice(profile) : null;
  const self = relationship === 'self';

  return (
    <DSScreen
      padding={ds.layout.screenMargin}
      gap={ds.layout.sectionGap}
      onEndReached={() => posts.hasNextPage && !posts.isFetchingNextPage && posts.fetchNextPage()}
      header={
        <DSStackHeader
          onBack={back}
          right={profile && !self ? <IconButton icon="more-horiz" onPress={() => setSheet(true)} accessibilityLabel="Mais opções" /> : undefined}
        />
      }
      overlay={
        <>
          <BottomSheet visible={sheet} onClose={() => setSheet(false)} title="Opções do perfil">
            <View style={{ gap: ds.spacing.xs }}>
              <Press onPress={report} accessibilityRole="button" style={{ height: 52, justifyContent: 'center' }}>
                <DSText variant="labelStrong">Denunciar perfil</DSText>
              </Press>
              {blocked ? null : (
                <Press onPress={block} accessibilityRole="button" style={{ height: 52, justifyContent: 'center' }}>
                  <DSText variant="labelStrong" style={{ color: c.feedback.error }}>
                    Bloquear {first}
                  </DSText>
                </Press>
              )}
              <SecondaryButton title="Cancelar" onPress={() => setSheet(false)} style={{ marginTop: ds.spacing.xs }} />
            </View>
          </BottomSheet>
          <PostMenuSheet post={menuFor} onClose={() => setMenuFor(null)} />
        </>
      }>
      {query.isPending && !blocked ? <ActivityIndicator color={c.text.secondary} style={{ marginTop: 80 }} /> : null}
      {query.isError && !blocked ? (
        <EmptyState icon="person-off" title="Perfil indisponível" message="Esta pessoa não está na comunidade ou o perfil não está visível para você." />
      ) : null}

      {profile ? (
        <>
          {blocked ? (
            <View style={{ borderRadius: ds.radius.card, backgroundColor: c.layer.raised, paddingVertical: 14, paddingHorizontal: ds.spacing.lg, flexDirection: 'row', alignItems: 'center', gap: ds.spacing.md }}>
              <DSText variant="label" style={{ flex: 1 }}>
                Você bloqueou {first}. Seu perfil e suas publicações não aparecem mais para essa pessoa.
              </DSText>
              <Press onPress={unblock} accessibilityRole="button" style={{ height: 36, paddingHorizontal: 14, borderRadius: ds.radius.pill, backgroundColor: c.layer.card, justifyContent: 'center' }}>
                <DSText variant="labelStrong">Desfazer</DSText>
              </Press>
            </View>
          ) : null}

          <View style={{ gap: 14 }}>
            <Avatar initials={initialsOf(name)} uri={profile.avatarUrl} size={84} />
            <View style={{ gap: 6 }}>
              <DSText variant="pageTitle" accessibilityRole="header">
                {name}
              </DSText>
              {profile.bio ? (
                <DSText variant="text" tone="secondary">
                  {profile.bio}
                </DSText>
              ) : null}
            </View>
            {interestChips(profile).length ? (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                {interestChips(profile).map((label) => (
                  <View key={label} style={{ height: 30, paddingHorizontal: ds.spacing.md, borderRadius: ds.radius.pill, backgroundColor: c.layer.raised, justifyContent: 'center' }}>
                    <DSText variant="captionStrong">{label}</DSText>
                  </View>
                ))}
              </View>
            ) : null}
            {button ? (
              button.primary ? (
                <PrimaryButton title={button.label} onPress={onFollow} loading={busy} disabled={busy} style={{ alignSelf: 'stretch' }} />
              ) : (
                <SecondaryButton title={button.label} onPress={button.action ? onFollow : undefined} loading={busy} disabled={busy || !button.action} />
              )
            ) : null}
            {relationship === 'pending' && !blocked ? (
              <DSText variant="meta" style={{ textAlign: 'center' }}>
                {first} vê o pedido e decide. Se recusar, ninguém é avisado.
              </DSText>
            ) : null}
          </View>

          {common.length && !blocked ? (
            <Section title="Vocês têm em comum">
              <Card style={{ paddingVertical: 0, paddingHorizontal: 0 }}>
                {common.map((row, index) => {
                  const body = (
                    <>
                      <View style={{ width: 6, height: 22, borderRadius: 2, marginLeft: 3, backgroundColor: row.highlight ? ds.fixed.pulse.fill : c.text.primary, transform: [{ skewX: '-26deg' }] }} />
                      <View style={{ flex: 1, gap: 2 }}>
                        <DSText variant="labelStrong">{row.title}</DSText>
                        <DSText variant="meta">{row.sub}</DSText>
                      </View>
                      {row.groupId ? <Icon name="chevron-right" size={18} color={c.text.secondary} /> : null}
                    </>
                  );
                  const style = { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 14, paddingVertical: 14, paddingHorizontal: 18, borderTopWidth: index ? 1 : 0, borderColor: c.border.subtle };
                  return row.groupId ? (
                    <Press key={row.key} onPress={() => router.push(`/community/group/${row.groupId}`)} accessibilityRole="button" style={style}>
                      {body}
                    </Press>
                  ) : (
                    <View key={row.key} style={style}>
                      {body}
                    </View>
                  );
                })}
              </Card>
            </Section>
          ) : null}

          {blocked || !follow ? null : (
            <Section title={relationship === 'following' || self ? 'Publicações' : 'Publicações públicas'}>
              {posts.isPending ? <ActivityIndicator color={c.text.secondary} /> : null}
              {items.map((post) => (
                <PostCard key={post.id} post={post} onComment={() => post.id && router.push(`/community/post/${post.id}`)} onMore={() => setMenuFor(post)} />
              ))}
              {posts.isSuccess && !items.length ? (
                <DSText variant="meta">{self ? 'Você ainda não publicou nada.' : `${first} ainda não tem publicações que você possa ver.`}</DSText>
              ) : null}
              {notice ? (
                <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: ds.spacing.md, paddingVertical: ds.spacing.xs }}>
                  <Icon name="lock-outline" size={18} color={c.text.secondary} />
                  <DSText variant="meta" style={{ flex: 1 }}>
                    {notice}
                  </DSText>
                </View>
              ) : null}
            </Section>
          )}
        </>
      ) : null}
    </DSScreen>
  );
}
