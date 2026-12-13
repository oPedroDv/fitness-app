import { View } from 'react-native';

import { DSText, Icon, Press, RadialTint, ds, useConfirm, useDS } from '@/ui/inoveo';
import { useToast } from '@/ui';

import { useChallengeActions, useChallengeParticipation, type Challenge } from '../api';
import { challengeDescription, count, endsIn } from '../model/format';
import { GradientFill } from './gradient-fill';

/**
 * Desafio da Semana (protótipo): borda `border.brand`, fundo `surface.highlight` com brilho, troféu ao fundo, título,
 * regra, Participar/Inscrito, participantes, barra do progresso e prazo. O progresso vem do servidor (CM-10).
 */
export function ChallengeCard({ challenge }: { challenge: Challenge }) {
  const { c } = useDS();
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
  const progress = Math.min(1, target ? (challenge.viewer?.progress ?? 0) / target : 0);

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

  return (
    <View style={{ overflow: 'hidden', borderRadius: 18, borderWidth: 1, borderColor: c.border.brand, backgroundColor: c.surface.highlight, paddingTop: 16, paddingRight: 15, paddingBottom: 6, paddingLeft: 16 }}>
      <RadialTint id={`challenge-${challenge.id}`} />
      <View style={{ position: 'absolute', right: 5, top: 2, opacity: 0.08 }} pointerEvents="none">
        <Icon name="emoji-events" size={90} color={c.brand.primary} />
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, height: 18 }}>
        <Icon name="emoji-events" size={19} color={c.brand.primary} />
        <DSText style={{ flex: 1, fontFamily: ds.fontFamily[500], fontSize: 12.5, color: c.brand.primary }} numberOfLines={1}>
          {creator ? (isCreator ? 'Seu desafio' : `Desafio de ${creator.name?.split(' ')[0]}`) : 'Desafio da Semana'}
        </DSText>
        {creator ? (
          <Press onPress={onMore} accessibilityRole="button" accessibilityLabel={isCreator ? 'Apagar desafio' : 'Denunciar desafio'} hitSlop={10}>
            <Icon name="more-horiz" size={20} color={c.text.soft} />
          </Press>
        ) : null}
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: 4 }}>
        <View style={{ flex: 1, minWidth: 0 }}>
          <DSText style={{ fontFamily: ds.fontFamily[700], fontSize: 16, lineHeight: 20, letterSpacing: -0.16 }}>{challenge.title}</DSText>
          <DSText style={{ marginTop: 3, fontFamily: ds.fontFamily[500], fontSize: 11, lineHeight: 14, color: c.text.soft }}>
            {challengeDescription(challenge.description, challenge.rewardPoints)}
          </DSText>
        </View>
        <Press
          onPress={onPress}
          disabled={participation.isPending}
          accessibilityRole="button"
          accessibilityLabel={joined ? 'Inscrito no desafio. Toque para sair' : 'Participar do desafio'}
          pressedScale={0.96}
          style={{ width: 98, height: 29, borderRadius: 10, overflow: 'hidden', backgroundColor: joined ? c.brand.soft : undefined }}>
          {joined ? null : <GradientFill radius={10} />}
          <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
            <DSText style={{ fontFamily: ds.fontFamily[700], fontSize: 12, color: joined ? c.brand.primary : c.text.onBrand }}>
              {joined ? 'Inscrito' : 'Participar'}
            </DSText>
            <Icon name={joined ? 'check' : 'arrow-forward'} size={16} color={joined ? c.brand.primary : c.text.onBrand} />
          </View>
        </Press>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', height: 16, marginTop: 8 }}>
        <Icon name="group" size={17} color={c.brand.primary} />
        <DSText style={{ marginLeft: 6, fontFamily: ds.fontFamily[500], fontSize: 11, color: c.text.soft }} numberOfLines={1}>
          {count(challenge.participantsCount)} participando
        </DSText>
        <View
          accessibilityRole="progressbar"
          accessibilityLabel={`Seu progresso: ${challenge.viewer?.progress ?? 0} de ${target}`}
          style={{ flex: 1, height: 2, borderRadius: 1, marginLeft: 8, marginRight: 26, backgroundColor: c.border.strong, overflow: 'hidden' }}>
          <View style={{ height: '100%', width: `${joined ? progress * 100 : 0}%`, backgroundColor: c.brand.primary }} />
        </View>
        <Icon name="schedule" size={16} color={c.text.soft} />
        <DSText style={{ marginLeft: 5, fontFamily: ds.fontFamily[500], fontSize: 11, color: c.text.soft }} numberOfLines={1}>
          {endsIn(challenge.endsAt)}
        </DSText>
      </View>
    </View>
  );
}
