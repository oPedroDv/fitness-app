import { View } from 'react-native';

import { Card, DSText, Icon, Press, ds, useConfirm, useDS } from '@/ui/inoveo';
import { useToast } from '@/ui';

import { useChallengeActions, useChallengeParticipation, type Challenge } from '../api';
import { challengeDescription, count, endsIn } from '../model/format';
import { GradientFill } from './gradient-fill';

/** Participação, prazo e ações do desafio, para o card e para a Cápsula da tela larga. */
export function useChallenge(challenge: Challenge) {
  const confirm = useConfirm();
  const toast = useToast();
  const participation = useChallengeParticipation();
  const { report, remove } = useChallengeActions();
  const creator = challenge.creator;
  const isCreator = !!challenge.viewer?.isCreator;

  const onMore = async () => {
    if (!challenge.id) return;
    const id = challenge.id;
    if (isCreator) {
      if (!(await confirm('Apagar desafio?', 'O desafio e o progresso de quem participa são apagados.', 'Apagar', { danger: true }))) return;
      remove.mutate(id, { onSuccess: () => toast('Desafio apagado'), onError: (error) => toast(error.message) });
      return;
    }
    if (!(await confirm('Denunciar desafio?', 'O desafio some para você e é revisado se outras pessoas também denunciarem.', 'Denunciar', { danger: true }))) return;
    report.mutate(id, { onSuccess: () => toast('Denúncia enviada'), onError: (error) => toast(error.message) });
  };
  const joined = !!challenge.viewer?.joined;
  const target = challenge.viewer?.target ?? challenge.rule?.target ?? 0;
  const done = challenge.viewer?.progress ?? 0;

  const onPress = async () => {
    if (!challenge.id || participation.isPending) return;
    if (joined) {
      const ok = await confirm('Sair do desafio?', 'Seus treinos desta semana deixam de contar para o desafio.', 'Sair');
      if (!ok) return;
    }
    participation.mutate(
      { id: challenge.id, join: !joined },
      {
        onSuccess: () => {
          if (!joined) toast('Você entrou no desafio');
        },
        onError: (error) => toast(error.message),
      },
    );
  };

  return { joined, done, target, creator, isCreator, onPress, onMore, pending: participation.isPending };
}

/**
 * Desafio da Semana (protótipo): card de destaque sem borda (ADR 0004 do app), troféu dourado ao fundo, título, regra,
 * Participar/Inscrito, participantes, barra do progresso e prazo. O progresso vem do servidor (CM-10).
 */
export function ChallengeCard({ challenge }: { challenge: Challenge }) {
  const { c } = useDS();
  const { joined, done, target, creator, isCreator, onPress, onMore, pending } = useChallenge(challenge);
  const progress = Math.min(1, target ? done / target : 0);

  return (
    <Card level="hero" style={{ padding: ds.layout.cardPadding, gap: ds.spacing.sm }}>
      <View style={{ position: 'absolute', right: 6, top: 4, opacity: 0.1 }} pointerEvents="none">
        <Icon name="emoji-events" size={90} color={c.data.achievement} />
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 20 }}>
        <Icon name="emoji-events" size={16} color={c.data.achievement} />
        <DSText variant="overline" style={{ flex: 1 }} numberOfLines={1}>
          {creator ? (isCreator ? 'Seu desafio' : `Desafio de ${creator.name?.split(' ')[0]}`) : 'Desafio da semana'}
        </DSText>
        {creator ? (
          <Press onPress={onMore} accessibilityRole="button" accessibilityLabel={isCreator ? 'Apagar desafio' : 'Denunciar desafio'} hitSlop={12}>
            <Icon name="more-horiz" size={20} color={c.text.secondary} />
          </Press>
        ) : null}
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: ds.spacing.md }}>
        <View style={{ flex: 1, minWidth: 0 }}>
          <DSText variant="cardTitle">{challenge.title}</DSText>
          <DSText variant="meta" style={{ marginTop: 2 }}>
            {challengeDescription(challenge.description, challenge.rewardPoints)}
          </DSText>
        </View>
        <Press
          onPress={onPress}
          disabled={pending}
          accessibilityRole="button"
          accessibilityLabel={joined ? 'Inscrito no desafio. Toque para sair' : 'Participar do desafio'}
          pressedScale={0.96}
          style={{ height: 36, paddingHorizontal: 14, borderRadius: ds.radius.pill, overflow: 'hidden', backgroundColor: joined ? c.layer.raised : undefined }}>
          {joined ? null : <GradientFill radius={18} />}
          <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
            <DSText variant="meta" style={{ color: joined ? c.text.primary : c.text.onBrand }}>
              {joined ? 'Inscrito' : 'Participar'}
            </DSText>
            <Icon name={joined ? 'check' : 'arrow-forward'} size={16} color={joined ? c.brand.primary : c.text.onBrand} />
          </View>
        </Press>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 20, marginTop: ds.spacing.xs }}>
        <Icon name="group" size={16} color={c.data.community} />
        <DSText variant="meta" style={{ marginLeft: 6 }} numberOfLines={1}>
          {count(challenge.participantsCount)} participando
        </DSText>
        <View
          accessibilityRole="progressbar"
          accessibilityLabel={`Seu progresso: ${done} de ${target}`}
          style={{ flex: 1, height: 4, borderRadius: 2, marginHorizontal: ds.spacing.md, backgroundColor: c.layer.raised, overflow: 'hidden' }}>
          <View style={{ height: '100%', width: `${joined ? progress * 100 : 0}%`, backgroundColor: c.brand.primary }} />
        </View>
        <Icon name="schedule" size={16} color={c.data.time} />
        <DSText variant="meta" style={{ marginLeft: 4 }} numberOfLines={1}>
          {endsIn(challenge.endsAt)}
        </DSText>
      </View>
    </Card>
  );
}
