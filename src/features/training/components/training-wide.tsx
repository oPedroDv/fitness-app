import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { ActivityIndicator, View } from 'react-native';

import type { PlanSummary } from '@/api/types';
import { formatDuration, localDate, splitWorkoutName } from '@/lib/format';
import {
  cardSurface,
  DataTable,
  DSScreen,
  DSText,
  ds,
  EmptyState,
  Icon,
  Press,
  SecondaryButton,
  Skeleton,
  useContentLoad,
  useDS,
  WideGrid,
  WideHeader,
} from '@/ui/inoveo';

import { usePlan, usePlans, useSessionHistory, useSessionsSince } from '../api';
import { lastDone, mondayOf, recentWeeks, sessionDay } from '../model/history';
import { describePlanned } from '../model/recording';
import { LiveCapsule } from './live-capsule';
import { SuggestedWorkoutCard } from './suggested-workout-card';

const { fixed, blade } = ds;

type Origin = { planId?: string; workoutId?: string; templateId?: string };

/**
 * Aba Treino em tela larga (web; mock "Treino" da página Versão web do canvas): cada plano com os treinos lado a lado e
 * os exercícios de cada um, o próximo na placa com o botão verde; embaixo, o histórico em tabela e as últimas 4 semanas.
 */
export function TrainingWide({
  switcher,
  live,
  next,
  starting,
  startError,
  onStart,
}: {
  switcher?: ReactNode;
  live: { name: string; elapsed: string; done: number; total: number; onOpen: () => void } | null;
  next?: { planId?: string; workoutId?: string };
  /** Origem da sessão que está sendo criada; nulo quando nenhuma está. */
  starting: Origin | null;
  startError?: string;
  onStart: (origin: Origin) => void;
}) {
  const { c } = useDS();
  const plans = usePlans();
  const plansLoad = useContentLoad(plans.isPending);
  const freeStarting = !!starting && !starting.workoutId && !starting.templateId;
  return (
    <DSScreen
      padding={ds.wide.margin}
      gap={40}
      bottomInset={72}
      maxWidth={ds.wide.content}
      refreshing={plans.isRefetching}
      onRefresh={() => plans.refetch()}>
      <WideHeader title="Treino" center={switcher} right={<SecondaryButton title="Novo plano" icon="add" onPress={() => router.push('/plan/edit')} />} />

      {live ? <LiveCapsule {...live} wide /> : null}
      <SuggestedWorkoutCard canStart={!live} starting={!!starting?.templateId} onStart={(templateId) => onStart({ templateId })} />
      {startError ? (
        <DSText variant="meta" tone="error">
          {startError}
        </DSText>
      ) : null}

      {plans.error ? (
        <DSText variant="meta" tone="error">
          {plans.error.message}
        </DSText>
      ) : null}
      {plansLoad.skeleton ? <Skeleton width="100%" height={420} radius={ds.radius.hero} /> : null}
      {plans.data?.items?.length === 0 ? (
        <EmptyState
          icon="event-note"
          iconColor={c.data.training}
          title="Nenhum plano ainda"
          message="Monte os treinos da sua semana uma vez e inicie cada um com um clique.">
          <SecondaryButton title="Montar meu primeiro plano" icon="add" onPress={() => router.push('/plan/edit')} />
        </EmptyState>
      ) : null}
      {plans.data?.items?.map((plan) => (
        <PlanWorkouts
          key={plan.id}
          plan={plan}
          canStart={!live}
          nextWorkoutId={next?.planId === plan.id ? next?.workoutId : undefined}
          startingId={starting?.workoutId}
          onStart={(workoutId) => onStart({ planId: plan.id, workoutId })}
        />
      ))}

      <View style={{ flexDirection: 'row', gap: 64, alignItems: 'flex-start' }}>
        <View style={{ flex: 2, minWidth: 0 }}>
          <History />
        </View>
        <View style={{ flex: 1, minWidth: 0, gap: 28 }}>
          <Consistency />
          {live ? null : (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: ds.spacing.lg, paddingTop: 22, borderTopWidth: 1, borderTopColor: c.border.subtle }}>
              <View style={{ flex: 1, gap: 2 }}>
                <DSText variant="cardTitle">Treino livre</DSText>
                <DSText variant="label" tone="secondary">
                  Monte a sessão enquanto treina
                </DSText>
              </View>
              <SecondaryButton title="Começar" accessibilityLabel="Iniciar treino livre" loading={freeStarting} onPress={() => onStart({})} />
            </View>
          )}
        </View>
      </View>
    </DSScreen>
  );
}

/** Um plano: nome, nº de treinos, "Editar plano" e os treinos em colunas (até 4). */
function PlanWorkouts({
  plan,
  canStart,
  nextWorkoutId,
  startingId,
  onStart,
}: {
  plan: PlanSummary;
  canStart: boolean;
  nextWorkoutId?: string;
  startingId?: string;
  onStart: (workoutId: string) => void;
}) {
  const { c } = useDS();
  const detail = usePlan(plan.id);
  const history = useSessionHistory();
  const load = useContentLoad(detail.isPending);
  const workouts = detail.data?.workouts ?? [];
  const count = plan.workoutCount ?? 0;
  return (
    <View style={{ gap: 20 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: ds.spacing.md }}>
        <DSText variant="sectionTitle" accessibilityRole="header" numberOfLines={1} style={{ flexShrink: 1 }}>
          {plan.name}
        </DSText>
        <DSText variant="text" tone="secondary" style={{ flex: 1 }}>
          {`${count} ${count === 1 ? 'treino' : 'treinos'}`}
        </DSText>
        <Press
          onPress={() => router.push(`/plan/edit?id=${plan.id}`)}
          accessibilityRole="button"
          accessibilityLabel={`Editar ${plan.name}`}
          style={{ minHeight: 44, justifyContent: 'center' }}>
          <DSText variant="labelStrong" tone="brand">
            Editar plano
          </DSText>
        </Press>
      </View>
      {load.skeleton ? <Skeleton width="100%" height={380} radius={ds.radius.hero} /> : null}
      {!detail.isPending && !workouts.length ? <DSText variant="meta">Este plano ainda não tem treinos. Abra “Editar plano” para adicionar o primeiro.</DSText> : null}
      <WideGrid columns={Math.min(4, Math.max(2, workouts.length))}>
        {workouts.map((workout) => {
          const isNext = workout.id === nextWorkoutId;
          const [main, second] = splitWorkoutName(workout.name ?? 'Treino');
          const done = lastDone(history.data?.items ?? [], { name: workout.name, planName: plan.name });
          const busy = startingId === workout.id;
          const box = isNext
            ? { ...cardSurface(c), borderRadius: ds.radius.hero }
            : { borderRadius: ds.radius.hero, borderWidth: 1, borderColor: c.border.subtle };
          return (
            <View key={workout.id} style={[box, { flex: 1, padding: ds.spacing.xl, gap: 18 }]}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 18 }}>
                <View style={{ width: 6, height: 18, marginLeft: 4, borderRadius: 2, transform: [{ skewX: blade.skew }], backgroundColor: isNext ? fixed.pulse.fill : c.border.strong }} />
                <DSText variant={isNext ? 'labelStrong' : 'label'} tone={isNext ? 'brand' : 'secondary'} numberOfLines={1}>
                  {isNext ? 'Próximo' : (done ?? 'Ainda não feito')}
                </DSText>
              </View>
              <View accessible accessibilityRole="header" accessibilityLabel={workout.name}>
                <DSText variant="workoutWide">{main}</DSText>
                {second ? (
                  <DSText variant="workoutWideLight" tone="secondary">
                    {second}
                  </DSText>
                ) : null}
              </View>
              <View style={{ flex: 1, paddingTop: ds.spacing.md, borderTopWidth: 1, borderTopColor: c.border.subtle }}>
                {workout.exercises?.length ? (
                  workout.exercises.map((e, i) => (
                    <View key={i} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: ds.spacing.md, paddingVertical: 9 }}>
                      <DSText variant="label" style={{ flex: 1 }}>
                        {e.exerciseName}
                      </DSText>
                      <DSText variant="label" tone="secondary" numeric>
                        {describePlanned({ ...e.planned, loadKg: undefined })}
                      </DSText>
                    </View>
                  ))
                ) : (
                  <DSText variant="meta">Sem exercícios</DSText>
                )}
              </View>
              {canStart ? (
                <Press
                  onPress={() => workout.id && onStart(workout.id)}
                  accessibilityRole="button"
                  accessibilityLabel={`Iniciar ${workout.name}`}
                  accessibilityState={{ busy }}
                  style={{ height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: isNext ? fixed.pulse.fill : c.layer.raised }}>
                  {busy ? (
                    <ActivityIndicator size="small" color={isNext ? fixed.pulse.onFill : c.text.primary} />
                  ) : (
                    <DSText variant="labelStrong" style={{ color: isNext ? fixed.pulse.onFill : c.text.primary }}>
                      {isNext ? 'Começar treino' : 'Fazer este hoje'}
                    </DSText>
                  )}
                </Press>
              ) : null}
            </View>
          );
        })}
      </WideGrid>
    </View>
  );
}

/** Histórico em tabela; a linha abre a sessão. */
function History() {
  const { c } = useDS();
  const history = useSessionHistory();
  const load = useContentLoad(history.isPending);
  const sessions = history.data?.items ?? [];
  return (
    <View style={{ gap: ds.spacing.lg }}>
      <DSText variant="sectionTitle" accessibilityRole="header">
        Histórico
      </DSText>
      {history.error ? (
        <DSText variant="meta" tone="error">
          {history.error.message}
        </DSText>
      ) : null}
      {load.skeleton ? <Skeleton width="100%" height={220} radius={ds.radius.control} /> : null}
      {history.isSuccess && !sessions.length ? (
        <EmptyState icon="history" iconColor={c.data.time} title="Nenhuma sessão ainda" message="Cada treino que você finalizar aparece aqui, com o tempo e os exercícios feitos." />
      ) : null}
      {sessions.length ? (
        <DataTable
          accessibilityLabel="Histórico de treinos"
          columns={[
            { label: 'Data', flex: 1.5 },
            { label: 'Treino', flex: 1.5, strong: true },
            { label: 'Duração', flex: 0.8, align: 'right' },
            { label: 'Exercícios', flex: 0.8, align: 'right' },
            { label: '', width: 20 },
          ]}
          rows={sessions.map((s) => {
            const day = sessionDay(s.startedAt);
            // Minutos cheios: na tabela, os segundos só atrapalham a comparação.
            const duration = formatDuration(Math.round((s.durationSeconds ?? 0) / 60) * 60);
            const name = s.workoutName ?? 'Treino livre';
            return {
              key: s.id!,
              cells: [
                <View key="day">
                  <DSText variant="label">{day}</DSText>
                  {s.correctedAt ? <DSText variant="caption" tone="secondary">Corrigida</DSText> : null}
                </View>,
                name,
                duration,
                String(s.exerciseCount ?? 0),
                <Icon key="open" name="chevron-right" size={20} color={c.text.secondary} />,
              ],
              onPress: () => router.push(`/session/${s.id}`),
              accessibilityLabel: `${name}, ${day}, ${duration}`,
            };
          })}
        />
      ) : null}
    </View>
  );
}

/** Últimas 4 semanas em Lâminas: dia com treino em tinta (hoje em verde). */
function Consistency() {
  const { c } = useDS();
  const now = new Date();
  const sessions = useSessionsSince(localDate(0, mondayOf(now, 3)));
  const weeks = recentWeeks(sessions.data?.items ?? [], now);
  const today = (now.getDay() + 6) % 7;
  return (
    <View style={{ gap: 18 }}>
      <DSText variant="sectionTitle" accessibilityRole="header">
        Últimas 4 semanas
      </DSText>
      {weeks.map((week, w) => (
        <View
          key={week.label}
          accessible
          accessibilityLabel={`${week.label}: ${week.count} ${week.count === 1 ? 'dia' : 'dias'} com treino`}
          style={{ flexDirection: 'row', alignItems: 'center', gap: ds.spacing.lg, paddingRight: 8 }}>
          <DSText variant="label" tone="secondary" style={{ width: 108 }}>
            {week.label}
          </DSText>
          <View style={{ flex: 1, maxWidth: 230, flexDirection: 'row', justifyContent: 'space-between' }}>
            {week.days.map((day, d) => {
              const isToday = w === weeks.length - 1 && d === today;
              return (
                <View
                  key={d}
                  style={{
                    width: 14,
                    height: 32,
                    borderRadius: blade.radius,
                    transform: [{ skewX: blade.skew }],
                    backgroundColor: day === 'done' ? (isToday ? fixed.pulse.fill : c.text.primary) : day === 'today' ? 'transparent' : c.layer.raised,
                    borderWidth: day === 'today' ? 1.5 : 0,
                    borderColor: c.brand.primary,
                  }}
                />
              );
            })}
          </View>
        </View>
      ))}
    </View>
  );
}
