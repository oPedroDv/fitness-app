import { router, useLocalSearchParams, type Href } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { ApiError, messageOf } from '@/api/errors';
import type { Onboarding, Profile } from '@/api/types';
import { useSession } from '@/auth/session';
import { useAccount, useProfile } from '@/features/account';
import { useRecordMeasurement } from '@/features/progress';
import { localDate, parseDecimal } from '@/lib/format';
import { clearUserDraft, readUserDraft, writeUserDraft } from '@/lib/user-draft';
import { DSText, Icon, LinearProgress, PrimaryButton, SecondaryButton, TextButton, useConfirm, useDS } from '@/ui/inoveo';

import { useOnboarding, useSaveOnboarding } from '../api';
import { AnswersReview } from '../components/answers-review';
import { BlockFlow } from '../components/block-flow';
import { Frame, Title } from '../components/frame';
import { StepBody } from '../components/step-body';
import { SuggestionResult } from '../components/suggestion-result';
import { fromProfile, stepOfField, toRequest } from '../model/mapping';
import {
  canContinue,
  EMPTY_ANSWERS,
  firstSteps,
  healthScreening,
  isAnswered,
  isBlock,
  stepError,
  type Answers,
  type Block,
  type StepId,
} from '../model/questions';

/** Escolha única que avança sozinha, exceto quando a resposta abre um campo de descrição na mesma tela. */
const AUTO_ADVANCE_DELAY = 220;
const DRAFT_DELAY = 300;

type Draft = { stepId: StepId; answers: Answers };

/** Para onde ir depois: o link que trouxe até aqui (ex.: convite), ou o Início. */
function destination(next: string | undefined): Href {
  return next && next.startsWith('/') && !next.startsWith('//') && !next.startsWith('/onboarding') ? (next as Href) : '/';
}

/**
 * Onboarding (ADR 0024 e ADR 0025 do backend). Na primeira entrada, a etapa 1: uma pergunta por tela, retomada do ponto
 * em que parou (OB-01), orientação de saúde (OB-08), envio único e o treino sugerido. Depois de concluída, a mesma rota
 * abre um bloco da etapa 2 (`?block=`, pelo cartão do Início) ou a revisão das respostas (Conta).
 */
export function OnboardingScreen() {
  const { c } = useDS();
  const onboarding = useOnboarding();
  const account = useAccount();
  const profile = useProfile();

  if (!onboarding.data || !account.data || profile.isPending) {
    const error = onboarding.error ?? account.error;
    if (!error) {
      return (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: c.background.primary }}>
          <ActivityIndicator color={c.brand.primary} />
        </View>
      );
    }
    return (
      <Frame
        footer={
          <PrimaryButton
            title="Tentar de novo"
            onPress={() => Promise.all([onboarding.refetch(), account.refetch(), profile.refetch()])}
          />
        }>
        <Title title="Não foi possível carregar" />
        <DSText tone="secondary">{error.message}</DSText>
      </Frame>
    );
  }
  return <OnboardingContent saved={onboarding.data} userId={account.data.id ?? ''} profile={profile.data} />;
}

function OnboardingContent({ saved, userId, profile }: { saved: Onboarding; userId: string; profile?: Profile }) {
  const { next, block: blockParam } = useLocalSearchParams<{ next?: string; block?: string }>();
  // Decidido na abertura: concluir o fluxo não troca a tela pela revisão.
  const [mode, setMode] = useState<'flow' | 'review' | 'block'>(saved.completed ? (isBlock(blockParam) ? 'block' : 'review') : 'flow');
  const [block, setBlock] = useState<Block | undefined>(isBlock(blockParam) ? blockParam : undefined);
  const leave = () => router.replace(destination(next));
  const close = (fallback: Href) => (router.canGoBack() ? router.back() : router.replace(fallback));

  if (mode === 'block' && block) {
    return <BlockFlow key={block} saved={saved} block={block} onNext={setBlock} onClose={() => close('/')} />;
  }
  if (mode === 'review') {
    return <AnswersReview saved={saved} onClose={() => close('/account')} />;
  }
  return <FirstRun userId={userId} prefill={fromProfile(profile)} onLeave={leave} onReview={() => setMode('review')} />;
}

type Phase = 'restoring' | 'questions' | 'orientation' | 'result';

function FirstRun({ userId, prefill, onLeave, onReview }: { userId: string; prefill: Answers; onLeave: () => void; onReview: () => void }) {
  const { c } = useDS();
  const confirm = useConfirm();
  const { signOut } = useSession();
  const save = useSaveOnboarding();
  const recordWeight = useRecordMeasurement();
  const [answers, setAnswers] = useState<Answers>(prefill);
  const [stepId, setStepId] = useState<StepId>('objective');
  const [phase, setPhase] = useState<Phase>('restoring');
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<{ step?: StepId; message: string }>();
  const [weightFailed, setWeightFailed] = useState(false);
  const advancing = useRef(false);
  const today = localDate();

  // Retomada (OB-01): as respostas ficam no aparelho até o envio.
  useEffect(() => {
    let active = true;
    readUserDraft<Draft>('onboarding', userId).then((draft) => {
      if (!active) return;
      if (draft) {
        const restored = { ...EMPTY_ANSWERS, ...draft.answers };
        setAnswers(restored);
        // Rascunho do questionário antigo (ADR 0024) parado numa pergunta que agora é da etapa 2: volta à primeira
        // pergunta da etapa 1 sem resposta.
        const list = firstSteps(restored);
        const resume = list.some((s) => s.id === draft.stepId)
          ? draft.stepId
          : (list.find((s) => !isAnswered(s.id, restored))?.id ?? list[list.length - 1].id);
        setStepId(resume);
      }
      setPhase('questions');
    });
    return () => {
      active = false;
    };
  }, [userId]);

  useEffect(() => {
    if (phase !== 'questions' && phase !== 'orientation') return;
    const timer = setTimeout(() => void writeUserDraft<Draft>('onboarding', userId, { stepId, answers }), DRAFT_DELAY);
    return () => clearTimeout(timer);
  }, [answers, stepId, phase, userId]);

  const steps = firstSteps(answers);
  const index = Math.max(0, steps.findIndex((s) => s.id === stepId));
  const step = steps[index];

  /**
   * Envio único: perfil, respostas e triagem; depois o peso, como medição (PD-18). Recebe as respostas porque a última
   * pergunta avança sozinha, antes de o estado refletir a escolha.
   */
  const submit = async (a: Answers, clearanceConfirmed: boolean) => {
    setServerError(undefined);
    setSubmitting(true);
    try {
      await save.mutateAsync(toRequest(a, clearanceConfirmed));
    } catch (error) {
      const field = error instanceof ApiError ? Object.keys(error.fieldErrors)[0] : undefined;
      const target = field ? stepOfField(field, firstSteps(a)) : undefined;
      setServerError({ step: target, message: messageOf(error) ?? '' });
      if (target) {
        setStepId(target);
        setPhase('questions');
      }
      setSubmitting(false);
      return;
    }
    const kg = parseDecimal(a.weight).value;
    if (kg !== undefined) {
      await recordWeight.mutateAsync({ metricCode: 'BODY_WEIGHT', value: kg }).catch(() => setWeightFailed(true));
    }
    await clearUserDraft('onboarding');
    setSubmitting(false);
    setPhase('result');
  };

  const finishQuestions = (a: Answers) => {
    if (healthScreening(a).orientation) setPhase('orientation');
    else void submit(a, false);
  };

  const goNext = (a: Answers = answers) => {
    const list = firstSteps(a);
    const i = list.findIndex((s) => s.id === stepId);
    if (i < list.length - 1) setStepId(list[i + 1].id);
    else finishQuestions(a);
  };

  const goBack = () => {
    setServerError(undefined);
    if (phase === 'orientation') return setPhase('questions');
    if (index > 0) setStepId(steps[index - 1].id);
  };

  const set = (patch: Partial<Answers>) => setAnswers((a) => ({ ...a, ...patch }));

  /** Escolha única: grava e, se `advance`, segue para a próxima pergunta depois de mostrar a seleção. */
  const choose = (patch: Partial<Answers>, advance = true) => {
    const nextAnswers = { ...answers, ...patch };
    setAnswers(nextAnswers);
    if (!advance || advancing.current) return;
    advancing.current = true;
    setTimeout(() => {
      advancing.current = false;
      goNext(nextAnswers);
    }, AUTO_ADVANCE_DELAY);
  };

  // "Sair da conta" continua disponível (OB-01); sair apaga o rascunho do aparelho.
  const signOutAction = (
    <TextButton
      title="Sair"
      onPress={async () => {
        if (await confirm('Sair da conta?', 'As respostas que ainda não foram enviadas serão apagadas deste aparelho.', 'Sair')) {
          signOut({ revoke: true });
        }
      }}
    />
  );

  if (phase === 'restoring') {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: c.background.primary }}>
        <ActivityIndicator color={c.brand.primary} />
      </View>
    );
  }

  if (phase === 'result') {
    return (
      <SuggestionResult
        orientation={healthScreening(answers).orientation}
        onConfirmClearance={() => save.mutate(toRequest(answers, true))}
        confirming={save.isPending}
        confirmError={save.error ? messageOf(save.error) : undefined}
        onLater={onLeave}
        onReview={onReview}
        notice={weightFailed ? 'Não foi possível salvar o seu peso agora. Você pode registrá-lo em Progresso.' : undefined}
      />
    );
  }

  const footerError = serverError && !serverError.step ? <DSText variant="caption" tone="error">{serverError.message}</DSText> : null;

  if (phase === 'orientation') {
    const { clearanceRequired } = healthScreening(answers);
    return (
      <Frame
        onBack={submitting ? undefined : goBack}
        action={signOutAction}
        footer={
          <View style={{ gap: 10 }}>
            {footerError}
            {clearanceRequired ? (
              <>
                <PrimaryButton title="Já tenho liberação" loading={submitting} onPress={() => submit(answers, true)} />
                <SecondaryButton title="Vou buscar orientação" disabled={submitting} onPress={() => submit(answers, false)} />
              </>
            ) : (
              <PrimaryButton title="Entendi" loading={submitting} onPress={() => submit(answers, false)} />
            )}
          </View>
        }>
        <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: c.feedback.errorSoft, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="health-and-safety" size={30} color={c.feedback.warning} />
        </View>
        <Title title="Antes de começar" />
        <DSText tone="secondary" style={{ fontSize: 15, lineHeight: 22 }}>
          {clearanceRequired
            ? 'Você informou uma restrição médica para atividade física. Antes de começar, procure um médico ou fisioterapeuta para receber a liberação.'
            : 'Pelas suas respostas, vale conversar com um médico ou fisioterapeuta antes de começar ou ao sentir qualquer desconforto.'}
        </DSText>
        <DSText tone="secondary" style={{ fontSize: 15, lineHeight: 22 }}>
          Este questionário não substitui uma avaliação profissional. Os treinos do app são gerais e não são adaptados a
          lesões ou condições de saúde.
        </DSText>
      </Frame>
    );
  }

  const answered = isAnswered(step.id, answers);
  const error = answered ? stepError(step.id, answers, today) : undefined;
  const ok = canContinue(step, answers, today);
  const isLast = index === steps.length - 1;

  return (
    <Frame
      onBack={index > 0 && !submitting ? goBack : undefined}
      action={signOutAction}
      top={
        <View style={{ gap: 10 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <DSText variant="label" tone="brand">
              {step.section}
            </DSText>
            <DSText variant="caption" tone="tertiary" numeric>
              {index + 1} de {steps.length}
            </DSText>
          </View>
          <LinearProgress percent={((index + 1) / steps.length) * 100} height={5} accessibilityLabel={`Pergunta ${index + 1} de ${steps.length}`} />
        </View>
      }
      footer={
        <View style={{ gap: 4 }}>
          {footerError}
          <PrimaryButton title="Continuar" disabled={!ok} loading={submitting && isLast} onPress={() => goNext()} />
          {!step.required && !answered && !submitting ? <TextButton title="Pular" onPress={() => goNext()} style={{ alignSelf: 'center' }} /> : null}
        </View>
      }>
      <Title title={step.title} />
      <DSText tone="secondary" style={{ fontSize: 15, lineHeight: 22, marginTop: -8 }}>
        {step.why}
      </DSText>
      <StepBody id={step.id} answers={answers} set={set} choose={choose} error={error} />
      {serverError?.step === step.id ? <DSText variant="caption" tone="error">{serverError.message}</DSText> : null}
    </Frame>
  );
}
