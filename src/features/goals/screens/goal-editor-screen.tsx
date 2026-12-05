import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { bannerMessage, fieldError } from '@/api/errors';
import type { Goal, GoalType } from '@/api/types';
import { formatDate, formatValue, parseBrDate, parseDecimal, toBrDate, toInput } from '@/lib/format';
import { Button, Card, ChipGroup, confirm, Eyebrow, FieldError, Loading, Muted, Screen, StackHeader, T, TextField, useToast } from '@/ui';

import { useCloseGoal, useCreateGoal, useGoal, useGoalProgress, useMetrics, useUpdateGoal } from '../api';
import { GoalCard } from '../components/goal-card';
import { GOAL_STATUS, GOAL_TYPE } from '../model/goal';

const TYPES = (Object.keys(GOAL_TYPE) as GoalType[]).map((value) => ({ value, label: GOAL_TYPE[value] }));

/** UC-GO-01..05: criar, editar (só ativo — RN-GO-04), concluir ou abandonar (RN-GO-02). Não há exclusão (RN-GO-03). */
export function GoalEditorScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const existing = useGoal(id ?? '');
  if (id && existing.isPending) return <Loading />;
  if (id && existing.data?.status && existing.data.status !== 'ACTIVE') return <ClosedGoal goal={existing.data} />;
  return <Editor id={id} goal={existing.data} />;
}

function Editor({ id, goal }: { id?: string; goal?: Goal }) {
  const toast = useToast();
  const metrics = useMetrics();
  const progress = useGoalProgress(id ?? '', !!id && !!goal?.target);
  const create = useCreateGoal();
  const update = useUpdateGoal(id ?? '');
  const close = useCloseGoal(id ?? '');
  const save = id ? update : create;
  const [type, setType] = useState<GoalType | undefined>(goal?.type);
  const [title, setTitle] = useState(goal?.title ?? '');
  const [description, setDescription] = useState(goal?.description ?? '');
  const [deadline, setDeadline] = useState(toBrDate(goal?.deadline));
  const [metricCode, setMetricCode] = useState(goal?.target?.metricCode ?? '');
  const [targetValue, setTargetValue] = useState(toInput(goal?.target?.targetValue));
  const [localErrors, setLocalErrors] = useState<Record<string, string>>({});

  const metric = metrics.data?.find((m) => m.code === metricCode);
  const submit = () => {
    const date = parseBrDate(deadline);
    const value = parseDecimal(targetValue);
    const errors: Record<string, string> = {};
    if (date.invalid) errors.deadline = 'Use o formato DD/MM/AAAA.';
    if (value.invalid) errors['target.targetValue'] = 'Informe um número, como 70 ou 70,5.';
    setLocalErrors(errors);
    if (Object.keys(errors).length) return;
    save.mutate(
      {
        type,
        title: title.trim(),
        description: description.trim() || undefined,
        deadline: date.value,
        target: metricCode ? { metricCode, targetValue: value.value } : undefined,
      },
      {
        onSuccess: () => {
          toast('Objetivo salvo');
          router.back();
        },
      },
    );
  };
  const closeAs = async (action: 'complete' | 'abandon') => {
    const ok = await confirm(
      action === 'complete' ? 'Concluir objetivo' : 'Abandonar objetivo',
      'Objetivos encerrados ficam no histórico e não podem ser editados nem reabertos.',
      action === 'complete' ? 'Concluir' : 'Abandonar',
    );
    if (ok) {
      close.mutate(action, {
        onSuccess: () => {
          toast(action === 'complete' ? 'Objetivo concluído' : 'Objetivo abandonado');
          router.back();
        },
      });
    }
  };

  const error = (field: string) => localErrors[field] ?? fieldError(save.error, field);
  const shown = ['type', 'title', 'description', 'deadline', 'target.metricCode', 'target.targetValue', 'target'];
  const p = progress.data;

  return (
    <Screen
      gap={16}
      header={
        <StackHeader
          title={id ? 'Editar objetivo' : 'Novo objetivo'}
          back="‹ Cancelar"
          onBack={() => router.back()}
          action="Salvar"
          onAction={submit}
          actionDisabled={save.isPending}
        />
      }>
      {id && goal?.target ? (
        <Card gap={6}>
          <Eyebrow>Acompanhamento pelas medições</Eyebrow>
          {p?.hasData ? (
            <T variant="bodySm" numeric>
              Início {formatValue(p.initial?.value, p.unit)} ({formatDate(p.initial?.measuredAt)}) · Atual{' '}
              {formatValue(p.current?.value, p.unit)} ({formatDate(p.current?.measuredAt)})
            </T>
          ) : (
            <Muted>Ainda não há medições desta métrica desde a criação do objetivo.</Muted>
          )}
        </Card>
      ) : null}

      <View style={{ gap: 6 }}>
        <T variant="label" color="muted">Tipo</T>
        <ChipGroup options={TYPES} value={type} onChange={setType} />
        <FieldError message={error('type')} />
      </View>
      <TextField label="Objetivo" value={title} onChangeText={setTitle} placeholder="Ex.: Chegar a 75 kg" error={error('title')} />
      <TextField label="Descrição (opcional)" value={description} onChangeText={setDescription} multiline error={error('description')} />

      <View style={{ gap: 6 }}>
        <T variant="label" color="muted">Meta medida por (opcional)</T>
        <ChipGroup
          options={[{ value: '', label: 'Sem meta' }, ...(metrics.data ?? []).map((m) => ({ value: m.code!, label: m.name! }))]}
          value={metricCode}
          onChange={setMetricCode}
        />
        <FieldError message={error('target.metricCode')} />
      </View>
      {metricCode ? (
        <TextField
          label={`Meta (${metric?.unit ?? ''})`}
          value={targetValue}
          onChangeText={setTargetValue}
          keyboardType="decimal-pad"
          hint="Início e atual vêm das medições registradas a partir da criação do objetivo."
          error={error('target.targetValue') ?? error('target')}
        />
      ) : null}
      <TextField
        label="Prazo (opcional)"
        value={deadline}
        onChangeText={setDeadline}
        placeholder="DD/MM/AAAA"
        keyboardType="numbers-and-punctuation"
        error={error('deadline')}
      />

      <FieldError message={bannerMessage(save.error, shown) ?? close.error?.message} />
      <Button title="Salvar objetivo" onPress={submit} loading={save.isPending} />
      {id ? (
        <>
          <Button title="Marcar como concluído" variant="secondary" onPress={() => closeAs('complete')} loading={close.isPending && close.variables === 'complete'} />
          <Button title="Abandonar objetivo" variant="danger" onPress={() => closeAs('abandon')} />
        </>
      ) : null}
    </Screen>
  );
}

function ClosedGoal({ goal }: { goal: Goal }) {
  return (
    <Screen gap={16} header={<StackHeader title="Objetivo" onBack={() => router.back()} />}>
      <GoalCard goal={goal} static />
      {goal.description ? <T>{goal.description}</T> : null}
      <Muted>
        {GOAL_STATUS[goal.status!]}. Objetivos encerrados ficam no histórico e não podem ser editados nem reabertos.
      </Muted>
    </Screen>
  );
}
