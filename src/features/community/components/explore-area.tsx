import { useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, TextInput, View } from 'react-native';

import { useToast } from '@/ui';
import { Avatar, cardSurface, DSText, Icon, Press, ds, useDS } from '@/ui/inoveo';

import { useCommunityMe, useExplore, useExplorePeople, useGroups, useProfileActions, type Challenge, type Group, type PersonCard } from '../api';
import { challengeState, shortDate } from '../model/challenges';
import { count, initialsOf } from '../model/format';
import { commonLine, exploreFilters, filterQuery, toggleFilter, type ExploreFilter } from '../model/explore';
import { followButton, relationshipOf } from '../model/profile';

function PersonRow({ person }: { person: PersonCard }) {
  const { c } = useDS();
  const toast = useToast();
  const client = useQueryClient();
  const { follow, unfollow } = useProfileActions(person.id);
  const button = followButton(relationshipOf(person), person.visibility, false);
  const busy = follow.isPending || unfollow.isPending;
  const settle = { onSettled: () => client.invalidateQueries({ queryKey: ['community', 'explore'] }), onError: (error: Error) => toast(error.message) };
  const openProfile = () => person.id && router.push(`/community/profile/${person.id}`);
  const line = commonLine(person.common?.items) ?? person.bio ?? null;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: c.border.subtle }}>
      <Press onPress={openProfile} accessibilityRole="button" accessibilityLabel={person.name} pressedScale={0.96}>
        <Avatar initials={initialsOf(person.name)} uri={person.avatarUrl} size={44} />
      </Press>
      <Press onPress={openProfile} accessibilityRole="button" pressedScale={1} style={{ flex: 1, minWidth: 0, gap: 2 }}>
        <DSText variant="value" numberOfLines={1}>
          {person.name}
        </DSText>
        {line ? (
          <DSText variant="meta" numberOfLines={2}>
            {line}
          </DSText>
        ) : null}
      </Press>
      {button ? (
        <Press
          onPress={() => (button.action === 'follow' ? follow.mutate(undefined, settle) : button.action ? unfollow.mutate(undefined, settle) : undefined)}
          accessibilityRole="button"
          accessibilityState={{ busy }}
          pressedScale={0.96}
          style={{ height: 38, paddingHorizontal: 14, borderRadius: 19, backgroundColor: button.primary ? c.text.primary : c.layer.raised, justifyContent: 'center' }}>
          <DSText variant="labelStrong" style={{ color: button.primary ? c.background.primary : c.text.primary }}>
            {button.label === 'Pedido enviado · Cancelar' ? 'Pedido enviado' : button.label}
          </DSText>
        </Press>
      ) : null}
    </View>
  );
}

function GroupTile({ group }: { group: Group }) {
  const { c } = useDS();
  return (
    <Press
      onPress={() => group.id && router.push(`/community/group/${group.id}`)}
      accessibilityRole="button"
      pressedScale={0.98}
      style={{ flexBasis: '47%', flexGrow: 1, ...cardSurface(c), borderRadius: 20, padding: 16, gap: 8 }}>
      <View style={{ width: 8, height: 24, marginLeft: 4, borderRadius: 2, backgroundColor: c.text.primary, transform: [{ skewX: '-26deg' }] }} />
      <DSText variant="value" style={{ lineHeight: 20 }}>
        {group.name}
      </DSText>
      <DSText variant="meta" numeric>{`${count(group.membersCount)} ${group.membersCount === 1 ? 'membro' : 'membros'}`}</DSText>
    </Press>
  );
}

function ChallengeRow({ challenge }: { challenge: Challenge }) {
  const { c } = useDS();
  const people = challenge.participantsCount ?? 0;
  const when = challengeState(challenge) === 'scheduled' ? `Começa em ${shortDate(challenge.startsAt)}` : `Termina em ${shortDate(challenge.endsAt)}`;
  return (
    <Press
      onPress={() => challenge.id && router.push(`/community/challenge/${challenge.id}`)}
      accessibilityRole="button"
      pressedScale={1}
      style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: c.border.subtle }}>
      <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
        <DSText variant="value">{challenge.title}</DSText>
        <DSText variant="meta" numeric>{`${when} · ${count(people)} ${people === 1 ? 'pessoa' : 'pessoas'}`}</DSText>
      </View>
      <Icon name="chevron-right" size={18} color={c.text.secondary} />
    </Press>
  );
}

/**
 * Área Explorar da Comunidade (mock "ComExplorar", flag `explore`): a busca; "Pessoas como você" com os seus
 * interesses à mostra como filtros (o objetivo já ligado) e Seguir; "Grupos para você" em grade; e "Desafios
 * começando". Com a busca, pessoas e grupos seguem o texto.
 */
export function ExploreArea() {
  const { c } = useDS();
  const me = useCommunityMe().data;
  const filters = exploreFilters(me?.interests);
  const [picked, setPicked] = useState<ExploreFilter[] | null>(null);
  const [q, setQ] = useState('');
  // Mock: o objetivo começa ligado.
  const on = picked ?? filters.filter((f) => f.kind === 'OBJECTIVE');
  const searching = q.trim().length >= 2;
  const home = useExplore();
  const people = useExplorePeople(filterQuery(on), q);
  const found = useGroups('discover', searching, undefined, q);
  const groups = searching ? (found.data ?? []) : (home.data?.groups ?? []);
  const challenges = searching ? [] : (home.data?.challenges ?? []);

  return (
    <View style={{ gap: 20 }}>
      <View style={{ justifyContent: 'center' }}>
        <View style={{ position: 'absolute', left: 16, zIndex: 1 }} pointerEvents="none">
          <Icon name="search" size={18} color={c.text.secondary} />
        </View>
        <TextInput
          value={q}
          onChangeText={setQ}
          placeholder="Buscar pessoas, grupos e desafios"
          placeholderTextColor={c.text.secondary}
          accessibilityLabel="Buscar pessoas, grupos e desafios"
          returnKeyType="search"
          style={{ ...ds.type.text, ...cardSurface(c), height: 48, borderRadius: 24, paddingLeft: 44, paddingRight: 16, color: c.text.primary }}
        />
      </View>

      <View accessibilityLabel="Pessoas com o seu objetivo" style={{ gap: 12 }}>
        <View style={{ gap: 4 }}>
          <DSText variant="sectionTitle" accessibilityRole="header">
            Pessoas como você
          </DSText>
          <DSText variant="textSmall" tone="secondary">
            Filtradas pelo que você escolheu mostrar.
          </DSText>
        </View>
        {filters.length ? (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {filters.map((f) => {
              const active = on.some((x) => x.kind === f.kind && x.value === f.value);
              return (
                <Press
                  key={`${f.kind}:${f.value}`}
                  onPress={() => setPicked(toggleFilter(on, f))}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  pressedScale={0.96}
                  style={{
                    height: 36,
                    paddingHorizontal: 14,
                    borderRadius: 18,
                    backgroundColor: active ? c.text.primary : c.layer.raised,
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 6,
                  }}>
                  <DSText variant="labelStrong" style={{ color: active ? c.background.primary : c.text.primary }}>
                    {f.label}
                  </DSText>
                  {active ? <Icon name="close" size={13} color={c.background.primary} /> : null}
                </Press>
              );
            })}
          </View>
        ) : null}
        <View>
          {(people.data ?? []).map((p) => (
            <PersonRow key={p.id} person={p} />
          ))}
        </View>
        {people.isPending ? <ActivityIndicator color={c.text.secondary} /> : null}
        {people.isSuccess && !people.data.length ? (
          <View style={{ paddingVertical: 24, alignItems: 'flex-start', gap: 10 }}>
            <DSText variant="value">Ninguém com esses filtros ainda.</DSText>
            {on.length ? (
              <Press
                onPress={() => setPicked([])}
                accessibilityRole="button"
                pressedScale={0.96}
                style={{ height: 40, paddingHorizontal: 16, borderRadius: 20, backgroundColor: c.layer.raised, justifyContent: 'center' }}>
                <DSText variant="labelStrong">Limpar filtros</DSText>
              </Press>
            ) : null}
          </View>
        ) : null}
      </View>

      {groups.length ? (
        <View accessibilityLabel="Grupos para você" style={{ gap: 10, marginTop: 8 }}>
          <DSText variant="sectionTitle" accessibilityRole="header">
            Grupos para você
          </DSText>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            {groups.map((g) => (
              <GroupTile key={g.id} group={g} />
            ))}
          </View>
        </View>
      ) : null}

      {challenges.length ? (
        <View accessibilityLabel="Desafios começando" style={{ marginTop: 8 }}>
          <DSText variant="sectionTitle" accessibilityRole="header" style={{ paddingBottom: 4 }}>
            Desafios começando
          </DSText>
          {challenges.map((ch) => (
            <ChallengeRow key={ch.id} challenge={ch} />
          ))}
        </View>
      ) : null}
    </View>
  );
}
