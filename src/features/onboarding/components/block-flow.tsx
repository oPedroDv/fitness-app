import { useRef, useState } from 'react';
import { View } from 'react-native';

import { ApiError, messageOf } from '@/api/errors';
import type { Onboarding } from '@/api/types';
import { useRecordMeasurement } from '@/features/progress';
import { localDate, parseDecimal } from '@/lib/format';
import { DSText, Icon, LinearProgress, PrimaryButton, TextButton, useConfirm, useDS } from '@/ui/inoveo';

import { useSaveOnboarding } from '../api';
import { fromResponse, stepOfField, toRequest } from '../model/mapping';
import { BLOCK_ORDER, BLOCKS, blockSteps, canContinue, isAnswered, stepError, type Answers, type Block, type StepId } from '../model/questions';
import { Frame, Title } from './frame';
import { StepBody } from './step-body';

const AUTO_ADVANCE_DELAY = 220;

/** Próximo bloco pendente depois de `block`, na ordem do app (ou o primeiro pendente). */
function nextPending(pending: readonly Block[], block: Block): Block | undefined {
  const after = BLOCK_ORDER.slice(BLOCK_ORDER.indexOf(block) + 1).find((b) => pending.includes(b));
  return after ?? BLOCK_ORDER.find((b) => pending.includes(b));
}

/**
 * Um bloco da etapa 2 (ADR 0025 do backend, OE-04): perguntas opcionais, cada uma com "Pular". No fim, reenvia todas
 * as respostas com o bloco concluído (o `PUT` substitui tudo); o peso vai como medição (PD-18).
 */
export function BlockFlow({
  saved,
  block,
  onNext,
  onClose,
}: {
  saved: Onboarding;
  block: Block;
  onNext: (block: Block) => void;
  onClose: () => void;
}) {
  const { c } = useDS();
  const confirm = useConfirm();
  const save = useSaveOnboarding();
  const recordWeight = useRecordMeasurement();
  const [initial] = useState(() => fromResponse(saved));
  const [answers, setAnswers] = useState<Answers>(initial);
  const [stepId, setStepId] = useState<StepId>(() => blockSteps(block, initial)[0].id);
  const [serverError, setServerError] = useState<{ step?: StepId; message: string }>();
  const [result, setResult] = useState<{ next?: Block; remaining: number; weightFailed: boolean }>();
  const advancing = useRef(false);
  const today = localDate();

  const steps = blockSteps(block, answers);
  const index = Math.max(0, steps.findIndex((s) => s.id === stepId));
  const step = steps[index];
  const dirty = JSON.stringify(answers) !== JSON.stringify(initial);

  const submit = async (a: Answers) => {
    setServerError(undefined);
    let updated: Onboarding;
    try {
      updated = await save.mutateAsync(toRequest(a, saved.medicalClearanceConfirmed === true, [block]));
    } catch (error) {
      const field = error instanceof ApiError ? Object.keys(error.fieldErrors)[0] : undefined;
      const target = field ? stepOfField(field, blockSteps(block, a)) : undefined;
      setServerError({ step: target, message: messageOf(error) ?? '' });
      if (target) setStepId(target);
      return;
    }
    const kg = parseDecimal(a.weight).value;
    let weightFailed = false;
    if (kg !== undefined) {
      await recordWeight.mutateAsync({ metricCode: 'BODY_WEIGHT', value: kg }).catch(() => (weightFailed = true));
    }
    const pending = updated.pendingBlocks ?? [];
    setResult({ next: nextPending(pending, block), remaining: pending.length, weightFailed });
  };

  const goNext = (a: Answers = answers) => {
    const list = blockSteps(block, a);
    const i = list.findIndex((s) => s.id === stepId);
    if (i < list.length - 1) setStepId(list[i + 1].id);
    else void submit(a);
  };

  const leave = async () => {
    if (!dirty || (await confirm('Sair sem salvar?', 'As respostas deste bloco não serão salvas.', 'Sair'))) onClose();
  };

  const goBack = () => {
    setServerError(undefined);
    if (index > 0) setStepId(steps[index - 1].id);
    else void leave();
  };

  const set = (patch: Partial<Answers>) => setAnswers((a) => ({ ...a, ...patch }));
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

  if (result) {
    const next = result.next;
    return (
      <Frame
        footer={
          <View style={{ gap: 4 }}>
            {next ? <PrimaryButton title={`Continuar: ${BLOCKS[next].title}`} onPress={() => onNext(next)} /> : <PrimaryButton title="Voltar ao Início" onPress={onClose} />}
            {next ? <TextButton title="Agora não" onPress={onClose} style={{ alignSelf: 'center' }} /> : null}
          </View>
        }>
        <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: c.brand.soft, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="check" size={30} color={c.brand.primary} />
        </View>
        <Title title={next ? 'Respostas salvas' : 'Perfil completo'} />
        <DSText tone="secondary" style={{ fontSize: 15, lineHeight: 22 }}>
          {next
            ? `${result.remaining === 1 ? 'Falta só mais um bloco' : `Faltam ${result.remaining} blocos`}. Você pode continuar agora ou depois, pelo Início.`
            : 'Obrigado! Você pode rever ou mudar as respostas quando quiser em Conta → Questionário inicial.'}
        </DSText>
        {result.weightFailed ? (
          <DSText variant="caption" tone="error">
            Não foi possível salvar o seu peso agora. Você pode registrá-lo em Progresso.
          </DSText>
        ) : null}
      </Frame>
    );
  }

  const answered = isAnswered(step.id, answers);
  const error = answered ? stepError(step.id, answers, today) : undefined;
  const isLast = index === steps.length - 1;
  const footerError = serverError && serverError.step !== step.id ? <DSText variant="caption" tone="error">{serverError.message}</DSText> : null;

  return (
    <Frame
      onBack={save.isPending ? undefined : goBack}
      top={
        <View style={{ gap: 10 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <DSText variant="label" tone="brand">
              {BLOCKS[block].title}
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
          <PrimaryButton title={isLast ? 'Concluir' : 'Continuar'} disabled={!canContinue(step, answers, today)} loading={save.isPending} onPress={() => goNext()} />
          {!answered && !save.isPending ? <TextButton title="Pular" onPress={() => goNext()} style={{ alignSelf: 'center' }} /> : null}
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
