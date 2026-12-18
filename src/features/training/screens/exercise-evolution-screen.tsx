import { router, useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';

import { formatDate, formatNumber } from '@/lib/format';
import { AreaChart, Card, DSScreen, DSStackHeader, DSText, ds, EmptyState, Icon, Press, Section, useDS } from '@/ui/inoveo';

import { useExercise, useExerciseEvolution } from '../api';
import { MUSCLE_GROUP } from '../model/catalog';
import { epley, EVOLUTION_MEANING, formatEvolutionChange, formatEvolutionValue, pointDetail } from '../model/evolution';

const shortDate = (iso?: string) => (iso ? new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) : '');

/**
 * UC-TR-16 (ADR 0020), protótipo "Exercício": recorde, 1RM estimado, gráfico por sessão e sessões anteriores. O recorde
 * é o card de destaque (ADR 0004 do app).
 */
export function ExerciseEvolutionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { c } = useDS();
  const exercise = useExercise(id);
  const evolution = useExerciseEvolution(id);
  const e = evolution.data;
  const unit = e?.unit;
  const points = e?.points ?? [];
  const best = e?.personalBest;
  const name = exercise.data?.name ?? 'Exercício';
  const group = exercise.data?.custom ? 'Personalizado' : MUSCLE_GROUP[exercise.data?.muscleGroup ?? ''];
  const oneRm = unit === 'kg' ? epley(best?.value, best?.reps) : null;

  return (
    <DSScreen
      padding={ds.layout.screenMargin}
      gap={ds.layout.sectionGap}
      bottomInset={40}
      refreshing={evolution.isRefetching}
      onRefresh={() => evolution.refetch()}
      header={<DSStackHeader onBack={() => router.back()} />}>
      <View style={{ gap: ds.layout.groupGap }}>
        <View>
          <DSText accessibilityRole="header" variant="pageTitle">
            {name}
          </DSText>
          <DSText variant="text" tone="secondary" style={{ marginTop: ds.spacing.xs }}>
            {[group, unit ? EVOLUTION_MEANING[unit] : undefined].filter(Boolean).join(' · ')}
          </DSText>
        </View>
        {exercise.error || evolution.error ? (
          <DSText variant="meta" tone="error">
            {exercise.error?.message ?? evolution.error?.message}
          </DSText>
        ) : null}
        {evolution.isPending ? <ActivityIndicator color={c.text.secondary} /> : null}

        {e && !points.length ? (
          <EmptyState
            icon="show-chart"
            iconColor={c.data.training}
            title="Sem registros ainda"
            message="A evolução deste exercício aparece aqui depois da primeira sessão em que ele for feito."
          />
        ) : null}

        {best ? (
          <View style={{ flexDirection: 'row', gap: ds.layout.groupGap }}>
            <Card level="hero" style={{ flex: 1, padding: ds.layout.cardPadding }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Icon name="emoji-events" size={16} color={c.data.achievement} />
                <DSText variant="overline" tone="brand" accessibilityLabel="Recorde pessoal">
                  Recorde
                </DSText>
              </View>
              <DSText variant="numberMedium" numeric style={{ marginTop: ds.spacing.sm }}>
                {formatEvolutionValue(best.value, unit)}
              </DSText>
              <DSText variant="meta" style={{ marginTop: 2 }}>
                {[formatDate(best.startedAt), pointDetail(best, unit)].filter(Boolean).join(' · ')}
              </DSText>
            </Card>
            {oneRm != null ? (
              <Card level="standard" style={{ flex: 1 }}>
                <DSText variant="overline">1RM estimado</DSText>
                <DSText variant="numberMedium" numeric style={{ marginTop: ds.spacing.sm }}>
                  {`${formatNumber(oneRm)} kg`}
                </DSText>
                <DSText variant="meta" style={{ marginTop: 2 }}>
                  fórmula de Epley
                </DSText>
              </Card>
            ) : null}
          </View>
        ) : null}

        {points.length ? (
          <Card level="standard" style={{ gap: ds.spacing.md }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: ds.spacing.sm }}>
              <DSText variant="cardTitle" style={{ flexShrink: 1 }}>
                {unit ? EVOLUTION_MEANING[unit] : 'Evolução'}
              </DSText>
              {points.length > 1 ? (
                <DSText variant="meta" tone="brand" numeric>
                  {formatEvolutionChange(e?.absoluteChange, unit)}
                </DSText>
              ) : null}
            </View>
            {points.length > 1 ? (
              <AreaChart
                values={points.map((p) => p.value ?? 0)}
                firstLabel={shortDate(points[0].startedAt)}
                lastLabel={shortDate(points[points.length - 1].startedAt)}
                accessibilityLabel={`Evolução de ${name}: de ${formatEvolutionValue(points[0].value, unit)} a ${formatEvolutionValue(points[points.length - 1].value, unit)}`}
              />
            ) : (
              <DSText variant="meta">Com mais um treino, o gráfico aparece.</DSText>
            )}
          </Card>
        ) : null}
      </View>

      {points.length ? (
        <Section title="Sessões anteriores">
          <Card level="list">
            {[...points]
              .reverse()
              .slice(0, 30)
              .map((p, i) => (
                <Press
                  key={p.sessionId}
                  onPress={() => router.push(`/session/${p.sessionId}`)}
                  accessibilityRole="button"
                  accessibilityLabel={`Treino de ${formatDate(p.startedAt)}: ${formatEvolutionValue(p.value, unit)}${p.personalRecord ? ', recorde' : ''}`}
                  pressedScale={1}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: ds.spacing.md,
                    minHeight: 52,
                    paddingVertical: ds.layout.rowPaddingV,
                    paddingHorizontal: ds.layout.rowPaddingH,
                    borderTopWidth: i > 0 ? 1 : 0,
                    borderTopColor: c.border.subtle,
                  }}>
                  <DSText variant="meta" numeric style={{ width: 56 }}>
                    {shortDate(p.startedAt)}
                  </DSText>
                  <DSText variant="text" numeric style={{ flex: 1 }}>
                    {[formatEvolutionValue(p.value, unit), pointDetail(p, unit)].filter(Boolean).join(' · ')}
                  </DSText>
                  {p.personalRecord ? (
                    <DSText variant="meta" tone="brand">
                      Recorde
                    </DSText>
                  ) : null}
                </Press>
              ))}
          </Card>
        </Section>
      ) : null}
    </DSScreen>
  );
}
