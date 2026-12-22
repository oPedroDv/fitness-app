import { router, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

import { formatLongDay, formatNumber, signedChange, splitWorkoutName } from '@/lib/format';
import {
  AreaChart,
  AreaChartSkeleton,
  Blade,
  Card,
  DSScreen,
  DSStackHeader,
  DSText,
  ds,
  EmptyState,
  Icon,
  Metric,
  Press,
  SkeletonGroup,
  SkeletonText,
  useContentLoad,
  useDS,
} from '@/ui/inoveo';

import { useExercise, useExerciseEvolution, useSessionHistory } from '../api';
import { MUSCLE_GROUP } from '../model/catalog';
import { EVOLUTION_MEANING, formatEvolutionValue } from '../model/evolution';
import { oneRmSeries, setLabel } from '../model/session-summary';

const dayMonth = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long' });
const isToday = (iso?: string) => !!iso && new Date(iso).toDateString() === new Date().toDateString();
/** "Hoje" ou "14 de dezembro". */
const shortDay = (iso?: string) => (!iso ? '' : isToday(iso) ? 'Hoje' : dayMonth.format(new Date(iso)));

/**
 * UC-TR-16 (ADR 0020), Instrumento (ADR 0005 do app): o 1RM estimado é o numeral da tela (força); nos outros tipos, o
 * último valor. Embaixo, o gráfico numa placa, o recorde em linha com Lâmina e as sessões anteriores com a melhor série.
 */
export function ExerciseEvolutionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { c } = useDS();
  const exercise = useExercise(id);
  const evolution = useExerciseEvolution(id);
  // Mock "Exercício": cada sessão anterior diz o treino ("Superior A · melhor série …"); o nome vem do histórico recente.
  const history = useSessionHistory();
  const workoutOf = new Map((history.data?.items ?? []).map((s) => [s.id, s.workoutName ? splitWorkoutName(s.workoutName)[0] : null]));
  const load = useContentLoad(evolution.isPending);
  const e = evolution.data;
  const unit = e?.unit;
  const points = e?.points ?? [];
  const best = e?.personalBest;
  const name = exercise.data?.name ?? 'Exercício';
  const group = exercise.data?.custom ? 'Personalizado' : MUSCLE_GROUP[exercise.data?.muscleGroup ?? ''];

  // Força: o numeral é o 1RM estimado de cada sessão. Outros tipos: o valor principal de cada sessão.
  const oneRm = unit === 'kg' ? oneRmSeries(points) : [];
  const useOneRm = oneRm.length > 0;
  const series = useOneRm ? oneRm : points.map((p) => ({ startedAt: p.startedAt, value: p.value ?? 0 }));
  const first = series[0];
  const last = series[series.length - 1];
  const heroLabel = useOneRm ? '1RM estimado' : unit ? EVOLUTION_MEANING[unit] : 'Evolução';
  const heroValue = useOneRm ? formatNumber(last?.value) : formatEvolutionValue(last?.value, unit);
  const change = series.length > 1 ? signedChange(last.value - first.value, unit === 'kg' ? 'kg' : unit === 'km' ? 'km' : undefined) : null;
  const sessions = series.length;
  const topSet = (p: { loadKg?: number; value?: number; reps?: number }) =>
    unit === 'kg' ? setLabel({ loadKg: p.loadKg ?? p.value, reps: p.reps }) : formatEvolutionValue(p.value, unit);
  const bestText = best ? topSet(best) : '';

  return (
    <DSScreen
      padding={ds.layout.screenMargin}
      gap={ds.layout.sectionGap}
      bottomInset={40}
      refreshing={evolution.isRefetching}
      onRefresh={() => evolution.refetch()}
      header={<DSStackHeader onBack={() => router.back()} />}>
      <View style={{ gap: ds.spacing.xs }}>
        {group ? <DSText variant="overline">{group}</DSText> : null}
        <DSText accessibilityRole="header" variant="pageTitle">
          {name}
        </DSText>
      </View>

      {exercise.error || evolution.error ? (
        <DSText variant="meta" tone="error">
          {exercise.error?.message ?? evolution.error?.message}
        </DSText>
      ) : null}

      {load.skeleton ? (
        <SkeletonGroup style={{ gap: ds.spacing.md }}>
          <SkeletonText variant="overline" width={120} />
          <SkeletonText variant="numeral" width={160} />
          <AreaChartSkeleton />
        </SkeletonGroup>
      ) : null}

      {e && !points.length ? (
        <EmptyState
          icon="show-chart"
          iconColor={c.data.training}
          title="Sem registros ainda"
          message="A evolução deste exercício aparece aqui depois da primeira sessão em que ele for feito."
        />
      ) : null}

      {points.length ? (
        <View style={{ gap: ds.layout.groupGap }}>
          <View style={{ gap: ds.spacing.xs }}>
            <DSText variant="overline">{heroLabel}</DSText>
            <Metric size="numeral" value={heroValue} unit={useOneRm ? 'kg' : undefined} />
            {change ? (
              <DSText variant="label" tone="secondary" numeric>
                <DSText variant="label" tone={change.startsWith('+') ? 'brand' : 'secondary'} numeric>
                  {change}
                </DSText>
                {` ${sessions === 2 ? 'em 2 sessões' : `nas últimas ${sessions} sessões`}`}
              </DSText>
            ) : null}
          </View>

          <Card level="standard">
            {series.length > 1 ? (
              <AreaChart
                values={series.map((p) => p.value)}
                firstLabel={shortDay(first.startedAt)}
                lastLabel={shortDay(last.startedAt)}
                accessibilityLabel={`${heroLabel} de ${name}: de ${formatEvolutionValue(first.value, unit)} a ${formatEvolutionValue(last.value, unit)}`}
              />
            ) : (
              <DSText variant="text" tone="secondary">
                Com mais um treino, o gráfico aparece.
              </DSText>
            )}
          </Card>
        </View>
      ) : null}

      {best ? (
        <Press
          onPress={best.sessionId ? () => router.push(`/session/${best.sessionId}`) : undefined}
          accessibilityRole="button"
          accessibilityLabel={`Recorde pessoal: ${bestText}, ${shortDay(best.startedAt)}`}
          pressedScale={1}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: ds.spacing.md,
            paddingVertical: ds.layout.rowPaddingV,
            borderTopWidth: 1,
            borderBottomWidth: 1,
            borderColor: c.border.subtle,
          }}>
          <View style={{ paddingLeft: 4 }}>
            <Blade height={30} width={8} tone="done" />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <DSText variant="value">Recorde pessoal</DSText>
            <DSText variant="meta">{shortDay(best.startedAt)}</DSText>
          </View>
          <DSText variant="value" numeric>
            {bestText}
          </DSText>
        </Press>
      ) : null}

      {points.length ? (
        <View>
          <DSText variant="sectionTitle" accessibilityRole="header" style={{ paddingBottom: ds.spacing.xs }}>
            Sessões anteriores
          </DSText>
          {[...points]
            .reverse()
            .slice(0, 30)
            .map((p) => {
              const top = topSet(p);
              return (
                <Press
                  key={p.sessionId}
                  onPress={() => router.push(`/session/${p.sessionId}`)}
                  accessibilityRole="button"
                  accessibilityLabel={`Treino de ${formatLongDay(p.startedAt)}: melhor série ${top}${p.personalRecord ? ', recorde' : ''}`}
                  pressedScale={1}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: ds.spacing.md,
                    paddingVertical: ds.layout.rowPaddingV,
                    borderBottomWidth: 1,
                    borderBottomColor: c.border.subtle,
                  }}>
                  <View style={{ flex: 1, gap: 2 }}>
                    <DSText variant="value">{formatLongDay(p.startedAt)}</DSText>
                    <DSText variant="meta">
                      {workoutOf.get(p.sessionId) ? `${workoutOf.get(p.sessionId)} · melhor série ` : 'Melhor série '}
                      <DSText variant="metaStrong" tone="primary" numeric>
                        {top}
                      </DSText>
                      {p.personalRecord ? ' · recorde' : ''}
                    </DSText>
                  </View>
                  <Icon name="chevron-right" size={20} color={c.text.secondary} />
                </Press>
              );
            })}
        </View>
      ) : null}
    </DSScreen>
  );
}
