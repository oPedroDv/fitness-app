import { router } from 'expo-router';
import { View } from 'react-native';

import { useAccount } from '@/features/account';
import { CommunityHomeCard } from '@/features/community';
import { useDailyMeals } from '@/features/nutrition';
import { ProfileCompletionCard } from '@/features/onboarding';
import { useMeasurements } from '@/features/progress';
import { clock, LiveCapsule, sessionProgress, useCurrentSession, useSessionHistory, useStartSession, useWeeklySummary } from '@/features/training';
import { localDate } from '@/lib/format';
import { useNow } from '@/lib/use-now';
import { DSScreen, DSText, ds, useContentLoad } from '@/ui/inoveo';

import { BodyCard, HomeHeader, IndicatorRow, NutritionPlate, TodayHero, type TodayPlan, WeekStrip } from '../components/home-sections';
import { dateLine, durationParts, estimatedDuration, percentDelta, volumeParts, weekDays, weekPercent, weightChange } from '../model/home-summary';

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

const shortDate = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long' });

/**
 * Início Instrumento (ADR 0005 do app; mock "Início" no canvas): data e saudação → treino de hoje (ou a sessão em
 * andamento na Cápsula) → semana em Lâminas → 3 indicadores → evolução física → nutrição → comunidade. Mesmos dados e
 * ações do Início anterior; sem metas e sem água (ADR 0003).
 */
export function HomeScreen() {
  const account = useAccount();
  const current = useCurrentSession();
  const summary = useWeeklySummary();
  const history = useSessionHistory();
  const meals = useDailyMeals(localDate());
  const weight = useMeasurements('BODY_WEIGHT');
  const start = useStartSession();
  const now = useNow(1000);
  const today = new Date(now);

  const summaryLoad = useContentLoad(summary.isPending || current.isPending);
  const mealsLoad = useContentLoad(meals.isPending);
  const weightLoad = useContentLoad(weight.isPending);

  const refresh = () =>
    Promise.all([account.refetch(), current.refetch(), summary.refetch(), history.refetch(), meals.refetch(), weight.refetch()]);
  const name = account.data?.displayName;
  const firstName = name?.split(' ')[0];

  const weeks = summary.data?.weeks ?? [];
  const plan = summary.data?.plan;
  const next = summary.data?.nextWorkout;
  const thisWeek = weeks[weeks.length - 1];
  const lastWeek = weeks[weeks.length - 2];

  const session = current.data;
  const progress = session ? sessionProgress(session) : null;

  const duration = estimatedDuration(next?.averageDurationSeconds);
  const exercises = next?.exerciseCount ?? 0;
  const todayPlan: TodayPlan = next
    ? {
        name: next.name ?? 'Treino',
        detail: plan?.name ?? null,
        meta: [`${exercises} ${exercises === 1 ? 'exercício' : 'exercícios'}`, duration?.replace('~', 'cerca de')].filter(Boolean).join(' · '),
      }
    : { name: 'Treino livre', detail: null, meta: 'Monte a sessão enquanto treina' };

  const startToday = () => {
    if (session?.id) return router.push(`/session/${session.id}`);
    if (start.isPending) return;
    start.mutate(next ? { planId: next.planId, workoutId: next.workoutId } : {}, {
      onSuccess: (s) => s.id && router.push(`/session/${s.id}`),
    });
  };

  const week = weekDays(history.data?.items ?? [], today);
  const time = durationParts(thisWeek?.durationSeconds ?? 0);
  const volume = volumeParts(thisWeek?.volumeKg ?? 0);

  const weights = (weight.data?.items ?? []).slice(0, 8).reverse();
  const first = weights[0];
  const last = weights[weights.length - 1];
  const lastIsToday = last?.measuredAt && localDate(0, new Date(last.measuredAt)) === localDate(0, today);

  return (
    <DSScreen padding={ds.layout.screenMargin} gap={28} refreshing={account.isRefetching || summary.isRefetching} onRefresh={refresh}>
      <HomeHeader
        date={dateLine(today)}
        greeting={`${greeting(today.getHours())}${firstName ? `, ${firstName}` : ''}`}
        initials={initialsOf(name)}
      />

      {session ? (
        <LiveCapsule
          name={session.workoutName ?? 'Treino livre'}
          elapsed={clock(session.startedAt ? (now - new Date(session.startedAt).getTime()) / 1000 : 0)}
          done={progress?.done ?? 0}
          total={progress?.total ?? 0}
          onOpen={startToday}
        />
      ) : (
        <TodayHero plan={todayPlan} loading={summaryLoad.skeleton} starting={start.isPending} error={start.error?.message} onStart={startToday} />
      )}

      <WeekStrip
        minutes={week.minutes}
        today={week.today}
        sessions={thisWeek?.sessions ?? 0}
        planPercent={weekPercent(thisWeek, plan?.plannedSets)}
        loading={summaryLoad.skeleton}
      />

      <IndicatorRow
        loading={summaryLoad.skeleton}
        items={[
          { value: volume.value, unit: volume.unit, label: 'Volume', delta: percentDelta(thisWeek?.volumeKg, lastWeek?.volumeKg) },
          { value: time.value, unit: time.unit, label: 'Tempo total' },
          { value: String(thisWeek?.setsDone ?? 0), label: 'Séries feitas' },
        ]}
      />

      <ProfileCompletionCard />

      <View style={{ gap: ds.layout.groupGap }}>
        <BodyCard
          loading={weightLoad.skeleton}
          values={weights.map((m) => m.value ?? 0)}
          unit={last?.unit ?? 'kg'}
          change={weightChange(first?.value, last?.value, last?.unit ?? 'kg')}
          since={first?.measuredAt ? shortDate.format(new Date(first.measuredAt)) : undefined}
          until={lastIsToday ? 'Hoje' : last?.measuredAt ? shortDate.format(new Date(last.measuredAt)) : undefined}
        />
        <NutritionPlate
          loading={mealsLoad.skeleton}
          meals={meals.data?.meals ?? []}
          kcal={meals.data?.energyKcal?.total}
          protein={meals.data?.proteinGrams?.total}
          carbs={meals.data?.carbohydrateGrams?.total}
          fat={meals.data?.fatGrams?.total}
          now={today}
        />
        <CommunityHomeCard />
      </View>

      {summary.error ? (
        <DSText variant="meta" tone="error">
          {summary.error.message}
        </DSText>
      ) : null}
    </DSScreen>
  );
}
