import { View } from 'react-native';

import { CommunityHomeCard } from '@/features/community';
import { ProfileCompletionCard } from '@/features/onboarding';
import { LiveCapsule, usePlan } from '@/features/training';
import { DSScreen, DSText, ds, Skeleton, SkeletonGroup, SkeletonText, useDS } from '@/ui/inoveo';

import { averageSeconds, durationParts, percentDelta, splitWorkoutName, upcomingWorkout, volumeParts, weekWorkouts, WEEK_DAYS } from '../model/home-summary';
import type { HomeData } from '../use-home-data';
import { BodyCard, NutritionPlate, StartButton } from './home-sections';

const { fixed, blade } = ds;

/** Exercícios mostrados ao lado do treino de hoje; o resto vira "e mais N". */
const MAX_EXERCISES = 7;

/**
 * Início em tela larga (web; mock "Início" da página Versão web do canvas): saudação → treino de hoje com os
 * exercícios ao lado (ou a sessão em andamento na Cápsula) → semana com o treino de cada dia e três números → evolução
 * física e nutrição lado a lado → comunidade. Mesmos dados, ações e destinos do Início do celular.
 */
export function HomeWide({ home }: { home: HomeData }) {
  const { loading } = home;
  return (
    <DSScreen padding={ds.wide.margin} gap={48} bottomInset={72} maxWidth={ds.wide.content} refreshing={home.refreshing} onRefresh={home.refresh}>
      <View style={{ gap: ds.spacing.xs, paddingTop: ds.spacing.xl }}>
        <DSText variant="text" tone="secondary">
          {home.date}
        </DSText>
        <DSText variant="pageTitle" accessibilityRole="header">
          {home.greeting}
        </DSText>
      </View>

      {home.live ? <LiveCapsule {...home.live} onOpen={home.startToday} wide /> : <TodayWide home={home} />}

      <WeekWide home={home} />

      <ProfileCompletionCard />

      <View style={{ gap: 20 }}>
        <View style={{ flexDirection: 'row', gap: 20 }}>
          <View style={{ flex: 1.35, minWidth: 0 }}>
            <BodyCard wide loading={loading.weight} {...home.body} />
          </View>
          <View style={{ flex: 1, minWidth: 0 }}>
            <NutritionPlate wide loading={loading.meals} {...home.nutrition} now={home.now} />
          </View>
        </View>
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

/** Treino de hoje: o nome gigante, a posição dele no plano como número fantasma e a lista de exercícios. */
function TodayWide({ home }: { home: HomeData }) {
  const { c } = useDS();
  const plan = usePlan(home.next?.planId);
  const upcoming = upcomingWorkout(plan.data, home.next?.workoutId);
  if (home.loading.summary) {
    return (
      <SkeletonGroup style={{ gap: ds.spacing.lg }}>
        <SkeletonText variant="meta" width={130} />
        <SkeletonText variant="displayWide" width="45%" />
        <Skeleton width={420} height={72} radius={36} />
      </SkeletonGroup>
    );
  }
  const [main, second] = splitWorkoutName(home.plan.name);
  const rest = (upcoming?.exercises.length ?? 0) - MAX_EXERCISES;
  return (
    <View accessibilityLabel="Treino de hoje" style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 64 }}>
      {upcoming ? (
        <View aria-hidden pointerEvents="none" style={{ position: 'absolute', left: '30%', top: -60 }}>
          <DSText variant="ghostWide" numeric style={{ color: c.text.primary, opacity: 0.045 }}>
            {String(upcoming.position).padStart(2, '0')}
          </DSText>
        </View>
      ) : null}
      <View style={{ flex: 1.2, minWidth: 0 }}>
        <DSText variant="overline" tone="secondary">
          Treino de hoje
        </DSText>
        <View style={{ marginTop: ds.spacing.lg }}>
          <DSText variant="displayWide">{main}</DSText>
          {second ? (
            <DSText variant="displayWideLight" tone="secondary">
              {second}
            </DSText>
          ) : null}
        </View>
        {home.plan.detail ? (
          <DSText variant="text" tone="secondary" style={{ marginTop: 20 }}>
            {home.plan.detail}
          </DSText>
        ) : null}
        <StartButton
          meta={home.plan.meta}
          starting={home.starting}
          onStart={home.startToday}
          style={{ marginTop: ds.spacing.xxl, width: '100%', maxWidth: 420 }}
        />
        {home.startError ? (
          <DSText variant="meta" tone="error" style={{ marginTop: ds.spacing.sm }}>
            {home.startError}
          </DSText>
        ) : null}
      </View>
      {upcoming?.exercises.length ? (
        <View style={{ flex: 1, minWidth: 0 }}>
          <DSText variant="labelStrong" accessibilityRole="header">
            O que vem pela frente
          </DSText>
          <View role="list" style={{ marginTop: ds.spacing.sm }}>
            {upcoming.exercises.slice(0, MAX_EXERCISES).map((exercise, i) => (
              <View
                key={i}
                role="listitem"
                style={{ flexDirection: 'row', alignItems: 'center', gap: ds.spacing.lg, paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: c.border.subtle }}>
                <View style={{ width: 6, height: 22, marginLeft: 5, borderRadius: 2, backgroundColor: c.border.strong, transform: [{ skewX: blade.skew }] }} />
                <DSText variant="text" numberOfLines={1} style={{ flex: 1 }}>
                  {exercise.name}
                </DSText>
                <DSText variant="label" tone="secondary" numeric>
                  {exercise.effort}
                </DSText>
                <DSText variant="labelStrong" numeric style={{ width: 68, textAlign: 'right' }}>
                  {exercise.load ?? ''}
                </DSText>
              </View>
            ))}
          </View>
          {rest > 0 ? (
            <DSText variant="label" tone="secondary" style={{ marginTop: ds.spacing.md }}>
              {`e mais ${rest} ${rest === 1 ? 'exercício' : 'exercícios'}`}
            </DSText>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

/** Semana: uma Lâmina por dia com o treino feito embaixo (hoje em verde) e os três números da semana ao lado. */
function WeekWide({ home }: { home: HomeData }) {
  const { c } = useDS();
  const { thisWeek, lastWeek } = home;
  if (home.loading.summary) return <Skeleton width="100%" height={140} radius={ds.radius.control} />;
  const names = weekWorkouts(home.sessions, home.now);
  const { today } = home.week;
  const sessions = thisWeek?.sessions ?? 0;
  const volume = volumeParts(thisWeek?.volumeKg ?? 0);
  const average = averageSeconds(thisWeek);
  const time = average != null ? durationParts(average) : { value: '–' };
  const caption = (i: number) => {
    if (names[i]) return names[i];
    if (i < today) return 'Sem treino';
    return i === today && home.next ? splitWorkoutName(home.next.name ?? 'Treino')[0] : '';
  };
  const numbers = [
    { value: String(sessions), label: sessions === 1 ? 'treino na semana' : 'treinos na semana', note: home.planPercent != null ? `${home.planPercent}% do plano` : null },
    { ...volume, label: 'volume total', note: percentDelta(thisWeek?.volumeKg, lastWeek?.volumeKg) },
    { ...time, label: 'tempo médio', note: null },
  ];
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: ds.spacing.xl, paddingTop: 40, borderTopWidth: 1, borderTopColor: c.border.subtle }}>
      <View role="list" aria-label="Treinos da semana" style={{ flex: 1, minWidth: 0, flexDirection: 'row', gap: ds.spacing.sm }}>
        {names.map((name, i) => {
          const isToday = i === today;
          return (
            <View key={i} role="listitem" style={{ flex: 1, minWidth: 0, gap: 14 }}>
              <View
                style={{
                  width: 34,
                  height: 84,
                  marginLeft: 20,
                  borderRadius: 6,
                  transform: [{ skewX: blade.skew }],
                  backgroundColor: name ? (isToday ? fixed.pulse.fill : c.text.primary) : isToday ? 'transparent' : c.layer.raised,
                  borderWidth: isToday && !name ? 2 : 0,
                  borderColor: c.brand.primary,
                }}
              />
              <View style={{ gap: 2 }}>
                <DSText variant="labelStrong" tone={isToday ? 'brand' : name ? 'primary' : 'secondary'}>
                  {isToday ? 'Hoje' : WEEK_DAYS[i]}
                </DSText>
                <DSText variant="meta" tone="secondary" numberOfLines={2}>
                  {caption(i)}
                </DSText>
              </View>
            </View>
          );
        })}
      </View>
      <View style={{ flexDirection: 'row' }}>
        {numbers.map((n: { value: string; unit?: string; label: string; note: string | null }) => (
          <View key={n.label} style={{ gap: 6, paddingHorizontal: ds.spacing.xl, borderLeftWidth: 1, borderLeftColor: c.border.subtle }}>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 4 }}>
              <DSText variant="statWide" numeric>
                {n.value}
              </DSText>
              {n.unit ? (
                <DSText variant="unit" tone="secondary">
                  {n.unit}
                </DSText>
              ) : null}
            </View>
            <DSText variant="label" tone="secondary">
              {n.label}
            </DSText>
            {/* Linha sempre presente: mantém os três números alinhados. */}
            <DSText variant="captionStrong" tone="brand">
              {n.note ?? ' '}
            </DSText>
          </View>
        ))}
      </View>
    </View>
  );
}
