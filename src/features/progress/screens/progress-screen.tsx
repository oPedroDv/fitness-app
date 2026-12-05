import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { bannerMessage, fieldError } from '@/api/errors';
import { GoalCard, useGoals, useMetrics } from '@/features/goals';
import { formatChange, formatDate, formatNumber, parseDecimal } from '@/lib/format';
import {
  Button,
  Card,
  ChipGroup,
  confirm,
  Empty,
  Eyebrow,
  FieldError,
  H1,
  LineChart,
  ListRow,
  Muted,
  Screen,
  Section,
  T,
  TextButton,
  TextField,
  useToast,
} from '@/ui';

import { useDeleteMeasurement, useEvolution, useMeasurements, useRecordMeasurement } from '../api';

const shortDate = (iso?: string) =>
  iso ? new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) : '';

/** Aba Progresso: medições do catálogo com evolução (UC-PG-01..03) e objetivos (UC-PG-04). */
export function ProgressScreen() {
  const toast = useToast();
  const metrics = useMetrics();
  const [metricCode, setMetricCode] = useState('BODY_WEIGHT');
  const metric = metrics.data?.find((m) => m.code === metricCode);
  const evolution = useEvolution(metricCode);
  const history = useMeasurements(metricCode);
  const goals = useGoals(['ACTIVE']);
  const closedGoals = useGoals(['COMPLETED', 'ABANDONED']);
  const record = useRecordMeasurement();
  const remove = useDeleteMeasurement();
  const [value, setValue] = useState('');
  const [localError, setLocalError] = useState<string>();

  const submit = () => {
    const parsed = parseDecimal(value);
    if (parsed.invalid || parsed.value === undefined) {
      setLocalError('Informe um número, como 72,5.');
      return;
    }
    setLocalError(undefined);
    record.mutate(
      { metricCode, value: parsed.value },
      {
        onSuccess: () => {
          setValue('');
          toast('Medição registrada');
        },
      },
    );
  };

  const e = evolution.data;
  const points = e?.points ?? [];
  const unit = e?.unit ?? metric?.unit ?? '';

  return (
    <Screen
      refreshing={evolution.isRefetching || goals.isRefetching}
      onRefresh={() => Promise.all([evolution.refetch(), history.refetch(), goals.refetch(), closedGoals.refetch()])}>
      <H1>Progresso</H1>

      <ChipGroup scroll options={(metrics.data ?? []).map((m) => ({ value: m.code!, label: m.name! }))} value={metricCode} onChange={setMetricCode} />
      <FieldError message={metrics.error?.message ?? evolution.error?.message} />

      <Card gap={4}>
        <Eyebrow>
          {metric?.name ?? 'Medição'}
          {e?.last?.measuredAt ? ` · ${formatDate(e.last.measuredAt)}` : ''}
        </Eyebrow>
        {points.length ? (
          <>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
              <T variant="display" numeric>{formatNumber(e?.last?.value)}</T>
              <T variant="h2" size={20} color="muted">{unit}</T>
            </View>
            {points.length > 1 ? (
              <Muted numeric>
                {formatChange(e?.absoluteChange, unit)} desde {formatDate(e?.first?.measuredAt)}
              </Muted>
            ) : null}
            {points.length > 1 ? (
              <LineChart
                values={points.map((pt) => pt.value ?? 0)}
                firstLabel={shortDate(points[0].measuredAt)}
                lastLabel={shortDate(points[points.length - 1].measuredAt)}
                accessibilityLabel={`Evolução de ${metric?.name ?? 'medição'}: de ${formatNumber(points[0].value)} a ${formatNumber(points[points.length - 1].value)} ${unit}`}
              />
            ) : null}
          </>
        ) : (
          <Empty>Nenhuma medição de {metric?.name?.toLowerCase() ?? 'métrica'} ainda.</Empty>
        )}

        <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
          <View style={{ flex: 1 }}>
            <TextField
              value={value}
              onChangeText={setValue}
              keyboardType="decimal-pad"
              placeholder={`Nova medição (${unit})`}
              accessibilityLabel={`Nova medição de ${metric?.name ?? ''} em ${unit}`}
              background="bg"
              height={48}
              onSubmitEditing={submit}
            />
          </View>
          <Button title="Registrar" height="sm" onPress={submit} loading={record.isPending} style={{ paddingHorizontal: 18 }} />
        </View>
        <FieldError message={localError ?? fieldError(record.error, 'value') ?? bannerMessage(record.error, ['value'])} />

        {(history.data?.items ?? []).slice(0, 4).map((m) => (
          <ListRow key={m.id} style={{ paddingVertical: 4 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <T variant="bodySm" numeric>
                <T variant="bodySm" weight="semibold" numeric>{formatNumber(m.value)} {m.unit}</T>
                <T variant="bodySm" color="muted"> · {formatDate(m.measuredAt)}</T>
              </T>
              <TextButton
                title="Excluir"
                tone="muted"
                accessibilityLabel={`Excluir medição de ${formatDate(m.measuredAt)}`}
                onPress={async () => {
                  if (await confirm('Excluir medição', 'A medição sairá do histórico e da evolução.', 'Excluir')) remove.mutate(m.id!);
                }}
              />
            </View>
          </ListRow>
        ))}
      </Card>

      <Section title="Objetivos" action="+ Novo objetivo" onAction={() => router.push('/goal/edit')}>
        <FieldError message={goals.error?.message} />
        {goals.data?.items?.length === 0 ? <Empty>Nenhum objetivo ativo.</Empty> : null}
        {goals.data?.items?.map((goal) => <GoalCard key={goal.id} goal={goal} />)}
        {closedGoals.data?.items?.length ? <Eyebrow style={{ marginTop: 4 }}>Encerrados</Eyebrow> : null}
        {closedGoals.data?.items?.map((goal) => <GoalCard key={goal.id} goal={goal} />)}
      </Section>
    </Screen>
  );
}
