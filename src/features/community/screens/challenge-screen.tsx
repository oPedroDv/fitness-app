import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { useToast } from '@/ui';
import { Avatar, DSScreen, DSText, Icon, IconButton, Press, ds, useConfirm, useDS } from '@/ui/inoveo';

import { useChallengeActions, useChallengeDetail, useChallengeParticipation, useCommunityMe, type Challenge } from '../api';
import { ProgressBlade } from '../components/challenges-area';
import { ComposerSheet } from '../components/composer-sheet';
import { count, initialsOf } from '../model/format';
import { challengeState, daysUntil, howItCounts, metricUnit, shortDate, splitChallengeTitle } from '../model/challenges';

/** Situação no topo (mock "ComDesafio": "Ativo · termina em 31 de dez", com o ponto verde). */
function StateChip({ challenge }: { challenge: Challenge }) {
  const { c } = useDS();
  const state = challengeState(challenge);
  const label =
    state === 'active' ? `Ativo · termina em ${shortDate(challenge.endsAt)}` : state === 'scheduled' ? `Agendado · começa em ${shortDate(challenge.startsAt)}` : 'Encerrado';
  const active = state === 'active';
  return (
    <View
      style={{
        height: 32,
        paddingHorizontal: 12,
        borderRadius: 16,
        backgroundColor: active ? c.brand.deep : c.layer.raised,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
      }}>
      {active ? <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: ds.fixed.pulse.fill }} /> : null}
      <DSText variant="metaStrong" style={{ color: active ? c.brand.primary : state === 'scheduled' ? c.text.primary : c.text.secondary }}>
        {label}
      </DSText>
    </View>
  );
}

/** "Juntos" (mock "ComDesafio"): o total do grupo em dez lâminas e quantos já bateram a meta individual. */
function Together({ challenge }: { challenge: Challenge }) {
  const k = ds.fixed.capsule;
  const col = challenge.collective!;
  const filled = col.target ? Math.min(10, Math.round(((col.total ?? 0) / col.target) * 10)) : 0;
  return (
    <View accessibilityLabel="Progresso do grupo" style={{ borderRadius: 28, backgroundColor: k.fill, padding: 20, gap: 12 }}>
      <DSText variant="label" style={{ color: k.sub }}>
        Juntos
      </DSText>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
        <DSText variant="numberXL" numeric style={{ color: k.text }}>
          {count(col.total)}
        </DSText>
        <DSText variant="fractionSmall" numeric style={{ color: k.sub }}>
          {`de ${count(col.target)} ${metricUnit(challenge, col.target ?? 0)}`}
        </DSText>
      </View>
      <View style={{ flexDirection: 'row', gap: 4, paddingLeft: 5 }} accessible={false}>
        {Array.from({ length: 10 }, (_, i) => (
          <View key={i} style={{ flex: 1, height: 8, borderRadius: 2, backgroundColor: i < filled ? ds.fixed.pulse.fill : k.track, transform: [{ skewX: '-26deg' }] }} />
        ))}
      </View>
      <DSText variant="textSmall" style={{ color: k.sub }}>
        <DSText variant="labelStrong" numeric style={{ color: k.text }}>{`${col.completedCount ?? 0} de ${count(challenge.participantsCount)}`}</DSText>
        {' já bateram a meta individual.'}
      </DSText>
    </View>
  );
}

/**
 * Desafio (mock "ComDesafio"): voltar e a situação; de quem é e o título em duas linhas; o seu progresso; "Juntos" no
 * desafio coletivo; os participantes em ordem alfabética, sem ranking; como conta; e Compartilhar meu progresso e
 * Sair do desafio (ou Participar). Quem criou apaga; os outros denunciam.
 */
export function ChallengeScreen() {
  const { c } = useDS();
  const toast = useToast();
  const confirm = useConfirm();
  const { id } = useLocalSearchParams<{ id: string }>();
  const query = useChallengeDetail(id);
  const me = useCommunityMe().data;
  const participation = useChallengeParticipation();
  const { report, remove } = useChallengeActions();
  const [sharing, setSharing] = useState(false);
  const ch = query.data;
  const back = () => (router.canGoBack() ? router.back() : router.replace('/community'));

  if (!ch) {
    return (
      <DSScreen padding={ds.layout.screenMargin} header={<View style={{ height: 52, justifyContent: 'center' }}><IconButton icon="chevron-left" accessibilityLabel="Voltar" onPress={back} /></View>}>
        {query.isPending ? <ActivityIndicator color={c.text.secondary} style={{ marginTop: 60 }} /> : null}
        {query.isError ? (
          <DSText variant="meta" tone="error">
            {query.error.message}
          </DSText>
        ) : null}
      </DSScreen>
    );
  }

  const state = challengeState(ch);
  const joined = !!ch.viewer?.joined;
  const target = ch.viewer?.target ?? ch.rule?.target ?? 0;
  const done = ch.viewer?.progress ?? 0;
  const left = Math.max(0, target - done);
  const days = daysUntil(ch.endsAt);
  const [head, tail] = splitChallengeTitle(ch.title);
  const people = ch.participants ?? [];
  const isMe = (p: (typeof people)[number]) => joined && !!me?.name && p.name === me.name && (p.progress == null || p.progress === done);

  const leave = async () => {
    if (!ch.id || !(await confirm('Sair do desafio?', 'Seus treinos deixam de contar para o desafio.', 'Sair', { danger: true }))) return;
    participation.mutate({ id: ch.id, join: false }, { onError: (error) => toast(error.message) });
  };
  const join = () =>
    ch.id && participation.mutate({ id: ch.id, join: true }, { onSuccess: () => toast('Você entrou no desafio'), onError: (error) => toast(error.message) });
  const more = async () => {
    if (!ch.id) return;
    if (ch.viewer?.isCreator) {
      if (!(await confirm('Apagar desafio?', 'O desafio e o progresso de quem participa são apagados.', 'Apagar', { danger: true }))) return;
      remove.mutate(ch.id, {
        onSuccess: () => {
          toast('Desafio apagado');
          back();
        },
        onError: (error) => toast(error.message),
      });
      return;
    }
    if (!(await confirm('Denunciar desafio?', 'O desafio some para você e é revisado se outras pessoas também denunciarem.', 'Denunciar', { danger: true }))) return;
    report.mutate(ch.id, { onSuccess: () => toast('Denúncia enviada'), onError: (error) => toast(error.message) });
  };

  const progressLine =
    state === 'scheduled'
      ? `Começa em ${shortDate(ch.startsAt)}.`
      : ch.viewer?.completedAt || left === 0
        ? 'Você concluiu.'
        : null;

  return (
    <DSScreen
      padding={ds.layout.screenMargin}
      gap={26}
      header={
        <View style={{ height: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <IconButton icon="chevron-left" accessibilityLabel="Voltar" onPress={back} />
          <StateChip challenge={ch} />
        </View>
      }
      overlay={sharing ? <ComposerSheet visible onClose={() => setSharing(false)} initialGroupId={ch.group?.id} /> : null}>
      <View style={{ gap: 8 }}>
        <DSText variant="unit" tone="secondary">
          {ch.group?.name ? `Desafio do ${ch.group.name}` : 'Desafio aberto'}
        </DSText>
        <View accessibilityRole="header">
          <DSText variant="challengeTitle">{head}</DSText>
          {tail ? (
            <DSText variant="challengeTitleLight" tone="secondary">
              {tail}
            </DSText>
          ) : null}
        </View>
      </View>

      {joined ? (
        <View accessibilityLabel="Seu progresso" style={{ gap: 10 }}>
          <DSText variant="unit" tone="secondary">
            Seu progresso
          </DSText>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 4 }}>
            <DSText variant="statLarge" numeric>
              {String(done)}
            </DSText>
            <DSText variant="fraction" tone="secondary" numeric>{`/${target}`}</DSText>
          </View>
          <ProgressBlade ratio={target ? done / target : 0} height={12} track={c.layer.raised} fill={ds.fixed.pulse.fill} />
          <DSText variant="textSmall" tone="secondary">
            {progressLine ?? (
              <>
                {'Faltam '}
                <DSText variant="labelStrong" numeric>{`${left} ${metricUnit(ch, left)}`}</DSText>
                {` em ${days} ${days === 1 ? 'dia' : 'dias'}.`}
              </>
            )}
          </DSText>
        </View>
      ) : null}

      {ch.collective?.target ? <Together challenge={ch} /> : null}

      {people.length ? (
        <View accessibilityLabel="Participantes">
          <View style={{ gap: 2, paddingBottom: 6 }}>
            <DSText variant="sectionTitle">Participantes</DSText>
            <DSText variant="meta">Em ordem alfabética. Aqui ninguém compete com ninguém.</DSText>
          </View>
          {people.map((p) => {
            const mine = isMe(p);
            return (
              <View key={p.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: c.border.subtle }}>
                {mine ? (
                  <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: ds.fixed.pulse.fill, alignItems: 'center', justifyContent: 'center' }}>
                    <DSText variant="metaStrong" style={{ color: ds.fixed.pulse.onFill }}>
                      {initialsOf(p.name)}
                    </DSText>
                  </View>
                ) : (
                  <Avatar initials={initialsOf(p.name)} uri={p.avatarUrl} size={36} />
                )}
                <DSText variant={mine ? 'sectionLabel' : 'unit'} numberOfLines={1} style={{ flex: 1 }}>
                  {mine ? 'Você' : p.name}
                </DSText>
                {p.completed ? (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Icon name="check" size={14} color={c.brand.primary} />
                    <DSText variant="labelStrong" style={{ color: c.brand.primary }}>
                      Concluiu
                    </DSText>
                  </View>
                ) : p.progress != null ? (
                  <DSText variant="labelStrong" tone="secondary" numeric>{`${p.progress} de ${target}`}</DSText>
                ) : null}
              </View>
            );
          })}
        </View>
      ) : null}

      <View style={{ gap: 6 }}>
        <DSText variant="sectionLabel">Como conta</DSText>
        <DSText variant="textSmall" tone="secondary" style={{ lineHeight: 20 }}>
          {howItCounts(ch)}
        </DSText>
      </View>

      <View style={{ gap: 6 }}>
        {joined && state !== 'finished' ? (
          <>
            <Press
              onPress={() => setSharing(true)}
              accessibilityRole="button"
              style={{ height: 56, borderRadius: 28, backgroundColor: c.text.primary, alignItems: 'center', justifyContent: 'center' }}>
              <DSText variant="value" style={{ color: c.background.primary }}>
                Compartilhar meu progresso
              </DSText>
            </Press>
            <Press onPress={leave} accessibilityRole="button" pressedScale={1} style={{ height: 48, alignItems: 'center', justifyContent: 'center' }}>
              <DSText variant="sectionLabel" style={{ color: c.feedback.error }}>
                Sair do desafio
              </DSText>
            </Press>
          </>
        ) : null}
        {!joined && state !== 'finished' ? (
          <Press
            onPress={join}
            accessibilityRole="button"
            accessibilityState={{ busy: participation.isPending }}
            style={{ height: 56, borderRadius: 28, backgroundColor: c.text.primary, alignItems: 'center', justifyContent: 'center' }}>
            <DSText variant="value" style={{ color: c.background.primary }}>
              Participar
            </DSText>
          </Press>
        ) : null}
        <Press onPress={more} accessibilityRole="button" pressedScale={1} style={{ height: 44, alignItems: 'center', justifyContent: 'center' }}>
          <DSText variant="label" tone="secondary">
            {ch.viewer?.isCreator ? 'Apagar desafio' : 'Denunciar desafio'}
          </DSText>
        </Press>
      </View>
    </DSScreen>
  );
}
