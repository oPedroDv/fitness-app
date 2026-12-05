import { router } from 'expo-router';
import { View } from 'react-native';

import type { PlanSummary } from '@/api/types';
import { formatDuration } from '@/lib/format';
import { useNow } from '@/lib/use-now';
import { Button, Card, Empty, FieldError, H1, ListRow, Muted, Screen, Section, T, TextButton, useColors } from '@/ui';

import { useCurrentSession, usePlan, usePlans, useSessionHistory, useStartSession } from '../api';
import { describePlanned } from '../model/recording';
import { clock, progressText, sessionProgress } from '../model/session-draft';

/** Aba Treino: sessão em andamento, treino livre, planos e histórico (UC-TR-03..14). */
export function TrainingScreen() {
  const c = useColors();
  const current = useCurrentSession();
  const plans = usePlans();
  const history = useSessionHistory();
  const start = useStartSession();
  const now = useNow(1000);
  const session = current.data;

  const begin = (origin: { planId?: string; workoutId?: string }) =>
    start.mutate(origin, { onSuccess: (s) => s.id && router.push(`/session/${s.id}`) });

  return (
    <Screen
      refreshing={plans.isRefetching || history.isRefetching}
      onRefresh={() => Promise.all([current.refetch(), plans.refetch(), history.refetch()])}>
      <H1>Treino</H1>

      {session ? (
        <Card style={{ borderColor: c.accent, borderWidth: 1.5 }} gap={8}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: c.accent2 }} />
            <T variant="label" color="muted" numeric>
              Em andamento · {clock(session.startedAt ? (now - new Date(session.startedAt).getTime()) / 1000 : 0)}
            </T>
          </View>
          <T variant="cardTitle">{session.workoutName ?? 'Treino livre'}</T>
          <Muted>{progressText(sessionProgress(session))}</Muted>
          <Button title="Continuar ›" height="sm" onPress={() => router.push(`/session/${session.id}`)} />
        </Card>
      ) : (
        <Button title="Iniciar treino livre" height="lg" loading={start.isPending && !start.variables?.workoutId} onPress={() => begin({})} />
      )}
      <FieldError message={start.error?.message} />

      <Section title="Planos" action="+ Novo plano" onAction={() => router.push('/plan/edit')}>
        <FieldError message={plans.error?.message} />
        {plans.data?.items?.length === 0 ? <Empty>Monte seu primeiro plano de treino.</Empty> : null}
        {plans.data?.items?.map((plan) => (
          <PlanCard
            key={plan.id}
            plan={plan}
            canStart={!session}
            starting={start.isPending ? start.variables?.workoutId : undefined}
            onStart={(workoutId) => begin({ planId: plan.id, workoutId })}
          />
        ))}
      </Section>

      <Section title="Histórico" gap={0}>
        <FieldError message={history.error?.message} />
        {history.data?.items?.length === 0 ? <Empty>Nenhuma sessão concluída ainda.</Empty> : null}
        {history.data?.items?.map((s) => {
          const date = s.startedAt ? new Date(s.startedAt) : undefined;
          const day = date?.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '') ?? '';
          const dm = date?.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) ?? '';
          return (
            <ListRow key={s.id} onPress={() => router.push(`/session/${s.id}`)} label={`Sessão de ${dm}: ${s.workoutName ?? 'Treino livre'}`}>
              <View style={{ flexDirection: 'row', gap: 12 }}>
                <View style={{ width: 92 }}>
                  <T variant="label" style={{ textTransform: 'capitalize' }}>{day} · {dm}</T>
                  <T variant="small" color="muted">{formatDuration(s.durationSeconds)}</T>
                </View>
                <View style={{ flex: 1 }}>
                  <T weight="semibold" size={15}>{s.workoutName ?? 'Treino livre'}</T>
                  <T variant="small" color="muted">
                    {[s.planName, `${s.exerciseCount} ${s.exerciseCount === 1 ? 'exercício' : 'exercícios'}`, s.correctedAt ? 'corrigida' : undefined]
                      .filter(Boolean)
                      .join(' · ')}
                  </T>
                </View>
              </View>
            </ListRow>
          );
        })}
      </Section>
    </Screen>
  );
}

/** Card do plano: cada treino com seus exercícios e o botão para iniciá-lo. */
function PlanCard({
  plan,
  canStart,
  starting,
  onStart,
}: {
  plan: PlanSummary;
  canStart: boolean;
  starting?: string;
  onStart: (workoutId: string) => void;
}) {
  const c = useColors();
  const detail = usePlan(plan.id);
  const workouts = detail.data?.workouts ?? [];
  return (
    <Card gap={12}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
        <View style={{ flex: 1 }}>
          <T variant="h2" size={18}>{plan.name}</T>
          <T variant="small" color="muted">
            {plan.workoutCount} {plan.workoutCount === 1 ? 'treino' : 'treinos'}
          </T>
        </View>
        <TextButton title="Editar" onPress={() => router.push(`/plan/edit?id=${plan.id}`)} accessibilityLabel={`Editar ${plan.name}`} />
      </View>
      {workouts.length === 0 && !detail.isPending ? <Muted>Este plano ainda não tem treinos.</Muted> : null}
      {workouts.map((workout) => (
        <View key={workout.id} style={{ borderTopWidth: 1, borderTopColor: c.line, paddingTop: 12, gap: 8 }}>
          <T weight="bold" size={16}>{workout.name}</T>
          {(workout.exercises ?? []).map((item, i) => (
            <T key={`${item.exerciseId}-${i}`} variant="bodySm" color="muted" numberOfLines={1}>
              {item.exerciseName}
              {describePlanned(item.planned) ? ` · ${describePlanned(item.planned)}` : ''}
            </T>
          ))}
          {(workout.exercises ?? []).length === 0 ? <Muted>Sem exercícios.</Muted> : null}
          {canStart ? (
            <Button
              title={`Iniciar ${workout.name}`}
              height="sm"
              loading={starting === workout.id}
              onPress={() => onStart(workout.id!)}
            />
          ) : null}
        </View>
      ))}
    </Card>
  );
}
