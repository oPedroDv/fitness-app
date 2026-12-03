import { router } from 'expo-router';

import { useAccount } from '@/features/account/api';
import { useDailyMeals } from '@/features/diary/api';
import { GoalCard } from '@/features/goals/goal-card';
import { useGoals } from '@/features/goals/api';
import { useCurrentSession, useStartSession } from '@/features/training/api';
import { formatDuration, formatNumber, localDate } from '@/lib/format';
import { Body, Button, Card, Empty, ErrorBanner, Muted, Row, Screen, Section, Title } from '@/ui/components';

export default function Home() {
  const account = useAccount();
  const current = useCurrentSession();
  const goals = useGoals(['ACTIVE']);
  const today = useDailyMeals(localDate());
  const start = useStartSession();

  const refreshing = account.isRefetching || current.isRefetching || goals.isRefetching || today.isRefetching;
  const refresh = () => Promise.all([account.refetch(), current.refetch(), goals.refetch(), today.refetch()]);

  const session = current.data;
  const startFree = () =>
    start.mutate({}, { onSuccess: (created) => created.id && router.push(`/session/${created.id}`) });

  return (
    <Screen refreshing={refreshing} onRefresh={refresh}>
      <Title>Olá{account.data?.displayName ? `, ${account.data.displayName}` : ''}</Title>

      {session ? (
        <Card onPress={() => router.push(`/session/${session.id}`)} label="Continuar sessão em andamento">
          <Body style={{ fontWeight: '600' }}>Sessão em andamento</Body>
          <Muted>
            {session.workoutName ?? 'Treino livre'} · desde{' '}
            {formatDuration(Math.max(0, (Date.now() - new Date(session.startedAt!).getTime()) / 1000))}
          </Muted>
          <Button title="Continuar" onPress={() => router.push(`/session/${session.id}`)} />
        </Card>
      ) : (
        <Row>
          <Button title="Iniciar treino livre" onPress={startFree} loading={start.isPending} />
          <Button title="Ver planos" variant="secondary" onPress={() => router.push('/training')} />
        </Row>
      )}
      <ErrorBanner message={start.error?.message} />

      <Section title="Hoje">
        <Card onPress={() => router.push('/diary')} label="Abrir diário de hoje">
          <Body>
            {today.data?.meals?.length
              ? `${today.data.meals.length} refeição(ões) · ${formatNumber(today.data.energyKcal?.total)} kcal informadas`
              : 'Nenhuma refeição registrada hoje.'}
          </Body>
        </Card>
      </Section>

      <Section
        title="Objetivos ativos"
        action={<Button title="Novo" variant="link" onPress={() => router.push('/goal/edit')} />}>
        {goals.isError ? <ErrorBanner message={goals.error.message} /> : null}
        {goals.data?.items?.length ? (
          goals.data.items.map((goal) => <GoalCard key={goal.id} goal={goal} />)
        ) : goals.isSuccess ? (
          <Empty>Defina um objetivo para acompanhar sua evolução.</Empty>
        ) : null}
      </Section>
    </Screen>
  );
}
