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
import { DSScreen, DSText, useDS } from '@/ui/inoveo';

import { AppHeader } from '../components/app-header';
import { MetricCard } from '../components/metric-card';
import { NutritionCard } from '../components/nutrition-card';
import { type TodayWorkout, TodayWorkoutCard } from '../components/today-workout-card';
import { WeeklyProgressCard } from '../components/weekly-progress-card';
import { estimatedDuration, formatMinutes, formatVolume, weekProgress } from '../model/home-summary';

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
 * nutrição. Sem metas, sem água e sem Comunidade (ADR 0003).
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

  return (
    <DSScreen refreshing={account.isRefetching || summary.isRefetching} onRefresh={refresh}>
      <AppHeader initials={initialsOf(name)} />

      <View style={{ paddingTop: 8, paddingBottom: 6 }}>
        <DSText variant="display">
          {greeting(new Date(now).getHours())}
          {firstName ? (
            <>
              {', '}
              <DSText variant="display" tone="brand">{`${firstName}!`}</DSText>
            </>
          ) : null}
        </DSText>
        <DSText tone="secondary" style={{ marginTop: 8, fontSize: 15, lineHeight: 21 }}>
          Continue evoluindo. Você está indo muito bem! 💪
        </DSText>
      </View>

      <WeeklyProgressCard series={progress.series} current={progress.current} delta={progress.delta} hasPlan={!!plan} />

      <TodayWorkoutCard
        workout={today}
        starting={start.isPending}
        error={start.error?.message}
        onStart={startToday}
        onOpen={() => router.push('/training')}
      />

      <ProfileCompletionCard />

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <MetricCard
          icon="fitness-center"
          value={formatVolume(thisWeek?.volumeKg ?? 0)}
          unit="kg"
          label="Volume semanal"
          trend={weeks.map((w) => w.volumeKg ?? 0)}
          onPress={() => router.push('/training')}
        />
        <MetricCard
          icon="schedule"
          value={formatMinutes(thisWeek?.durationSeconds ?? 0)}
          label="Tempo semanal"
          trend={weeks.map((w) => w.durationSeconds ?? 0)}
          onPress={() => router.push('/training')}
        />
        <MetricCard
          icon="monitor-weight"
          value={lastWeight ? formatNumber(lastWeight.value) : '—'}
          unit={lastWeight ? (lastWeight.unit ?? 'kg') : undefined}
          label="Peso corporal"
          trend={weights.map((m) => m.value ?? 0)}
          onPress={() => router.push('/training?view=progress')}
        />
      </View>

      <NutritionCard
        mealCount={meals.data?.meals?.length ?? 0}
        kcal={meals.data?.energyKcal}
        protein={meals.data?.proteinGrams}
        carbs={meals.data?.carbohydrateGrams}
        fat={meals.data?.fatGrams}
        onOpen={() => router.push('/dashboard')}
      />
      <CommunityHomeCard />
      {summary.error ? (
        <DSText variant="caption" tone="error" style={{ color: c.feedback.error }}>
          {summary.error.message}
        </DSText>
      ) : null}
    </DSScreen>
  );
}
