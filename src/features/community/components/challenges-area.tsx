import { router } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';

import { useToast } from '@/ui';
import { cardSurface, DSText, Icon, Press, ds, useDS } from '@/ui/inoveo';

import { useChallengeList, useChallengeParticipation, useChallenges, useCommunityFeatures, type Challenge } from '../api';
import { count } from '../model/format';
import { challengeState, daysUntil, metricUnit, openChallengeMeta, shortDate } from '../model/challenges';

const open = (ch: Challenge) => ch.id && router.push(`/community/challenge/${ch.id}`);

/** Lâmina de progresso inclinada (trilho e preenchimento). */
export function ProgressBlade({ ratio, height, track, fill }: { ratio: number; height: number; track: string; fill: string }) {
  const r = Math.min(1, Math.max(0, ratio));
  return (
    <View style={{ height, marginLeft: Math.round(height / 2), borderRadius: 3, overflow: 'hidden', backgroundColor: track, transform: [{ skewX: '-26deg' }] }}>
      <View style={{ width: `${r * 100}%`, height: '100%', backgroundColor: fill }} />
    </View>
  );
}

/** Desafio ativo seu, na Cápsula (mock "ComDesafios"): grupo, prazo, título, o seu número e o do grupo. */
function ActiveCapsule({ challenge }: { challenge: Challenge }) {
  const k = ds.fixed.capsule;
  const target = challenge.viewer?.target ?? challenge.rule?.target ?? 0;
  const done = challenge.viewer?.progress ?? 0;
  const left = daysUntil(challenge.endsAt);
  const col = challenge.collective;
  const people = challenge.participantsCount ?? 0;
  return (
    <Press
      onPress={() => open(challenge)}
      accessibilityRole="button"
      accessibilityLabel={`${challenge.title}: ${done} de ${target}`}
      style={{ borderRadius: 28, backgroundColor: k.fill, padding: 20, gap: 14 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
        <DSText variant="meta" numberOfLines={1} style={{ color: k.sub, flexShrink: 1 }}>
          {`${challenge.group?.name ?? 'Desafio aberto'} · ativo`}
        </DSText>
        <DSText variant="meta" style={{ color: k.sub }}>
          {'faltam '}
          <DSText variant="metaStrong" numeric style={{ color: k.text }}>
            {String(left)}
          </DSText>
          {left === 1 ? ' dia' : ' dias'}
        </DSText>
      </View>
      <DSText variant="sheetTitle" style={{ color: k.text }}>
        {challenge.title}
      </DSText>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 4 }}>
        <DSText variant="numberLarge" numeric style={{ color: k.text }}>
          {String(done)}
        </DSText>
        <DSText variant="fractionSmall" numeric style={{ color: k.sub }}>{`/${target}`}</DSText>
        <DSText variant="meta" style={{ color: k.sub, marginLeft: 8 }}>
          {`seus ${metricUnit(challenge, 2)}`}
        </DSText>
      </View>
      <ProgressBlade ratio={target ? done / target : 0} height={10} track={k.track} fill={ds.fixed.pulse.fill} />
      <DSText variant="meta" style={{ color: k.sub }}>
        {col?.target ? (
          <>
            {'O grupo já somou '}
            <DSText variant="metaStrong" numeric style={{ color: k.text }}>{`${count(col.total)} de ${count(col.target)}`}</DSText>
            {` ${metricUnit(challenge, col.target)} · ${col.completedCount ?? 0} de ${people} concluíram`}
          </>
        ) : (
          `${count(people)} ${people === 1 ? 'pessoa' : 'pessoas'}`
        )}
      </DSText>
    </Press>
  );
}

/** Desafio seu que ainda vai começar (mock "ComDesafios", "Desafio aberto · agendado"). */
function ScheduledCard({ challenge }: { challenge: Challenge }) {
  const { c } = useDS();
  const people = challenge.participantsCount ?? 0;
  return (
    <Press onPress={() => open(challenge)} accessibilityRole="button" pressedScale={0.98} style={{ ...cardSurface(c), borderRadius: 20, padding: 18, gap: 10 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
        <DSText variant="meta" numberOfLines={1} style={{ flexShrink: 1 }}>
          {`${challenge.group ? 'Desafio do grupo' : 'Desafio aberto'} · agendado`}
        </DSText>
        <View style={{ height: 26, paddingHorizontal: 10, borderRadius: 13, backgroundColor: c.layer.raised, justifyContent: 'center' }}>
          <DSText variant="captionStrong" tone="primary">{`Começa em ${shortDate(challenge.startsAt)}`}</DSText>
        </View>
      </View>
      <DSText variant="cardTitle">{challenge.title}</DSText>
      <DSText variant="textSmall" tone="secondary" style={{ lineHeight: 20 }}>
        {[challenge.description, `${count(people)} ${people === 1 ? 'pessoa confirmada' : 'pessoas confirmadas'}.`].filter(Boolean).join(' ')}
      </DSText>
    </Press>
  );
}

function OpenRow({ challenge }: { challenge: Challenge }) {
  const { c } = useDS();
  const toast = useToast();
  const participation = useChallengeParticipation();
  const joined = !!challenge.viewer?.joined;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: c.border.subtle }}>
      <View style={{ width: 8, height: 34, marginLeft: 4, borderRadius: 2, backgroundColor: joined ? ds.fixed.pulse.fill : c.border.strong, transform: [{ skewX: '-26deg' }] }} />
      <Press onPress={() => open(challenge)} accessibilityRole="button" pressedScale={1} style={{ flex: 1, minWidth: 0, gap: 3 }}>
        <DSText variant="value">{challenge.title}</DSText>
        <DSText variant="meta">{openChallengeMeta(challenge)}</DSText>
      </Press>
      <Press
        onPress={() =>
          challenge.id &&
          !joined &&
          participation.mutate({ id: challenge.id, join: true }, { onSuccess: () => toast('Você entrou no desafio'), onError: (error) => toast(error.message) })
        }
        accessibilityRole="button"
        accessibilityState={{ busy: participation.isPending, selected: joined }}
        pressedScale={0.96}
        style={{ height: 38, paddingHorizontal: 16, borderRadius: 19, backgroundColor: joined ? c.layer.raised : c.text.primary, justifyContent: 'center' }}>
        <DSText variant="labelStrong" style={{ color: joined ? c.text.primary : c.background.primary }}>
          {joined ? 'Participando' : 'Participar'}
        </DSText>
      </Press>
    </View>
  );
}

/**
 * Área Desafios da Comunidade (mock "ComDesafios"): "Seus desafios" com Criar desafio, o ativo na Cápsula e os
 * agendados; "Abertos para entrar" com Participar; e a nota de que não há ranking. Sem a flag `challengesV2`, usa a
 * lista antiga (só ativos), separada entre os seus e os outros.
 */
export function ChallengesArea({ onCreate }: { onCreate: () => void }) {
  const { c } = useDS();
  const v2 = !!useCommunityFeatures().data?.challengesV2;
  const mine = useChallengeList('mine', v2);
  const discover = useChallengeList('discover', v2);
  const legacy = useChallenges(!v2);
  const all = legacy.data ?? [];
  const mineItems = (v2 ? (mine.data ?? []) : all.filter((ch) => ch.viewer?.joined)).filter((ch) => challengeState(ch) !== 'finished');
  const openItems = v2 ? (discover.data ?? []) : all.filter((ch) => !ch.viewer?.joined);
  const active = mineItems.filter((ch) => challengeState(ch) === 'active');
  const scheduled = mineItems.filter((ch) => challengeState(ch) === 'scheduled');
  const loading = v2 ? mine.isPending : legacy.isPending;

  return (
    <View style={{ gap: 20 }}>
      <View accessibilityLabel="Seus desafios" style={{ gap: 12 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <DSText variant="sectionTitle" accessibilityRole="header">
            Seus desafios
          </DSText>
          <Press
            onPress={onCreate}
            accessibilityRole="button"
            pressedScale={0.96}
            style={{ height: 40, paddingHorizontal: 16, borderRadius: 20, backgroundColor: c.text.primary, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Icon name="add" size={16} color={c.background.primary} />
            <DSText variant="labelStrong" style={{ color: c.background.primary }}>
              Criar desafio
            </DSText>
          </Press>
        </View>
        {loading ? <ActivityIndicator color={c.text.secondary} /> : null}
        {!loading && !mineItems.length ? (
          <DSText variant="meta" style={{ lineHeight: 19 }}>
            Crie um desafio para a semana e convide seu squad a treinar junto.
          </DSText>
        ) : null}
        {active.map((ch) => (
          <ActiveCapsule key={ch.id} challenge={ch} />
        ))}
        {scheduled.map((ch) => (
          <ScheduledCard key={ch.id} challenge={ch} />
        ))}
      </View>

      {openItems.length ? (
        <View accessibilityLabel="Desafios abertos" style={{ marginTop: 8 }}>
          <DSText variant="sectionTitle" accessibilityRole="header" style={{ paddingBottom: 4 }}>
            Abertos para entrar
          </DSText>
          {openItems.map((ch) => (
            <OpenRow key={ch.id} challenge={ch} />
          ))}
        </View>
      ) : null}

      <DSText variant="meta" style={{ lineHeight: 19, marginTop: 4 }}>
        Desafios contam só os treinos que você conclui no app. Não há ranking entre pessoas: cada um acompanha o próprio
        progresso e o do grupo.
      </DSText>
    </View>
  );
}
