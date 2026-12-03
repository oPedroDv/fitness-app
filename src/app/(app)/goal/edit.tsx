import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';

import { bannerMessage, fieldError } from '@/api/errors';
import type { GoalType } from '@/api/types';
import { useCreateGoal, useGoal, useMetrics, useUpdateGoal } from '@/features/goals/api';
import { parseBrDate, parseDecimal, toBrDate, toInput } from '@/lib/format';
import { GOAL_TYPE, options } from '@/lib/labels';
import { Button, Choice, ErrorBanner, Loading, Muted, Screen, TextField } from '@/ui/components';

/** UC-GO-01/02: criar ou editar objetivo, com meta mensurável opcional. */
export default function GoalEditor() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const existing = useGoal(id ?? '');
  const metrics = useMetrics();
  const create = useCreateGoal();
  const update = useUpdateGoal(id ?? '');
  const save = id ? update : create;
  const [type, setType] = useState<GoalType | undefined>();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [deadline, setDeadline] = useState('');
  const [metricCode, setMetricCode] = useState('');
  const [targetValue, setTargetValue] = useState('');
  const [localErrors, setLocalErrors] = useState<Record<string, string>>({});
  const loaded = useRef(false);

  useEffect(() => {
    const g = existing.data;
    if (!id || !g || loaded.current) return;
    loaded.current = true;
    setType(g.type);
    setTitle(g.title ?? '');
    setDescription(g.description ?? '');
    setDeadline(toBrDate(g.deadline));
    setMetricCode(g.target?.metricCode ?? '');
    setTargetValue(toInput(g.target?.targetValue));
  }, [id, existing.data]);

  if (id && existing.isPending) return <Loading />;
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
      { onSuccess: (goal) => (id ? router.back() : router.replace(`/goal/${goal.id}`)) },
    );
  };
  const error = (field: string) => localErrors[field] ?? fieldError(save.error, field);
  const fields = ['type', 'title', 'description', 'deadline', 'target.metricCode', 'target.targetValue', 'target'];

  return (
    <Screen>
      <Choice label="Tipo" options={options(GOAL_TYPE)} value={type} onChange={setType} error={error('type')} />
      <TextField label="Título" value={title} onChangeText={setTitle} placeholder="Ex.: Correr 5 km sem parar" error={error('title')} />
      <TextField label="Descrição (opcional)" value={description} onChangeText={setDescription} multiline error={error('description')} />
      <TextField label="Prazo (opcional)" value={deadline} onChangeText={setDeadline} placeholder="DD/MM/AAAA" keyboardType="numbers-and-punctuation" error={error('deadline')} />
      <Choice
        label="Meta mensurável (opcional)"
        options={[{ value: '', label: 'Sem meta' }, ...(metrics.data ?? []).map((m) => ({ value: m.code!, label: m.name! }))]}
        value={metricCode}
        onChange={setMetricCode}
        error={error('target.metricCode')}
      />
      {metricCode ? (
        <>
          <TextField
            label={`Valor-alvo (${metric?.unit ?? ''})`}
            value={targetValue}
            onChangeText={setTargetValue}
            keyboardType="decimal-pad"
            error={error('target.targetValue') ?? error('target')}
          />
          <Muted>O acompanhamento usa as medições registradas a partir da criação do objetivo.</Muted>
        </>
      ) : null}
      <ErrorBanner message={bannerMessage(save.error, fields)} />
      <Button title="Salvar objetivo" onPress={submit} loading={save.isPending} />
    </Screen>
  );
}
