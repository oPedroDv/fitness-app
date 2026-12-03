import { router, Stack, useLocalSearchParams } from 'expo-router';

import { useArchivePlan, usePlan, useStartSession } from '@/features/training/api';
import { describePlanned } from '@/lib/recording';
import { Body, Button, Card, Empty, ErrorBanner, Loading, Muted, Screen, Section, Title } from '@/ui/components';

export default function PlanDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const plan = usePlan(id);
  const start = useStartSession();
  const archive = useArchivePlan();

  if (plan.isPending) return <Loading />;
  if (plan.isError) return <Screen><ErrorBanner message={plan.error.message} /></Screen>;
  const p = plan.data;

  return (
    <Screen>
      <Stack.Screen options={{ title: p.name ?? 'Plano' }} />
      <Title>{p.name}</Title>
      {p.description ? <Muted>{p.description}</Muted> : null}
      <ErrorBanner message={start.error?.message ?? archive.error?.message} />
      {p.workouts?.length === 0 ? <Empty>Este plano ainda não tem treinos.</Empty> : null}
      {p.workouts?.map((workout) => (
        <Section key={workout.id} title={workout.name ?? ''}>
          <Card>
            {workout.exercises?.length ? (
              workout.exercises.map((item, index) => (
                <Body key={`${item.exerciseId}-${index}`}>
                  {item.exerciseName}
                  <Muted>{describePlanned(item.planned) ? `  ${describePlanned(item.planned)}` : ''}</Muted>
                </Body>
              ))
            ) : (
              <Muted>Sem exercícios.</Muted>
            )}
            <Button
              title={`Iniciar ${workout.name}`}
              loading={start.isPending && start.variables?.workoutId === workout.id}
              onPress={() =>
                start.mutate(
                  { planId: p.id, workoutId: workout.id },
                  { onSuccess: (s) => s.id && router.replace(`/session/${s.id}`) },
                )
              }
            />
          </Card>
        </Section>
      ))}
      <Button title="Editar plano" variant="secondary" onPress={() => router.push(`/plan/edit?id=${p.id}`)} />
      <Button
        title="Arquivar plano"
        variant="link"
        loading={archive.isPending}
        onPress={() => archive.mutate(p.id!, { onSuccess: () => router.back() })}
      />
    </Screen>
  );
}
