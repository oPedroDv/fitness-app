import { router } from 'expo-router';

import { useCurrentSession, usePlans, useSessionHistory, useStartSession } from '@/features/training/api';
import { formatDate, formatDuration } from '@/lib/format';
import { Body, Button, Card, Empty, ErrorBanner, Muted, Screen, Section } from '@/ui/components';

export default function TrainingTab() {
  const current = useCurrentSession();
  const plans = usePlans();
  const history = useSessionHistory();
  const start = useStartSession();
  const session = current.data;

  return (
    <Screen
      refreshing={plans.isRefetching || history.isRefetching}
      onRefresh={() => Promise.all([current.refetch(), plans.refetch(), history.refetch()])}>
      {session ? (
        <Card onPress={() => router.push(`/session/${session.id}`)} label="Continuar sessão em andamento">
          <Body style={{ fontWeight: '600' }}>Sessão em andamento</Body>
          <Muted>{session.workoutName ?? 'Treino livre'}</Muted>
        </Card>
      ) : (
        <Button
          title="Iniciar treino livre"
          loading={start.isPending}
          onPress={() => start.mutate({}, { onSuccess: (s) => s.id && router.push(`/session/${s.id}`) })}
        />
      )}
      <ErrorBanner message={start.error?.message} />

      <Section title="Planos" action={<Button title="Novo plano" variant="link" onPress={() => router.push('/plan/edit')} />}>
        <ErrorBanner message={plans.error?.message} />
        {plans.data?.items?.length === 0 ? <Empty>Monte seu primeiro plano de treino.</Empty> : null}
        {plans.data?.items?.map((plan) => (
          <Card key={plan.id} onPress={() => router.push(`/plan/${plan.id}`)} label={`Plano ${plan.name}`}>
            <Body style={{ fontWeight: '600' }}>{plan.name}</Body>
            <Muted>{plan.workoutCount} treino(s)</Muted>
          </Card>
        ))}
      </Section>

      <Section title="Histórico">
        <ErrorBanner message={history.error?.message} />
        {history.data?.items?.length === 0 ? <Empty>Nenhuma sessão concluída ainda.</Empty> : null}
        {history.data?.items?.map((s) => (
          <Card key={s.id} onPress={() => router.push(`/session/${s.id}`)} label={`Sessão de ${formatDate(s.startedAt)}`}>
            <Body>{s.workoutName ?? 'Treino livre'}</Body>
            <Muted>
              {formatDate(s.startedAt)} · {formatDuration(s.durationSeconds)} · {s.exerciseCount} exercício(s)
              {s.correctedAt ? ' · corrigida' : ''}
            </Muted>
          </Card>
        ))}
      </Section>
    </Screen>
  );
}
