import { router } from 'expo-router';

import { useAccount } from '@/features/account';
import { useDailyMeals } from '@/features/nutrition';
import { useMeasurements } from '@/features/progress';
import { clock, sessionProgress, useCurrentSession, useSessionHistory, useStartSession, useWeeklySummary } from '@/features/training';
import { initialsOf, localDate } from '@/lib/format';
import { useNow } from '@/lib/use-now';
import { useContentLoad } from '@/ui/inoveo';

import { dateLine, estimatedDuration, weekDays, weekPercent, weightChange } from './model/home-summary';

export type TodayPlan = { name: string; detail: string | null; meta: string };

function greeting(hour: number) {
  if (hour < 12) return 'Bom dia';
  if (hour < 18) return 'Boa tarde';
  return 'Boa noite';
}

const shortDate = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long' });

/** Dados e ações do Início, os mesmos no celular e em tela larga. */
export function useHomeData() {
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

  const weights = (weight.data?.items ?? []).slice(0, 8).reverse();
  const first = weights[0];
  const last = weights[weights.length - 1];
  const lastIsToday = last?.measuredAt && localDate(0, new Date(last.measuredAt)) === localDate(0, today);

  return {
    now: today,
    date: dateLine(today),
    greeting: `${greeting(today.getHours())}${firstName ? `, ${firstName}` : ''}`,
    initials: initialsOf(name),
    refreshing: account.isRefetching || summary.isRefetching,
    refresh,
    loading: { summary: summaryLoad.skeleton, meals: mealsLoad.skeleton, weight: weightLoad.skeleton },
    error: summary.error?.message,
    live: session
      ? {
          name: session.workoutName ?? 'Treino livre',
          elapsed: clock(session.startedAt ? (now - new Date(session.startedAt).getTime()) / 1000 : 0),
          done: progress?.done ?? 0,
          total: progress?.total ?? 0,
        }
      : null,
    plan: todayPlan,
    next,
    startToday,
    starting: start.isPending,
    startError: start.error?.message,
    sessions: history.data?.items ?? [],
    week,
    thisWeek,
    lastWeek,
    planPercent: weekPercent(thisWeek, plan?.plannedSets),
    body: {
      values: weights.map((m) => m.value ?? 0),
      unit: last?.unit ?? 'kg',
      change: weightChange(first?.value, last?.value, last?.unit ?? 'kg'),
      since: first?.measuredAt ? shortDate.format(new Date(first.measuredAt)) : undefined,
      until: lastIsToday ? 'Hoje' : last?.measuredAt ? shortDate.format(new Date(last.measuredAt)) : undefined,
    },
    nutrition: {
      meals: meals.data?.meals ?? [],
      kcal: meals.data?.energyKcal?.total,
      protein: meals.data?.proteinGrams?.total,
      carbs: meals.data?.carbohydrateGrams?.total,
      fat: meals.data?.fatGrams?.total,
    },
  };
}

export type HomeData = ReturnType<typeof useHomeData>;
