import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { View } from 'react-native';

import type { PlanSummary } from '@/api/types';
import { formatDuration, formatLongDay, splitWorkoutName } from '@/lib/format';
import { useNow } from '@/lib/use-now';
import {
  Card,
  DSScreen,
  DSText,
  ds,
  EmptyState,
  Icon,
  ListRowSkeleton,
  Press,
  SecondaryButton,
  Section,
  Skeleton,
  SkeletonGroup,
  SkeletonText,
  Stagger,
  useContentLoad,
  useDS,
  useWideLayout,
} from '@/ui/inoveo';
import { blade } from '@/ui/inoveo/tokens';

import { useCurrentSession, useExerciseCatalog, usePlan, usePlans, useSessionHistory, useStartSession, useWeeklySummary } from '../api';
import { LiveCapsule } from '../components/live-capsule';
import { StartPill } from '../components/start-pill';
import { SuggestedWorkoutCard } from '../components/suggested-workout-card';
import { TrainingWide } from '../components/training-wide';
import { sessionLength } from '../model/history';
import { doneThisWeek, muscleSummary, workoutSubline } from '../model/plan-row';
import { clock, sessionProgress } from '../model/session-draft';

/**
 * Aba Treino na direção Instrumento (ADR 0005 do app; mock "Treinos" no canvas): título com "Novo plano", sessão em
 * andamento na Cápsula, treino sugerido (UC-TR-18), planos com o próximo treino marcado em verde, treino livre e
 * histórico em linhas sem placa (UC-TR-03..14). `switcher` é o segmentado Treinos · Progresso · Diário. Em tela larga
 * (web), os mesmos dados e ações em `TrainingWide`.
 */
export function TrainingScreen({ switcher }: { switcher?: ReactNode } = {}) {
  const { c } = useDS();
  const wide = useWideLayout();
  const current = useCurrentSession();
  const plans = usePlans();
  const history = useSessionHistory();
  const start = useStartSession();
  const now = useNow(1000);
  const session = current.data;

  const begin = (origin: { planId?: string; workoutId?: string; templateId?: string }) =>
    start.mutate(origin, { onSuccess: (s) => s.id && router.push(`/session/${s.id}`) });
  const elapsed = clock(session?.startedAt ? (now - new Date(session.startedAt).getTime()) / 1000 : 0);
  const sessions = history.data?.items ?? [];
  const next = useWeeklySummary().data?.nextWorkout;
  const progress = session ? sessionProgress(session) : null;
  const freeStarting = start.isPending && !start.variables?.workoutId && !start.variables?.templateId;
  const plansLoad = useContentLoad(plans.isPending);
  // Protótipo: "Editar" ao lado de "Meus planos". Com mais de um plano, cada placa traz o seu.
  const singlePlan = plans.data?.items?.length === 1 ? plans.data.items[0] : undefined;
  const historyLoad = useContentLoad(history.isPending);

  if (wide) {
    return (
      <TrainingWide
        switcher={switcher}
        live={
          session
            ? { name: session.workoutName ?? 'Treino livre', elapsed, done: progress?.done ?? 0, total: progress?.total ?? 0, onOpen: () => router.push(`/session/${session.id}`) }
            : null
        }
        next={next}
        starting={start.isPending ? (start.variables ?? {}) : null}
        startError={start.error?.message}
        onStart={(origin) => !start.isPending && begin(origin)}
      />
    );
  }

  return (
    <DSScreen
      padding={ds.layout.screenMargin}
      gap={ds.layout.sectionGap}
      refreshing={plans.isRefetching || history.isRefetching}
      onRefresh={() => Promise.all([current.refetch(), plans.refetch(), history.refetch()])}>
      <View style={{ gap: ds.layout.groupGap }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: ds.spacing.xs }}>
          <DSText accessibilityRole="header" variant="pageTitle">
            Treino
          </DSText>
          <Press
            onPress={() => router.push('/plan/edit')}
            accessibilityRole="button"
            style={{ height: 44, paddingHorizontal: 16, borderRadius: 22, backgroundColor: c.layer.raised, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Icon name="add" size={18} color={c.text.primary} />
            <DSText variant="value">
              Novo plano
            </DSText>
          </Press>
        </View>
        {switcher}
      </View>

      {session ? (
        <LiveCapsule
          name={session.workoutName ?? 'Treino livre'}
          elapsed={elapsed}
          done={progress?.done ?? 0}
          total={progress?.total ?? 0}
          onOpen={() => router.push(`/session/${session.id}`)}
        />
      ) : null}

      {/* O protótipo não tem o treino sugerido: ele aparece só para quem ainda não montou um plano (UC-TR-18). */}
      {plans.data?.items?.length === 0 ? (
        <SuggestedWorkoutCard
          canStart={!session}
          starting={start.isPending && !!start.variables?.templateId}
          onStart={(templateId) => begin({ templateId })}
        />
      ) : null}
      {start.error ? (
        <DSText variant="meta" tone="error">
          {start.error.message}
        </DSText>
      ) : null}

      <Section title="Meus planos" accessory={singlePlan ? <EditLink label={`Editar ${singlePlan.name}`} onPress={() => router.push(`/plan/edit?id=${singlePlan.id}`)} /> : undefined}>
        {plans.error ? (
          <DSText variant="meta" tone="error">
            {plans.error.message}
          </DSText>
        ) : null}
        {plans.data?.items?.length === 0 ? (
          <EmptyState
            icon="event-note"
            iconColor={c.data.training}
            title="Nenhum plano ainda"
            message="Monte os treinos da sua semana uma vez e inicie cada um com um toque.">
            <SecondaryButton title="Montar meu primeiro plano" icon="add" onPress={() => router.push('/plan/edit')} />
          </EmptyState>
        ) : null}
        {plansLoad.skeleton ? <PlanCardSkeleton /> : null}
        {plans.data?.items?.map((plan, i) => (
          <Stagger key={plan.id} index={i} animate={plansLoad.animate}>
            <PlanCard
              plan={plan}
              canStart={!session}
              starting={start.isPending ? start.variables?.workoutId : undefined}
              nextWorkoutId={next?.planId === plan.id ? next?.workoutId : undefined}
              editInline={!singlePlan}
              sessions={sessions}
              onStart={(workoutId) => begin({ planId: plan.id, workoutId })}
            />
          </Stagger>
        ))}
      </Section>

      {session ? null : (
        <Press
          onPress={() => !start.isPending && begin({})}
          accessibilityRole="button"
          accessibilityLabel="Iniciar treino livre"
          accessibilityState={{ busy: freeStarting }}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 16, borderTopWidth: 1, borderBottomWidth: 1, borderColor: c.border.subtle }}>
          <View style={{ flex: 1, gap: 2 }}>
            <DSText variant="cardTitle">Treino livre</DSText>
            <DSText variant="label" tone="secondary">
              {freeStarting ? 'Preparando…' : 'Monte a sessão enquanto treina'}
            </DSText>
          </View>
          <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: c.layer.raised, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="arrow-forward" size={20} color={c.text.primary} />
          </View>
        </Press>
      )}

      <Section title="Histórico">
        {history.error ? (
          <DSText variant="meta" tone="error">
            {history.error.message}
          </DSText>
        ) : null}
        {history.isSuccess && sessions.length === 0 ? (
          <EmptyState
            icon="history"
            iconColor={c.data.time}
            title="Nenhuma sessão ainda"
            message="Cada treino que você finalizar aparece aqui, com o tempo e os exercícios feitos."
          />
        ) : null}
        {historyLoad.skeleton ? (
          <SkeletonGroup>
            <Card level="list">
              {[0, 1, 2].map((i) => (
                <ListRowSkeleton key={i} lines={3} divider={i > 0} />
              ))}
            </Card>
          </SkeletonGroup>
        ) : null}
        {sessions.length ? (
          <View>
            {sessions.map((s, i) => {
              const label = formatLongDay(s.startedAt);
              const exercises = `${s.exerciseCount} ${s.exerciseCount === 1 ? 'exercício' : 'exercícios'}`;
              const name = s.workoutName ?? 'Treino livre';
              const when = [label, s.correctedAt ? 'corrigida' : undefined].filter(Boolean).join(' · ');
              return (
                <Stagger key={s.id} index={i} animate={historyLoad.animate}>
                  <Press
                    onPress={() => router.push(`/session/${s.id}`)}
                    accessibilityRole="button"
                    accessibilityLabel={`${name}, ${label}, ${formatDuration(s.durationSeconds)}, ${exercises}`}
                    style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: c.border.subtle }}>
                    <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                      <DSText variant="value" numberOfLines={1}>
                        {splitWorkoutName(name)[0]}
                        {splitWorkoutName(name)[1] ? <DSText variant="value" tone="secondary">{` ${splitWorkoutName(name)[1]}`}</DSText> : null}
                      </DSText>
                      <DSText variant="meta" numberOfLines={1}>
                        {when}
                      </DSText>
                    </View>
                    <View style={{ alignItems: 'flex-end', gap: 2 }}>
                      <DSText variant="label" tone="primary" numeric>
                        {sessionLength(s.durationSeconds)}
                      </DSText>
                      <DSText variant="caption" tone="secondary">
                        {exercises}
                      </DSText>
                    </View>
                  </Press>
                </Stagger>
              );
            })}
          </View>
        ) : null}
      </Section>
    </DSScreen>
  );
}

/**
 * Placa do plano: nome, nº de treinos e editar; cada treino numa linha com a Lâmina (verde no próximo treino, que vem do
 * resumo semanal), o nome em duas partes e "Iniciar" (verde no próximo).
 */
function PlanCard({
  plan,
  canStart,
  starting,
  nextWorkoutId,
  editInline,
  sessions,
  onStart,
}: {
  plan: PlanSummary;
  canStart: boolean;
  starting?: string;
  nextWorkoutId?: string;
  /** Com mais de um plano, o "Editar" fica na placa (com um só, ao lado de "Meus planos"). */
  editInline?: boolean;
  /** Histórico recente, para "feito na quinta". */
  sessions: { startedAt?: string; planName?: string; workoutName?: string }[];
  onStart: (workoutId: string) => void;
}) {
  const { c } = useDS();
  const detail = usePlan(plan.id);
  const catalog = useExerciseCatalog();
  const muscleOf = new Map((catalog.data?.items ?? []).map((e) => [e.id, e.muscleGroup]));
  const workouts = detail.data?.workouts ?? [];
  const load = useContentLoad(detail.isPending);
  const row = { paddingVertical: ds.layout.rowPaddingV, paddingHorizontal: ds.layout.rowPaddingH } as const;
  return (
    <Card level="list">
      <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: ds.spacing.md, paddingTop: ds.spacing.md, paddingBottom: ds.spacing.sm, paddingHorizontal: ds.layout.rowPaddingH }}>
        <DSText variant="value" numberOfLines={1} style={{ flex: 1, minWidth: 0 }}>
          {plan.name}
        </DSText>
        <DSText variant="meta">{`${plan.workoutCount} ${plan.workoutCount === 1 ? 'treino' : 'treinos'}`}</DSText>
        {editInline ? <EditLink label={`Editar ${plan.name}`} onPress={() => router.push(`/plan/edit?id=${plan.id}`)} /> : null}
      </View>
      {workouts.length === 0 && !detail.isPending ? (
        <DSText variant="meta" style={{ paddingHorizontal: ds.spacing.lg, paddingBottom: ds.spacing.lg }}>
          Este plano ainda não tem treinos. Toque no lápis para adicionar o primeiro.
        </DSText>
      ) : null}
      {load.skeleton ? (
        <SkeletonGroup>
          {Array.from({ length: Math.min(plan.workoutCount ?? 2, 3) }, (_, i) => (
            <WorkoutRowSkeleton key={i} />
          ))}
        </SkeletonGroup>
      ) : null}
      {workouts.map((workout, i) => {
        const items = workout.exercises ?? [];
        // Protótipo: "feito na quinta" para o que já saiu nesta semana; senão, os grupos musculares do treino.
        const tail = doneThisWeek(sessions, plan.name, workout.name) ?? muscleSummary(items.map((e) => muscleOf.get(e.exerciseId)));
        const meta = items.length ? workoutSubline(items.length, tail) : 'Sem exercícios';
        const loading = starting === workout.id;
        const isNext = workout.id === nextWorkoutId;
        const [main, second] = splitWorkoutName(workout.name ?? '');
        return (
          <Stagger key={workout.id} index={i} animate={load.animate} style={[row, { flexDirection: 'row', alignItems: 'center', gap: 14, borderTopWidth: 1, borderTopColor: c.border.subtle }]}>
            <View
              accessibilityElementsHidden
              importantForAccessibility="no"
              style={{ width: 8, height: 30, marginLeft: 4, borderRadius: 2, transform: [{ skewX: blade.skew }], backgroundColor: isNext ? c.brand.primary : c.border.strong }}
            />
            <View style={{ flex: 1, minWidth: 0 }}>
              <DSText variant="cardTitle" numberOfLines={1} accessibilityLabel={isNext ? `${workout.name}, próximo treino` : workout.name}>
                {main}
                {second ? <DSText variant="cardTitleLight" tone="secondary">{` ${second}`}</DSText> : null}
              </DSText>
              <DSText variant="meta" numberOfLines={1} style={{ marginTop: 2 }}>
                {meta}
              </DSText>
            </View>
            {canStart ? <StartPill label={`Iniciar ${workout.name}`} next={isNext} loading={loading} onPress={() => !starting && onStart(workout.id!)} /> : null}
          </Stagger>
        );
      })}
    </Card>
  );
}

/** "Editar" em texto (protótipo `Treinos`): 14·600 no tom de apoio, sem ícone. */
function EditLink({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Press onPress={onPress} accessibilityRole="button" accessibilityLabel={label} hitSlop={10}>
      <DSText variant="labelStrong" tone="secondary">
        Editar
      </DSText>
    </Press>
  );
}

/** Linha de treino do plano no esqueleto (microinteração 5): nome, metadado e a pílula "Iniciar". */
function WorkoutRowSkeleton() {
  const { c } = useDS();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: ds.spacing.md, paddingVertical: ds.layout.rowPaddingV, paddingHorizontal: ds.layout.rowPaddingH, borderTopWidth: 1, borderTopColor: c.border.subtle }}>
      <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
        <SkeletonText variant="text" width="35%" />
        <SkeletonText variant="meta" width="70%" />
      </View>
      <Skeleton width={84} height={38} radius={ds.radius.pill} />
    </View>
  );
}

/** Card de plano no esqueleto (microinteração 5): cabeçalho com nome, nº de treinos e o lápis, e duas linhas. */
function PlanCardSkeleton() {
  return (
    <SkeletonGroup>
      <Card level="list">
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: ds.spacing.md, paddingTop: ds.spacing.lg, paddingBottom: ds.spacing.md, paddingLeft: ds.spacing.lg, paddingRight: ds.spacing.md }}>
          <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
            <SkeletonText variant="cardTitle" width="45%" />
            <SkeletonText variant="meta" width="20%" />
          </View>
          <Skeleton width={44} height={44} radius={22} />
        </View>
        <WorkoutRowSkeleton />
        <WorkoutRowSkeleton />
      </Card>
    </SkeletonGroup>
  );
}
