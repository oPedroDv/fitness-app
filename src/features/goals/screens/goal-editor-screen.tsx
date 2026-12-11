import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { bannerMessage, fieldError } from '@/api/errors';
import type { Goal, GoalType } from '@/api/types';
import { formatDate, formatValue, parseBrDate, parseDecimal, toBrDate, toInput } from '@/lib/format';
import { useToast } from '@/ui';
import { ChipGroup, DSScreen, DSStackHeader, DSText, Press, PrimaryButton, SecondaryButton, TextField, useConfirm, useDS } from '@/ui/inoveo';
import { fontFamily, radius } from '@/ui/inoveo/tokens';

import { useCloseGoal, useCreateGoal, useGoal, useGoalProgress, useMetrics, useUpdateGoal } from '../api';
import { GoalCard } from '../components/goal-card';
import { GOAL_STATUS, GOAL_TYPE } from '../model/goal';

const TYPES = (Object.keys(GOAL_TYPE) as GoalType[]).map((value) => ({ value, label: GOAL_TYPE[value] }));

/** UC-GO-01..05: criar, editar (só ativo — RN-GO-04), concluir ou abandonar (RN-GO-02). Não há exclusão (RN-GO-03). */
export function GoalEditorScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const existing = useGoal(id ?? '');
  const { c } = useDS();
  if (id && existing.isPending) {
    return (
      <View style={{ flex: 1, backgroundColor: c.background.primary, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={c.brand.primary} />
      </View>
    );
  }
  if (id && existing.data?.status && existing.data.status !== 'ACTIVE') return <ClosedGoal goal={existing.data} />;
  return <Editor id={id} goal={existing.data} />;
}

function Editor({ id, goal }: { id?: string; goal?: Goal }) {
  const { c } = useDS();
  const toast = useToast();
  const confirm = useConfirm();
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
      action === 'complete' ? 'Concluir objetivo?' : 'Abandonar objetivo?',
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

  const failure = bannerMessage(save.error, shown) ?? close.error?.message;
  const label = { fontFamily: fontFamily[600], fontSize: 13, color: c.text.secondary } as const;

  return (
    <DSScreen
      padding={20}
      gap={16}
      bottomInset={40}
      header={
        <DSStackHeader
          icon="close"
          backLabel="Cancelar"
          onBack={() => router.back()}
          title={id ? 'Editar objetivo' : 'Novo objetivo'}
          right={<PrimaryButton size="md" title="Salvar" loading={save.isPending} onPress={submit} style={{ paddingHorizontal: 18 }} />}
        />
      }>
      {id && goal?.target ? (
        <View style={{ backgroundColor: c.surface.primary, borderWidth: 1, borderColor: c.border.subtle, borderRadius: 20, padding: 16, gap: 4 }}>
          <DSText style={label}>Acompanhamento pelas medições</DSText>
          {p?.hasData ? (
            <DSText numeric style={{ fontSize: 14 }}>
              {`Início ${formatValue(p.initial?.value, p.unit)} (${formatDate(p.initial?.measuredAt)}) · Atual ${formatValue(p.current?.value, p.unit)} (${formatDate(p.current?.measuredAt)})`}
            </DSText>
          ) : (
            <DSText tone="secondary" style={{ fontSize: 14 }}>Ainda não há medições desta métrica desde a criação do objetivo.</DSText>
          )}
        </View>
      ) : null}

      <TextField label="Objetivo" value={title} onChangeText={setTitle} placeholder="Ex.: Chegar a 80 kg" error={error('title')} />
      <View style={{ gap: 8 }}>
        <DSText style={label}>Tipo</DSText>
        <ChipGroup options={TYPES} value={type} onChange={setType} />
        {error('type') ? <DSText variant="caption" tone="error">{error('type')}</DSText> : null}
      </View>
      <View style={{ gap: 8 }}>
        <DSText style={label}>Medição acompanhada</DSText>
        <ChipGroup
          options={[{ value: '', label: 'Nenhuma' }, ...(metrics.data ?? []).map((m) => ({ value: m.code!, label: m.name! }))]}
          value={metricCode}
          onChange={setMetricCode}
        />
        {error('target.metricCode') ? <DSText variant="caption" tone="error">{error('target.metricCode')}</DSText> : null}
      </View>
      <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
        {metricCode ? (
          <View style={{ flex: 1, minWidth: 0 }}>
            <TextField
              label={`Valor-alvo (${metric?.unit ?? ''})`}
              value={targetValue}
              onChangeText={setTargetValue}
              keyboardType="decimal-pad"
              placeholder="0"
              hint={p?.hasData ? `Atual: ${formatValue(p.current?.value, p.unit)}` : undefined}
              error={error('target.targetValue') ?? error('target')}
            />
          </View>
        ) : null}
        <View style={{ flex: 1, minWidth: 0 }}>
          <TextField
            label="Prazo (opcional)"
            value={deadline}
            onChangeText={setDeadline}
            placeholder="DD/MM/AAAA"
            keyboardType="numbers-and-punctuation"
            error={error('deadline')}
          />
        </View>
      </View>
      <TextField label="Descrição (opcional)" value={description} onChangeText={setDescription} multiline error={error('description')} />

      {failure ? <DSText variant="caption" tone="error">{failure}</DSText> : null}
      {id ? (
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 8 }}>
          <Press
            onPress={() => closeAs('complete')}
            disabled={close.isPending}
            accessibilityRole="button"
            accessibilityLabel="Concluir objetivo"
            style={{ flex: 1, height: 48, borderRadius: radius.pill, backgroundColor: c.brand.soft, alignItems: 'center', justifyContent: 'center' }}>
            {close.isPending && close.variables === 'complete' ? (
              <ActivityIndicator color={c.brand.primary} />
            ) : (
              <DSText style={{ fontFamily: fontFamily[800], fontSize: 14, color: c.brand.primary }}>Concluir</DSText>
            )}
          </Press>
          <SecondaryButton
            title="Abandonar"
            accessibilityLabel="Abandonar objetivo"
            loading={close.isPending && close.variables === 'abandon'}
            onPress={() => closeAs('abandon')}
            style={{ flex: 1 }}
          />
        </View>
      ) : null}
    </DSScreen>
  );
}

function ClosedGoal({ goal }: { goal: Goal }) {
  return (
    <DSScreen padding={20} gap={16} header={<DSStackHeader onBack={() => router.back()} title="Objetivo" />}>
      <GoalCard goal={goal} static />
      {goal.description ? <DSText style={{ fontSize: 15 }}>{goal.description}</DSText> : null}
      <DSText tone="secondary" style={{ fontSize: 14 }}>
        {`${GOAL_STATUS[goal.status!]}. Objetivos encerrados ficam no histórico e não podem ser editados nem reabertos.`}
      </DSText>
    </DSScreen>
  );
}
