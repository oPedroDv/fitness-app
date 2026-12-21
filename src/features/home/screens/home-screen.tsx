import { View } from 'react-native';

import { CommunityHomeCard } from '@/features/community';
import { ProfileCompletionCard } from '@/features/onboarding';
import { LiveCapsule } from '@/features/training';
import { DSScreen, DSText, ds, useWideLayout } from '@/ui/inoveo';

import { BodyCard, HomeHeader, IndicatorRow, NutritionPlate, TodayHero, WeekStrip } from '../components/home-sections';
import { HomeWide } from '../components/home-wide';
import { durationParts, percentDelta, volumeParts } from '../model/home-summary';
import { useHomeData } from '../use-home-data';

/**
 * Início Instrumento (ADR 0005 do app; mock "Início" no canvas): data e saudação → treino de hoje (ou a sessão em
 * andamento na Cápsula) → semana em Lâminas → 3 indicadores → evolução física → nutrição → comunidade. Mesmos dados e
 * ações do Início anterior; sem metas e sem água (ADR 0003). Em tela larga (web), os mesmos dados em `HomeWide`.
 */
export function HomeScreen() {
  const wide = useWideLayout();
  const home = useHomeData();
  if (wide) return <HomeWide home={home} />;

  const { loading, thisWeek, lastWeek } = home;
  const time = durationParts(thisWeek?.durationSeconds ?? 0);
  const volume = volumeParts(thisWeek?.volumeKg ?? 0);
  return (
    <DSScreen padding={ds.layout.screenMargin} gap={28} refreshing={home.refreshing} onRefresh={home.refresh}>
      <HomeHeader date={home.date} greeting={home.greeting} initials={home.initials} />

      {home.live ? (
        <LiveCapsule {...home.live} onOpen={home.startToday} />
      ) : (
        <TodayHero plan={home.plan} loading={loading.summary} starting={home.starting} error={home.startError} onStart={home.startToday} />
      )}

      <WeekStrip
        minutes={home.week.minutes}
        today={home.week.today}
        sessions={thisWeek?.sessions ?? 0}
        planPercent={home.planPercent}
        loading={loading.summary}
      />

      <IndicatorRow
        loading={loading.summary}
        items={[
          { value: volume.value, unit: volume.unit, label: 'Volume', delta: percentDelta(thisWeek?.volumeKg, lastWeek?.volumeKg) },
          { value: time.value, unit: time.unit, label: 'Tempo total' },
          { value: String(thisWeek?.setsDone ?? 0), label: 'Séries feitas' },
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
