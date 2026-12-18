import { router } from 'expo-router';
import { View } from 'react-native';

import { useAccount } from '@/features/account';
import { CommunityHomeCard } from '@/features/community';
import { useDailyMeals } from '@/features/nutrition';
import { ProfileCompletionCard } from '@/features/onboarding';
import { useMeasurements } from '@/features/progress';
import { clock, progressText, sessionProgress, useCurrentSession, useStartSession, useWeeklySummary } from '@/features/training';
import { formatNumber, localDate } from '@/lib/format';
import { useNow } from '@/lib/use-now';
import { DSScreen, DSText, ds, SkeletonText, useContentLoad, useDS } from '@/ui/inoveo';

import { AppHeader } from '../components/app-header';
import { MetricCard } from '../components/metric-card';
import { NutritionCard } from '../components/nutrition-card';
import { type TodayWorkout, TodayWorkoutCard } from '../components/today-workout-card';
import { WeeklyProgressCard } from '../components/weekly-progress-card';
import { durationParts, estimatedDuration, formatVolume, weekLine, weekProgress } from '../model/home-summary';

function greeting(hour: number) {
  if (hour < 12) return 'Bom dia';
  if (hour < 18) return 'Boa tarde';
  return 'Boa noite';
}

function initialsOf(name: string | undefined) {
  const parts = (name ?? '').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
}

/**
 * Início INOVEO (plano, fase 3): cabeçalho → saudação → progresso da semana → treino de hoje → 3 indicadores →
 * nutrição → comunidade. Sem metas e sem água (ADR 0003). Hierarquia do ADR 0004 do app: o treino de hoje é o card de
 * destaque; margem 20, 12 entre cards e 24 depois da saudação.
 */
export function HomeScreen() {
  const { c } = useDS();
  const account = useAccount();
  const current = useCurrentSession();
  const summary = useWeeklySummary();
  const meals = useDailyMeals(localDate());
  const weight = useMeasurements('BODY_WEIGHT');
  const start = useStartSession();
  const now = useNow(1000);

  const summaryLoad = useContentLoad(summary.isPending || current.isPending);
  const mealsLoad = useContentLoad(meals.isPending);
  const weightLoad = useContentLoad(weight.isPending);

  const refresh = () => Promise.all([account.refetch(), current.refetch(), summary.refetch(), meals.refetch(), weight.refetch()]);
  const name = account.data?.displayName;
  const firstName = name?.split(' ')[0];

  const weeks = summary.data?.weeks ?? [];
  const plan = summary.data?.plan;
  const next = summary.data?.nextWorkout;
  const progress = weekProgress(weeks, plan?.plannedSets);
  const thisWeek = weeks[weeks.length - 1];

  const session = current.data;
  const today: TodayWorkout = session
    ? {
        kicker: 'Sessão em andamento',
        active: true,
        name: session.workoutName ?? 'Treino livre',
        meta: [
          { icon: 'timer', text: clock(session.startedAt ? (now - new Date(session.startedAt).getTime()) / 1000 : 0) },
          { icon: 'check-circle', text: progressText(sessionProgress(session)) },
        ],
        cta: 'Continuar treino',
      }
    : next
      ? {
          kicker: 'Seu treino de hoje',
          name: next.name ?? 'Treino',
          meta: [
            ...(estimatedDuration(next.averageDurationSeconds) ? [{ icon: 'schedule' as const, text: estimatedDuration(next.averageDurationSeconds)! }] : []),
            { icon: 'format-list-bulleted', text: `${next.exerciseCount ?? 0} ${next.exerciseCount === 1 ? 'exercício' : 'exercícios'}` },
          ],
          cta: 'Iniciar treino',
        }
      : { kicker: 'Seu treino de hoje', name: 'Treino livre', meta: [{ icon: 'edit', text: 'Monte a sessão enquanto treina' }], cta: 'Iniciar treino' };

  const startToday = () => {
    if (session?.id) return router.push(`/session/${session.id}`);
    if (start.isPending) return;
    start.mutate(next ? { planId: next.planId, workoutId: next.workoutId } : {}, {
      onSuccess: (s) => s.id && router.push(`/session/${s.id}`),
    });
  };

  const weights = (weight.data?.items ?? []).slice(0, 8).reverse();
  const lastWeight = weights[weights.length - 1];
  const time = durationParts(thisWeek?.durationSeconds ?? 0);

  return (
    <DSScreen
      padding={ds.layout.screenMargin}
      gap={ds.layout.groupGap}
      refreshing={account.isRefetching || summary.isRefetching}
      onRefresh={refresh}>
      <AppHeader initials={initialsOf(name)} />

      <View style={{ paddingTop: ds.spacing.sm, marginBottom: ds.spacing.md }}>
        <DSText variant="greeting">
          {greeting(new Date(now).getHours())}
          {firstName ? (
            <>
              {', '}
              <DSText variant="greeting" tone="brand">{`${firstName}!`}</DSText>
            </>
          ) : null}
        </DSText>
        {summaryLoad.skeleton ? (
          <SkeletonText variant="text" width="65%" style={{ marginTop: ds.spacing.sm }} />
        ) : (
          <DSText variant="text" tone="secondary" style={{ marginTop: ds.spacing.sm }}>
            {weekLine(thisWeek)}
          </DSText>
        )}
      </View>

      <WeeklyProgressCard series={progress.series} current={progress.current} delta={progress.delta} hasPlan={!!plan} loading={summaryLoad.skeleton} />

      <TodayWorkoutCard
        workout={today}
        loading={summaryLoad.skeleton}
        starting={start.isPending}
        error={start.error?.message}
        onStart={startToday}
        onOpen={() => router.push('/training')}
      />

      <ProfileCompletionCard />

      <View style={{ flexDirection: 'row', gap: ds.layout.groupGap }}>
        <MetricCard
          icon="fitness-center"
          color={c.data.training}
          value={formatVolume(thisWeek?.volumeKg ?? 0)}
          unit="kg"
          label="Volume semanal"
          loading={summaryLoad.skeleton}
          trend={weeks.map((w) => w.volumeKg ?? 0)}
          onPress={() => router.push('/training')}
        />
        <MetricCard
          icon="schedule"
          color={c.data.time}
          value={time.value}
          unit={time.unit}
          label="Tempo semanal"
          loading={summaryLoad.skeleton}
          trend={weeks.map((w) => w.durationSeconds ?? 0)}
          onPress={() => router.push('/training')}
        />
        <MetricCard
          icon="monitor-weight"
          color={c.data.body}
          value={lastWeight ? formatNumber(lastWeight.value) : '—'}
          unit={lastWeight ? (lastWeight.unit ?? 'kg') : undefined}
          label={lastWeight ? 'Peso corporal' : 'Registre seu peso'}
          loading={weightLoad.skeleton}
          trend={weights.map((m) => m.value ?? 0)}
          onPress={() => router.push('/training?view=progress')}
        />
      </View>

      <NutritionCard
        mealCount={meals.data?.meals?.length ?? 0}
        loading={mealsLoad.skeleton}
        kcal={meals.data?.energyKcal}
        protein={meals.data?.proteinGrams}
        carbs={meals.data?.carbohydrateGrams}
        fat={meals.data?.fatGrams}
        onOpen={() => router.push('/dashboard')}
      />
      <CommunityHomeCard />
      {summary.error ? (
        <DSText variant="meta" tone="error">
          {summary.error.message}
        </DSText>
      ) : null}
    </DSScreen>
  );
}
