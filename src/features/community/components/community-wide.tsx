import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { TextInput, View } from 'react-native';

import { Capsule, DSScreen, DSText, ds, Icon, Press, SecondaryButton, SegmentedControl, useDS, WideHeader } from '@/ui/inoveo';

import { useGroups, type Challenge } from '../api';
import { count, endsIn } from '../model/format';
import { useChallenge } from './challenge-card';
import type { CommunityFilter } from './filter-chips';

const { fixed, blade } = ds;
const FILTERS = (['Todos', 'Desafios', 'Conquistas', 'Grupos'] as const).map((value) => ({ value, label: value }));
/** Até aqui, uma Lâmina por treino do desafio; acima disso elas ficam finas demais. */
const MAX_BLADES = 31;

/**
 * Comunidade em tela larga (web; mock "Comunidade" da página Versão web do canvas): o feed (ou os desafios e grupos do
 * filtro) numa coluna e, ao lado, o desafio atual na Cápsula e os seus grupos. Publicar fica no menu do topo.
 */
export function CommunityWide({
  filter,
  onFilter,
  query,
  onQuery,
  unread,
  onNotifications,
  activate,
  challenge,
  onSquad,
  onEndReached,
  overlay,
  children,
}: {
  filter: CommunityFilter;
  onFilter: (filter: CommunityFilter) => void;
  query: string;
  onQuery: (text: string) => void;
  unread: number;
  onNotifications: () => void;
  /** Atalho para ativar a Comunidade, só para quem deixou para depois. */
  activate?: ReactNode;
  challenge?: Challenge;
  onSquad: (mode: 'create' | 'join') => void;
  onEndReached: () => void;
  overlay: ReactNode;
  children: ReactNode;
}) {
  const { c } = useDS();
  return (
    <DSScreen padding={ds.wide.margin} gap={32} bottomInset={72} maxWidth={ds.wide.content} onEndReached={onEndReached} overlay={overlay}>
      <WideHeader
        title="Comunidade"
        center={<SegmentedControl<CommunityFilter> accessibilityLabel="Filtro da comunidade" options={FILTERS} value={filter} onChange={onFilter} />}
        right={
          <SecondaryButton
            title={unread ? `${unread} ${unread === 1 ? 'nova' : 'novas'}` : 'Notificações'}
            icon="notifications-none"
            accessibilityLabel={unread ? `Notificações, ${unread} novas` : 'Notificações'}
            onPress={onNotifications}
          />
        }
      />
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 48 }}>
        <View style={{ flex: 1, minWidth: 0 }}>
          <View style={{ height: 48, borderRadius: 24, backgroundColor: c.layer.raised, flexDirection: 'row', alignItems: 'center', gap: ds.spacing.md, paddingLeft: 18, paddingRight: 10 }}>
            <Icon name="search" size={21} color={c.text.secondary} />
            <TextInput
              value={query}
              onChangeText={onQuery}
              placeholder="Buscar na comunidade..."
              placeholderTextColor={c.text.secondary}
              accessibilityLabel="Buscar na comunidade"
              returnKeyType="search"
              style={{ ...ds.type.text, lineHeight: undefined, flex: 1, minWidth: 0, height: '100%', padding: 0, color: c.text.primary }}
            />
            {query ? (
              <Press onPress={() => onQuery('')} accessibilityRole="button" accessibilityLabel="Limpar busca" style={{ width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="close" size={18} color={c.text.primary} />
              </Press>
            ) : null}
          </View>
          {children}
        </View>
        <View role="complementary" style={{ width: 360, gap: 36 }}>
          {activate}
          {challenge ? <ChallengeCapsule challenge={challenge} /> : null}
          <MyGroups onSquad={onSquad} />
        </View>
      </View>
    </DSScreen>
  );
}

/** Desafio atual na Cápsula: quanto você já fez em numeral grande e uma Lâmina por treino do alvo. */
function ChallengeCapsule({ challenge }: { challenge: Challenge }) {
  const { joined, done, target, creator, isCreator, onPress, onMore, pending } = useChallenge(challenge);
  const filled = joined ? Math.min(done, target) : 0;
  const owner = creator ? (isCreator ? 'Seu desafio' : `Desafio de ${creator.name?.split(' ')[0]}`) : 'Desafio da semana';
  return (
    <Capsule style={{ borderRadius: 36, paddingVertical: 28, paddingHorizontal: 30, gap: 20 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: ds.spacing.md }}>
        <DSText variant="label" numberOfLines={1} style={{ flex: 1, color: fixed.capsule.sub }}>
          {[owner, endsIn(challenge.endsAt)].filter(Boolean).join(' · ')}
        </DSText>
        {creator ? (
          <Press onPress={onMore} accessibilityRole="button" accessibilityLabel={isCreator ? 'Apagar desafio' : 'Denunciar desafio'} hitSlop={12}>
            <Icon name="more-horiz" size={20} color={fixed.capsule.sub} />
          </Press>
        ) : null}
      </View>
      <View accessible accessibilityRole="progressbar" accessibilityLabel={`Seu progresso: ${filled} de ${target}`} style={{ gap: 20 }}>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 4 }}>
          <DSText variant="metricWide" numeric style={{ color: fixed.capsule.text }}>
            {filled}
          </DSText>
          <DSText variant="greeting" numeric style={{ color: fixed.capsule.sub }}>
            {`/${target}`}
          </DSText>
        </View>
        {target > 0 && target <= MAX_BLADES ? (
          <View style={{ flexDirection: 'row', gap: 4, paddingHorizontal: 5 }}>
            {Array.from({ length: target }, (_, i) => (
              <View key={i} style={{ flex: 1, height: 22, borderRadius: 2, transform: [{ skewX: blade.skew }], backgroundColor: i < filled ? fixed.pulse.fill : fixed.capsule.track }} />
            ))}
          </View>
        ) : null}
      </View>
      <View style={{ gap: 4 }}>
        <DSText variant="sectionTitle" style={{ color: fixed.capsule.text }}>
          {challenge.title}
        </DSText>
        {challenge.description ? (
          <DSText variant="label" style={{ color: fixed.capsule.sub }}>
            {challenge.description}
          </DSText>
        ) : null}
        <DSText variant="label" numeric style={{ color: fixed.capsule.sub }}>
          {`${count(challenge.participantsCount)} participando`}
        </DSText>
      </View>
      <Press
        onPress={onPress}
        disabled={pending}
        accessibilityRole="button"
        accessibilityLabel={joined ? 'Sair do desafio' : 'Participar do desafio'}
        style={{ height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: joined ? fixed.capsule.track : fixed.pulse.fill }}>
        <DSText variant="labelStrong" style={{ color: joined ? fixed.capsule.text : fixed.pulse.onFill }}>
          {joined ? 'Sair do desafio' : 'Participar'}
        </DSText>
      </Press>
    </Capsule>
  );
}

function MyGroups({ onSquad }: { onSquad: (mode: 'create' | 'join') => void }) {
  const { c } = useDS();
  const groups = useGroups('mine');
  const list = groups.data ?? [];
  return (
    <View>
      <DSText variant="sectionTitle" accessibilityRole="header" style={{ paddingBottom: ds.spacing.xs }}>
        Seus grupos
      </DSText>
      {groups.isSuccess && !list.length ? (
        <DSText variant="label" tone="secondary" style={{ paddingVertical: ds.spacing.sm }}>
          Crie um squad para treinar com amigos ou entre com o código que alguém te passou.
        </DSText>
      ) : null}
      {groups.error ? (
        <DSText variant="meta" tone="error">
          {groups.error.message}
        </DSText>
      ) : null}
      {list.map((group) => (
        <Press
          key={group.id}
          onPress={() => router.push(`/community/group/${group.id}`)}
          pressedScale={1}
          accessibilityRole="button"
          accessibilityLabel={`Abrir ${group.name}`}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: ds.spacing.md, borderBottomWidth: 1, borderBottomColor: c.border.subtle }}>
          <View style={{ width: 7, height: 28, marginLeft: 6, borderRadius: 2, transform: [{ skewX: blade.skew }], backgroundColor: c.border.strong }} />
          <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
            <DSText variant="value" numberOfLines={1}>
              {group.name}
            </DSText>
            <DSText variant="meta">
              {`${count(group.membersCount)} ${group.membersCount === 1 ? 'membro' : 'membros'} · ${group.privacy === 'private' ? 'privado' : 'público'}`}
            </DSText>
          </View>
          <Icon name="chevron-right" size={20} color={c.text.secondary} />
        </Press>
      ))}
      <View style={{ flexDirection: 'row', gap: 10, paddingTop: ds.spacing.lg }}>
        <SecondaryButton title="Criar squad" onPress={() => onSquad('create')} style={{ flex: 1 }} />
        <SecondaryButton title="Usar código" onPress={() => onSquad('join')} style={{ flex: 1 }} />
      </View>
    </View>
  );
}
