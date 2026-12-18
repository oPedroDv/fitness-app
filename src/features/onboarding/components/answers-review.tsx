import { useMemo, useState } from 'react';
import { View } from 'react-native';

import { ApiError, messageOf } from '@/api/errors';
import type { Onboarding } from '@/api/types';
import { localDate } from '@/lib/format';
import { useToast } from '@/ui';
import { Card, DSText, Icon, PrimaryButton, Press, SecondaryButton, useConfirm, useDS } from '@/ui/inoveo';

import { useSaveOnboarding } from '../api';
import { answerLabel, fromResponse, stepOfField, toRequest } from '../model/mapping';
import { canContinue, isAnswered, STEPS, stepError, visibleSteps, type Answers, type StepId } from '../model/questions';
import { Frame, Title } from './frame';
import { StepBody } from './step-body';

const SECTIONS = [...new Set(STEPS.map((s) => s.section))];

/**
 * Respostas do onboarding em Conta (OB-01): editáveis uma a uma, sem refazer o fluxo. O peso não aparece: é uma
 * medição, registrada em Progresso (PD-18). Com restrição médica, a liberação é confirmada aqui (OB-08).
 */
export function AnswersReview({ saved, onClose }: { saved: Onboarding; onClose: () => void }) {
  const { c } = useDS();
  const toast = useToast();
  const confirm = useConfirm();
  const save = useSaveOnboarding();
  const initial = useMemo(() => fromResponse(saved), [saved]);
  const [answers, setAnswers] = useState<Answers>(initial);
  const [editing, setEditing] = useState<StepId | null>(null);
  const [serverError, setServerError] = useState<{ step?: StepId; message: string }>();
  const today = localDate();
  const steps = visibleSteps(answers).filter((s) => s.id !== 'weight');
  const dirty = JSON.stringify(answers) !== JSON.stringify(initial);
  const set = (patch: Partial<Answers>) => setAnswers((a) => ({ ...a, ...patch }));

  const submit = (clearanceConfirmed: boolean, onSaved: (result: Onboarding) => void) => {
    setServerError(undefined);
    save.mutate(toRequest(answers, clearanceConfirmed), {
      onSuccess: onSaved,
      onError: (error) => {
        const field = error instanceof ApiError ? Object.keys(error.fieldErrors)[0] : undefined;
        const step = field ? stepOfField(field, steps) : undefined;
        setServerError({ step, message: messageOf(error) ?? '' });
        if (step) setEditing(step);
      },
    });
  };

  // A confirmação anterior continua valendo enquanto a restrição continuar declarada.
  const keepClearance = saved.medicalClearanceConfirmed === true;
  const saveChanges = () =>
    submit(keepClearance, (result) => {
      toast(result.awaitingMedicalClearance ? 'Respostas salvas. Confirme a liberação quando a tiver.' : 'Respostas salvas');
      onClose();
    });
  const confirmClearance = () => submit(true, () => toast('Liberação confirmada'));

  if (editing) {
    const step = STEPS.find((s) => s.id === editing)!;
    const error = isAnswered(step.id, answers) ? stepError(step.id, answers, today) : undefined;
    return (
      <Frame
        onBack={() => setEditing(null)}
        top={
          <DSText variant="overline" tone="brand">
            {step.section}
          </DSText>
        }
        footer={<PrimaryButton title="Concluir" disabled={!canContinue(step, answers, today)} onPress={() => setEditing(null)} />}>
        <Title title={step.title} />
        <DSText variant="text" tone="secondary" style={{ marginTop: -8 }}>
          {step.why}
        </DSText>
        <StepBody id={step.id} answers={answers} set={set} choose={(patch) => set(patch)} error={error} />
        {serverError?.step === step.id ? <DSText variant="meta" tone="error">{serverError.message}</DSText> : null}
      </Frame>
    );
  }

  const back = async () => {
    if (!dirty || (await confirm('Descartar alterações?', 'As respostas alteradas não serão salvas.', 'Descartar'))) onClose();
  };

  return (
    <Frame
      onBack={back}
      footer={
        <View style={{ gap: 8 }}>
          {serverError && !serverError.step ? <DSText variant="meta" tone="error">{serverError.message}</DSText> : null}
          <PrimaryButton title="Salvar alterações" disabled={!dirty} loading={save.isPending} onPress={saveChanges} />
        </View>
      }>
      <Title title="Questionário inicial" />
      <DSText variant="text" tone="secondary" style={{ marginTop: -8 }}>
        Objetivo, tempo, local e saúde escolhem o treino sugerido; as outras ficam no seu perfil. Toque em uma para mudar.
      </DSText>

      {saved.awaitingMedicalClearance ? (
        <View style={{ gap: 12, padding: 16, borderRadius: 20, backgroundColor: c.feedback.errorSoft }}>
          <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
            <Icon name="health-and-safety" size={22} color={c.feedback.warning} />
            <DSText variant="cardTitle" style={{ flex: 1 }}>
              Liberação profissional pendente
            </DSText>
          </View>
          <DSText variant="text" tone="secondary">
            Você informou uma restrição médica para atividade física. Quando um médico ou fisioterapeuta liberar, confirme
            aqui para receber o treino sugerido.
          </DSText>
          <SecondaryButton title="Já tenho liberação" loading={save.isPending} onPress={confirmClearance} />
        </View>
      ) : null}

      {SECTIONS.map((section) => {
        const rows = steps.filter((s) => s.section === section);
        if (rows.length === 0) return null;
        return (
          <View key={section} style={{ gap: 8 }}>
            <DSText variant="overline" tone="brand">
              {section}
            </DSText>
            <Card level="list">
              {rows.map((s, i) => {
                const label = answerLabel(s.id, answers);
                return (
                  <Press
                    key={s.id}
                    onPress={() => setEditing(s.id)}
                    pressedScale={1}
                    accessibilityRole="button"
                    accessibilityLabel={`${s.title} ${label ?? 'Não respondida'}`}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 12,
                      paddingHorizontal: 16,
                      paddingVertical: 12,
                      borderTopWidth: i === 0 ? 0 : 1,
                      borderTopColor: c.border.subtle,
                    }}>
                    <View style={{ flex: 1, gap: 2 }}>
                      <DSText variant="meta">{s.title}</DSText>
                      <DSText variant="text" tone={label ? 'primary' : 'secondary'}>
                        {label ?? 'Não respondida'}
                      </DSText>
                    </View>
                    <Icon name="chevron-right" size={22} color={c.text.secondary} />
                  </Press>
                );
              })}
            </Card>
          </View>
        );
      })}
    </Frame>
  );
}
