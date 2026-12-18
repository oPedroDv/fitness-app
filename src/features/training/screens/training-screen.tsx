import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import type { PlanSummary } from '@/api/types';
import { formatDuration } from '@/lib/format';
import { useNow } from '@/lib/use-now';
import {
  Card,
  DSScreen,
  DSText,
  ds,
  EmptyState,
  Icon,
  IconButton,
  ListRow,
  ListRowSkeleton,
  PillButton,
  PrimaryButton,
  SecondaryButton,
  Section,
  Skeleton,
  SkeletonGroup,
  SkeletonText,
  Stagger,
  useContentLoad,
  useDS,
} from '@/ui/inoveo';
import { fixed } from '@/ui/inoveo/tokens';

import { useCurrentSession, usePlan, usePlans, useSessionHistory, useStartSession } from '../api';
import { StartPill } from '../components/start-pill';
import { SuggestedWorkoutCard } from '../components/suggested-workout-card';
import { sessionDay } from '../model/history';
import { clock, progressText, sessionProgress } from '../model/session-draft';

/**
 * Aba Treino (protótipo, estilo "Rotas"): sessão em andamento, treino sugerido pelo questionário inicial (UC-TR-18),
 * treino livre, planos e histórico (UC-TR-03..14).
 * `switcher` é o segmentado Treinos · Progresso · Diário, logo abaixo do título. Hierarquia do ADR 0004 do app: a
 * sessão em andamento é o card de destaque; o verde fica com "Iniciar treino livre" e com o play da sessão.
 */
export function TrainingScreen({ switcher }: { switcher?: ReactNode } = {}) {
  const { c } = useDS();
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
  const plansLoad = useContentLoad(plans.isPending);
  const historyLoad = useContentLoad(history.isPending);

  return (
    <DSScreen
      padding={ds.layout.screenMargin}
      gap={ds.layout.sectionGap}
      refreshing={plans.isRefetching || history.isRefetching}
      onRefresh={() => Promise.all([current.refetch(), plans.refetch(), history.refetch()])}>
      <View style={{ gap: ds.layout.groupGap }}>
        <DSText accessibilityRole="header" variant="pageTitle" style={{ paddingVertical: ds.spacing.xs }}>
          Treino
        </DSText>
        {switcher}

        {session ? (
          <Card
            level="hero"
            onPress={() => router.push(`/session/${session.id}`)}
            accessibilityLabel={`Sessão em andamento, ${session.workoutName ?? 'Treino livre'}, ${elapsed}. Continuar`}
            style={{ flexDirection: 'row', alignItems: 'center', gap: ds.spacing.lg }}>
            <View style={{ flex: 1, minWidth: 0 }}>
              <DSText variant="overline" tone="brand" numeric>
                {`Em andamento · ${elapsed}`}
              </DSText>
              <DSText variant="numberMedium" numberOfLines={1} style={{ marginTop: ds.spacing.xs }}>
                {session.workoutName ?? 'Treino livre'}
              </DSText>
              <DSText variant="meta" style={{ marginTop: 2 }}>
                {progressText(sessionProgress(session))}
              </DSText>
            </View>
            <View style={{ width: 50, height: 50, borderRadius: 25, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
              <Svg width={50} height={50} style={{ position: 'absolute', left: 0, top: 0 }}>
                <Defs>
                  <LinearGradient id="playGrad" x1="0" y1="0" x2="0" y2="1">
                    <Stop offset="0" stopColor={fixed.primaryGradient[0]} />
                    <Stop offset="1" stopColor={fixed.primaryGradient[1]} />
                  </LinearGradient>
                </Defs>
                <Rect width={50} height={50} fill="url(#playGrad)" />
              </Svg>
              <Icon name="play-arrow" size={26} color={c.text.onBrand} />
            </View>
          </Card>
        ) : null}
        <SuggestedWorkoutCard
          canStart={!session}
          starting={start.isPending && !!start.variables?.templateId}
          onStart={(templateId) => begin({ templateId })}
        />
        {session ? null : (
          <PrimaryButton
            title="Iniciar treino livre"
            icon="add"
            loading={start.isPending && !start.variables?.workoutId && !start.variables?.templateId}
            loadingTitle="Preparando…"
            onPress={() => begin({})}
          />
        )}
        {start.error ? (
          <DSText variant="meta" tone="error">
            {start.error.message}
          </DSText>
        ) : null}
      </View>

      <Section title="Meus planos" accessory={<PillButton title="Novo" accessibilityLabel="Novo plano" onPress={() => router.push('/plan/edit')} />}>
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
              onStart={(workoutId) => begin({ planId: plan.id, workoutId })}
            />
          </Stagger>
        ))}
      </Section>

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
          <Card level="list">
            {sessions.map((s, i) => {
              const label = sessionDay(s.startedAt);
              const meta = [formatDuration(s.durationSeconds), `${s.exerciseCount} ${s.exerciseCount === 1 ? 'exercício' : 'exercícios'}`, s.correctedAt ? 'corrigida' : undefined]
                .filter(Boolean)
                .join(' · ');
              const name = s.workoutName ?? 'Treino livre';
              return (
                <Stagger key={s.id} index={i} animate={historyLoad.animate}>
                  <ListRow
                    icon="fitness-center"
                    iconColor={c.data.training}
                    title={name}
                    meta={[label, s.planName].filter(Boolean).join(' · ')}
                    detail={meta}
                    divider={i > 0}
                    onPress={() => router.push(`/session/${s.id}`)}
                    accessibilityLabel={`${name}, ${label}, ${meta}`}
                  />
                </Stagger>
              );
            })}
          </Card>
        ) : null}
      </Section>
    </DSScreen>
  );
}

/** Card do plano (protótipo): nome, nº de treinos e editar; cada treino com seus exercícios e "Iniciar". */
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
  const { c } = useDS();
  const detail = usePlan(plan.id);
  const workouts = detail.data?.workouts ?? [];
  const load = useContentLoad(detail.isPending);
  const row = { paddingVertical: ds.layout.rowPaddingV, paddingHorizontal: ds.layout.rowPaddingH } as const;
  return (
    <Card level="list">
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: ds.spacing.md, paddingTop: ds.spacing.lg, paddingBottom: ds.spacing.md, paddingLeft: ds.spacing.lg, paddingRight: ds.spacing.md }}>
        <View style={{ flex: 1, minWidth: 0 }}>
          <DSText variant="cardTitle" numberOfLines={1}>
            {plan.name}
          </DSText>
          <DSText variant="meta" style={{ marginTop: 2 }}>
            {`${plan.workoutCount} ${plan.workoutCount === 1 ? 'treino' : 'treinos'}`}
          </DSText>
        </View>
        <IconButton icon="edit" accessibilityLabel={`Editar ${plan.name}`} onPress={() => router.push(`/plan/edit?id=${plan.id}`)} />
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
        const names = items.slice(0, 2).map((e) => e.exerciseName).join(', ') + (items.length > 2 ? '…' : '');
        const meta = items.length ? `${items.length} ${items.length === 1 ? 'exercício' : 'exercícios'} · ${names}` : 'Sem exercícios';
        const loading = starting === workout.id;
        return (
          <Stagger key={workout.id} index={i} animate={load.animate} style={[row, { flexDirection: 'row', alignItems: 'center', gap: ds.spacing.md, borderTopWidth: 1, borderTopColor: c.border.subtle }]}>
            <View style={{ flex: 1, minWidth: 0 }}>
              <DSText variant="text" numberOfLines={1}>
                {workout.name}
              </DSText>
              <DSText variant="meta" numberOfLines={1} style={{ marginTop: 2 }}>
                {meta}
              </DSText>
            </View>
            {canStart ? <StartPill label={`Iniciar ${workout.name}`} loading={loading} onPress={() => !starting && onStart(workout.id!)} /> : null}
          </Stagger>
        );
      })}
    </Card>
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
