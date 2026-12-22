import { View } from 'react-native';

import { CommunityHomeCard } from '@/features/community';
import { ProfileCompletionCard } from '@/features/onboarding';
import { LiveCapsule, muscleSummary, useExerciseCatalog, usePlan } from '@/features/training';
import { DSScreen, DSText, ds, useWideLayout } from '@/ui/inoveo';

import { BodyCard, HomeHeader, IndicatorRow, NutritionPlate, TodayHero, WeekStrip } from '../components/home-sections';
import { HomeWide } from '../components/home-wide';
import { averageSeconds, durationParts, percentDelta, upcomingWorkout, volumeParts } from '../model/home-summary';
import { useHomeData } from '../use-home-data';

/**
 * Início Instrumento (ADR 0005 do app; mock "Início" no canvas): data e saudação → treino de hoje (ou a sessão em
 * andamento na Cápsula) → semana em Lâminas → 3 indicadores → evolução física → nutrição → comunidade. Mesmos dados e
 * ações do Início anterior; sem metas e sem água (ADR 0003). Em tela larga (web), os mesmos dados em `HomeWide`.
 */
export function HomeScreen() {
  const wide = useWideLayout();
  const home = useHomeData();
  const plan = usePlan(wide ? undefined : home.next?.planId);
  const catalog = useExerciseCatalog();
  if (wide) return <HomeWide home={home} />;

  const { loading, thisWeek, lastWeek } = home;
  const average = averageSeconds(thisWeek);
  const time = durationParts(average ?? 0);
  const volume = volumeParts(thisWeek?.volumeKg ?? 0);
  // Mock "Início": posição do treino no plano (número fantasma), grupos musculares dele e "/4" treinos na semana.
  const upcoming = upcomingWorkout(plan.data, home.next?.workoutId);
  const nextWorkout = plan.data?.workouts?.find((w) => w.id === home.next?.workoutId);
  const muscleOf = new Map((catalog.data?.items ?? []).map((e) => [e.id, e.muscleGroup]));
  const muscles = muscleSummary((nextWorkout?.exercises ?? []).map((e) => muscleOf.get(e.exerciseId)));
  const today = home.next && muscles ? { ...home.plan, detail: muscles.charAt(0).toUpperCase() + muscles.slice(1) } : home.plan;
  const planned = plan.data?.workouts?.length || null;
  return (
    <DSScreen padding={ds.layout.screenMargin} gap={28} refreshing={home.refreshing} onRefresh={home.refresh}>
      <HomeHeader date={home.date} greeting={home.greeting} initials={home.initials} />

      {home.live ? (
        <LiveCapsule {...home.live} onOpen={home.startToday} />
      ) : (
        <TodayHero plan={today} ghost={upcoming?.position} loading={loading.summary} starting={home.starting} error={home.startError} onStart={home.startToday} />
      )}

      <WeekStrip
        minutes={home.week.minutes}
        today={home.week.today}
        sessions={thisWeek?.sessions ?? 0}
        planned={planned}
        loading={loading.summary}
      />

      <IndicatorRow
        loading={loading.summary}
        items={[
          // Mock: Volume total · Recordes na semana · Tempo médio por sessão. Sem dado de recordes na API, o do meio
          // fica com as séries feitas.
          {
            value: volume.value,
            unit: volume.unit,
            label: 'Volume total',
            delta: thisWeek?.volumeKg ? percentDelta(thisWeek.volumeKg, lastWeek?.volumeKg) : null,
          },
          { value: String(thisWeek?.setsDone ?? 0), label: 'Séries feitas' },
          { value: average ? time.value : '0', unit: average ? time.unit : 'min', label: 'Tempo médio por sessão' },
        ]}
      />

      <ProfileCompletionCard />

      <View style={{ gap: ds.layout.groupGap }}>
        <BodyCard loading={loading.weight} {...home.body} />
        <NutritionPlate loading={loading.meals} {...home.nutrition} now={home.now} />
        <CommunityHomeCard />
      </View>

      {home.error ? (
        <DSText variant="meta" tone="error">
          {home.error}
        </DSText>
      ) : null}
    </DSScreen>
  );
}
