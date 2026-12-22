import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, ScrollView, View } from 'react-native';

import { cardSurface, DSText, Icon, Press, ds, useDS } from '@/ui/inoveo';

import { useCommunityFeatures, useGroups, type Group } from '../api';
import { count } from '../model/format';
import { GROUP_CATEGORIES, groupInitials, groupMeta } from '../model/groups';
import { JoinGroupSheet } from './join-group-sheet';

/** Marca de grupo oficial (mock "ComGrupos"): três lâminas pequenas, verde, tinta, verde. */
export function OfficialMark() {
  const { c } = useDS();
  const blade = (color: string, skew: string) => <View style={{ width: 3, height: 10, borderRadius: 1, backgroundColor: color, transform: [{ skewX: skew }] }} />;
  return (
    <View accessible accessibilityLabel="Oficial" style={{ flexDirection: 'row', gap: 1, paddingLeft: 2 }}>
      {blade(c.brand.primary, '-26deg')}
      {blade(c.text.primary, '26deg')}
      {blade(c.brand.primary, '-26deg')}
    </View>
  );
}

/** Ícone do grupo: squad em fundo escuro com sigla verde; grupo oficial em fundo elevado. */
export function GroupIcon({ group, size = 44 }: { group: Group; size?: number }) {
  const { c } = useDS();
  const squad = group.privacy === 'private';
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.32,
        backgroundColor: squad ? ds.fixed.pulse.onFill : c.layer.raised,
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      <DSText variant="sectionLabel" style={{ color: squad ? ds.fixed.pulse.fill : c.text.primary }}>
        {groupInitials(group.name)}
      </DSText>
    </View>
  );
}

function Pill({ label, icon, onPress }: { label: string; icon?: 'add'; onPress: () => void }) {
  const { c } = useDS();
  return (
    <Press
      onPress={onPress}
      accessibilityRole="button"
      pressedScale={0.96}
      style={{ height: 40, paddingHorizontal: 16, borderRadius: 20, backgroundColor: c.layer.raised, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      {icon ? <Icon name={icon} size={16} color={c.text.primary} /> : null}
      <DSText variant="labelStrong">{label}</DSText>
    </Press>
  );
}

/**
 * Área Grupos da Comunidade (mock "ComGrupos"): "Seus grupos" numa lista (squads e grupos oficiais em que você está),
 * Criar squad e Entrar com código; com a flag `publicGroups`, "Grupos por interesse": categorias e os grupos oficiais
 * em que você ainda não está, com Entrar (pede o aceite das regras).
 */
export function GroupsArea({ onCreateSquad, onJoinCode }: { onCreateSquad: () => void; onJoinCode: () => void }) {
  const { c } = useDS();
  const publicGroups = !!useCommunityFeatures().data?.publicGroups;
  const [category, setCategory] = useState<string | null>(null);
  const [joining, setJoining] = useState<string | null>(null);
  const mine = useGroups('mine');
  const discover = useGroups('discover', publicGroups, category ?? undefined);
  const myGroups = mine.data ?? [];
  const open = (group: Group) => router.push(`/community/group/${group.id}`);

  return (
    <View style={{ gap: 20 }}>
      <JoinGroupSheet groupId={joining} onClose={() => setJoining(null)} />

      <View accessibilityLabel="Seus grupos" style={{ gap: 12 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <DSText variant="sectionTitle" accessibilityRole="header">
            Seus grupos
          </DSText>
          {myGroups.length ? (
            <DSText variant="meta" numeric>{`${myGroups.length} ${myGroups.length === 1 ? 'grupo' : 'grupos'}`}</DSText>
          ) : null}
        </View>
        {mine.isPending ? <ActivityIndicator color={c.text.secondary} /> : null}
        {mine.isSuccess && !myGroups.length ? (
          <DSText variant="meta" style={{ lineHeight: 19 }}>
            Crie um squad para treinar com amigos ou entre com o código que alguém te passou.
          </DSText>
        ) : null}
        {myGroups.length ? (
          <View style={{ ...cardSurface(c), borderRadius: 20, overflow: 'hidden' }}>
            {myGroups.map((group, i) => (
              <Press
                key={group.id}
                onPress={() => open(group)}
                accessibilityRole="button"
                accessibilityLabel={`${group.name}, ${groupMeta(group)}`}
                pressedScale={1}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 14,
                  paddingVertical: 16,
                  paddingHorizontal: ds.layout.rowPaddingH,
                  borderTopWidth: i ? 1 : 0,
                  borderTopColor: c.border.subtle,
                }}>
                <GroupIcon group={group} />
                <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                  <DSText variant="value" numberOfLines={1}>
                    {group.name}
                  </DSText>
                  <DSText variant="meta" numeric numberOfLines={1}>
                    {groupMeta(group)}
                  </DSText>
                </View>
                <Icon name="chevron-right" size={18} color={c.text.secondary} />
              </Press>
            ))}
          </View>
        ) : null}
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Pill label="Criar squad" icon="add" onPress={onCreateSquad} />
          <Pill label="Entrar com código" onPress={onJoinCode} />
        </View>
      </View>

      {publicGroups ? (
        <View accessibilityLabel="Grupos por interesse" style={{ gap: 14, marginTop: 8 }}>
          <View style={{ gap: 4 }}>
            <DSText variant="sectionTitle" accessibilityRole="header">
              Grupos por interesse
            </DSText>
            <DSText variant="textSmall" tone="secondary">
              Grupos oficiais da INOVEO, moderados pela equipe.
            </DSText>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ marginHorizontal: -ds.layout.screenMargin }}
            contentContainerStyle={{ paddingHorizontal: ds.layout.screenMargin, gap: 8 }}>
            {GROUP_CATEGORIES.map((cat) => {
              const on = cat.value === category;
              return (
                <Press
                  key={cat.label}
                  onPress={() => setCategory(cat.value)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: on }}
                  pressedScale={0.96}
                  style={{ height: 36, paddingHorizontal: 14, borderRadius: 18, backgroundColor: on ? c.text.primary : c.layer.raised, justifyContent: 'center' }}>
                  <DSText variant="labelStrong" style={{ color: on ? c.background.primary : c.text.primary }}>
                    {cat.label}
                  </DSText>
                </Press>
              );
            })}
          </ScrollView>
          <View>
            {discover.isPending ? <ActivityIndicator color={c.text.secondary} /> : null}
            {(discover.data ?? []).map((group) => (
              <View
                key={group.id}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: c.border.subtle }}>
                <Press onPress={() => open(group)} accessibilityRole="button" accessibilityLabel={group.name} pressedScale={1} style={{ flex: 1, minWidth: 0, gap: 4 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <DSText variant="value" numberOfLines={1} style={{ flexShrink: 1 }}>
                      {group.name}
                    </DSText>
                    {group.official ? <OfficialMark /> : null}
                  </View>
                  {group.description ? (
                    <DSText variant="textSmall" tone="secondary">
                      {group.description}
                    </DSText>
                  ) : null}
                  <DSText variant="meta" numeric>
                    {`${count(group.membersCount)} ${group.membersCount === 1 ? 'membro' : 'membros'} · ${count(group.activeThisWeek)} ativos esta semana`}
                  </DSText>
                </Press>
                <Press
                  onPress={() => setJoining(group.id!)}
                  accessibilityRole="button"
                  accessibilityLabel={`Entrar em ${group.name}`}
                  pressedScale={0.96}
                  style={{ height: 38, paddingHorizontal: 16, borderRadius: 19, backgroundColor: c.text.primary, justifyContent: 'center' }}>
                  <DSText variant="labelStrong" style={{ color: c.background.primary }}>
                    Entrar
                  </DSText>
                </Press>
              </View>
            ))}
          </View>
        </View>
      ) : null}
    </View>
  );
}
