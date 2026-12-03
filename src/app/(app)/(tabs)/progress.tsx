import { router } from 'expo-router';
import { useState } from 'react';

import { bannerMessage, fieldError } from '@/api/errors';
import { useGoals, useMetrics } from '@/features/goals/api';
import { GoalCard } from '@/features/goals/goal-card';
import { useDeleteMeasurement, useEvolution, useMeasurements, useRecordMeasurement } from '@/features/progress/api';
import { EvolutionChart } from '@/features/progress/evolution-chart';
import { formatChange, formatDate, formatValue, parseDecimal } from '@/lib/format';
import { Body, Button, Card, Choice, Empty, ErrorBanner, Muted, Row, Screen, Section, TextField } from '@/ui/components';
import { confirm } from '@/ui/confirm';

export default function ProgressTab() {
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
    record.mutate({ metricCode, value: parsed.value }, { onSuccess: () => setValue('') });
  };
  const e = evolution.data;

  return (
    <Screen
      refreshing={evolution.isRefetching || goals.isRefetching}
      onRefresh={() => Promise.all([evolution.refetch(), history.refetch(), goals.refetch()])}>
      <Section title="Medições">
        <Choice
          options={(metrics.data ?? []).map((m) => ({ value: m.code!, label: m.name! }))}
          value={metricCode}
          onChange={setMetricCode}
        />
        <ErrorBanner message={metrics.error?.message ?? evolution.error?.message} />
        <Card>
          {e?.points?.length ? (
            <>
              <Body style={{ fontSize: 22, fontWeight: '700' }}>{formatValue(e.last?.value, e.unit)}</Body>
              <Muted>
                Variação desde {formatDate(e.first?.measuredAt)}: {formatChange(e.absoluteChange, e.unit)}
              </Muted>
              <EvolutionChart evolution={e} />
            </>
          ) : (
            <Empty>Nenhuma medição de {metric?.name?.toLowerCase() ?? 'métrica'} ainda.</Empty>
          )}
        </Card>
        <Row>
          <TextField
            label={`Nova medição (${metric?.unit ?? ''})`}
            value={value}
            onChangeText={setValue}
            keyboardType="decimal-pad"
            error={localError ?? fieldError(record.error, 'value')}
            style={{ minWidth: 160 }}
          />
        </Row>
        <ErrorBanner message={bannerMessage(record.error, ['value'])} />
        <Button title="Registrar agora" onPress={submit} loading={record.isPending} />
        {history.data?.items?.slice(0, 10).map((m) => (
          <Card key={m.id}>
            <Row>
              <Body>
                {formatValue(m.value, m.unit)} <Muted>· {formatDate(m.measuredAt)}</Muted>
              </Body>
              <Button
                title="Excluir"
                variant="link"
                onPress={async () => (await confirm('Excluir medição', 'A medição sairá do histórico e da evolução.', 'Excluir')) && remove.mutate(m.id!)}
              />
            </Row>
          </Card>
        ))}
      </Section>

      <Section title="Objetivos" action={<Button title="Novo" variant="link" onPress={() => router.push('/goal/edit')} />}>
        <ErrorBanner message={goals.error?.message} />
        {goals.data?.items?.length === 0 ? <Empty>Nenhum objetivo ativo.</Empty> : null}
        {goals.data?.items?.map((goal) => <GoalCard key={goal.id} goal={goal} />)}
        {closedGoals.data?.items?.length ? <Muted>Encerrados</Muted> : null}
        {closedGoals.data?.items?.map((goal) => <GoalCard key={goal.id} goal={goal} />)}
      </Section>
    </Screen>
  );
}
