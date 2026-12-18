import { router } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';

import { ApiError, messageOf } from '@/api/errors';
import { describePlanned, FAMILY_LABEL, REALITY_LABEL, useStartSession, useWorkoutSuggestion } from '@/features/training';
import { Card, DSText, ds, PrimaryButton, SecondaryButton, TextButton, useDS } from '@/ui/inoveo';

import { Frame, Notice, Title } from './frame';

export const CAUTION_NOTICE = 'Respeite seus limites. Se sentir dor ou desconforto, pare e procure orientação profissional.';

/**
 * Fim do onboarding: o treino pronto sugerido pela API (UC-TR-18) e o início da sessão a partir dele (UC-TR-19). Com
 * restrição médica sem liberação, nada de treino até a confirmação (OB-08).
 */
export function SuggestionResult({
  orientation,
  onConfirmClearance,
  confirming,
  confirmError,
  onLater,
  onReview,
  notice,
}: {
  /** Houve sinal de cuidado na triagem: aviso permanente junto do treino. */
  orientation: boolean;
  onConfirmClearance: () => void;
  confirming: boolean;
  confirmError?: string;
  /** "Agora não" / "Ir para o Início". */
  onLater: () => void;
  onReview?: () => void;
  /** Aviso extra (ex.: o peso não foi salvo). */
  notice?: string;
}) {
  const { c } = useDS();
  const suggestion = useWorkoutSuggestion();
  const start = useStartSession();
  const error = suggestion.error instanceof ApiError ? suggestion.error : undefined;
  const extra = notice ? (
    <DSText variant="meta">
      {notice}
    </DSText>
  ) : null;

  if (suggestion.isPending) {
    return (
      <Frame>
        <Title title="Montando seu primeiro treino" />
        <ActivityIndicator color={c.text.secondary} style={{ marginTop: 24 }} />
      </Frame>
    );
  }

  if (error?.code === 'medical_clearance_required') {
    return (
      <Frame
        footer={
          <View style={{ gap: 10 }}>
            <SecondaryButton title="Já tenho liberação" loading={confirming} onPress={onConfirmClearance} />
            {confirmError ? <DSText variant="meta" tone="error">{confirmError}</DSText> : null}
            <PrimaryButton title="Ir para o Início" onPress={onLater} />
          </View>
        }>
        <Title title="Tudo pronto por aqui" />
        <DSText variant="text" tone="secondary">
          Guardamos suas respostas. Assim que tiver a liberação profissional, confirme aqui ou em Conta e mostramos o seu
          primeiro treino.
        </DSText>
        {extra}
      </Frame>
    );
  }

  if (error?.status === 404) {
    return (
      <Frame footer={<PrimaryButton title="Ir para o Início" onPress={onLater} />}>
        <Title title="Seu treino está a caminho" />
        <DSText variant="text" tone="secondary">
          Guardamos suas respostas. Os treinos prontos ainda estão em revisão profissional; enquanto isso, você pode montar
          um plano ou registrar um treino livre na aba Treino.
        </DSText>
        {orientation ? <Notice>{CAUTION_NOTICE}</Notice> : null}
        {extra}
      </Frame>
    );
  }

  if (suggestion.error || !suggestion.data) {
    return (
      <Frame
        footer={
          <View style={{ gap: 4 }}>
            <PrimaryButton title="Tentar de novo" loading={suggestion.isFetching} onPress={() => suggestion.refetch()} />
            <TextButton title="Ir para o Início" onPress={onLater} style={{ alignSelf: 'center' }} />
          </View>
        }>
        <Title title="Não foi possível carregar o treino" />
        <DSText variant="text" tone="secondary">
          {messageOf(suggestion.error)}
        </DSText>
      </Frame>
    );
  }

  const workout = suggestion.data;
  const begin = () =>
    start.mutate({ templateId: workout.id }, { onSuccess: (session) => router.replace(`/session/${session.id}`) });

  return (
    <Frame
      footer={
        <View style={{ gap: 4 }}>
          <PrimaryButton title="Começar treino" icon="play-arrow" loading={start.isPending} onPress={begin} />
          {start.error ? (
            <DSText variant="meta" tone="error" style={{ textAlign: 'center' }}>
              {start.error.message}
            </DSText>
          ) : null}
          <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 8 }}>
            <TextButton title="Agora não" onPress={onLater} />
            {onReview ? <TextButton title="Revisar respostas" onPress={onReview} /> : null}
          </View>
        </View>
      }>
      <Title title="Seu primeiro treino" />
      <DSText variant="text" tone="secondary" style={{ marginTop: -8 }}>
        Escolhido pelo seu objetivo, pelo tempo e pelo lugar onde você treina.
      </DSText>
      <Card level="hero" style={{ gap: ds.spacing.lg }}>
        <View style={{ gap: 6 }}>
          <DSText variant="cardTitle">{workout.name}</DSText>
          <DSText variant="meta">
            {[
              workout.goal ? FAMILY_LABEL[workout.goal] : undefined,
              workout.reality ? REALITY_LABEL[workout.reality] : undefined,
              workout.estimatedMinutes ? `cerca de ${workout.estimatedMinutes} min` : undefined,
            ]
              .filter(Boolean)
              .join(' · ')}
          </DSText>
        </View>
        <View style={{ gap: 10 }}>
          {(workout.exercises ?? []).map((e, i) => (
            <View key={`${e.exerciseId}-${i}`} style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
              <DSText variant="meta" numeric style={{ width: 18 }}>
                {i + 1}
              </DSText>
              <DSText variant="text" style={{ flex: 1 }}>
                {e.exerciseName}
              </DSText>
              <DSText variant="meta" numeric>
                {describePlanned(e.planned)}
              </DSText>
            </View>
          ))}
        </View>
        {workout.provisional ? (
          <DSText variant="meta">
            Prévia: treino provisório, sem revisão profissional.
          </DSText>
        ) : null}
      </Card>
      {orientation ? <Notice>{CAUTION_NOTICE}</Notice> : null}
      {extra}
    </Frame>
  );
}
