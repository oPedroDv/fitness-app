import { router } from 'expo-router';
import { View } from 'react-native';

import type { SessionExercise } from '@/api/types';
import { useDailyMeals } from '@/features/nutrition';
import { formatNumber, localDate } from '@/lib/format';
import { Blade, Card, DSText, ds, Press, useDS } from '@/ui/inoveo';
import { blade, radius } from '@/ui/inoveo/tokens';

import { bestSetIndex, setLabel } from '../model/session-summary';

/** Os três números do topo, sem placa, separados por fio (ADR 0005 do app). */
export function SummaryRow({ cells }: { cells: { value: string; unit: string; label: string }[] }) {
  const { c } = useDS();
  return (
    <View style={{ flexDirection: 'row', marginHorizontal: -12 }}>
      {cells.map((cell, i) => (
        <View
          key={cell.label}
          accessible
          accessibilityLabel={`${cell.label}: ${cell.value} ${cell.unit}`.trim()}
          style={{ flex: 1, paddingHorizontal: 12, gap: 6, borderLeftWidth: i > 0 ? 1 : 0, borderLeftColor: c.border.subtle }}>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 3 }}>
            <DSText variant="indicator" numeric>
              {cell.value}
            </DSText>
            {cell.unit ? <DSText variant="unit" tone="secondary">{cell.unit}</DSText> : null}
          </View>
          <DSText variant="meta">{cell.label}</DSText>
        </View>
      ))}
    </View>
  );
}

/**
 * Exercícios da sessão concluída numa placa: nome, marca de recorde em Lâmina e as séries em etiquetas. No exercício
 * com recorde, a melhor série fica em verde.
 */
export function ExerciseSets({ exercises }: { exercises: SessionExercise[] }) {
  const { c } = useDS();
  return (
    <View style={{ gap: ds.layout.groupGap }}>
      {/* Mock "Histórico": título "Exercícios"; a contagem fica no leitor de tela. */}
      <DSText variant="sectionTitle" accessibilityRole="header" accessibilityLabel={exercises.length === 1 ? '1 exercício' : `${exercises.length} exercícios`}>
        Exercícios
      </DSText>
      <Card level="list">
        {exercises.map((e, i) => {
          const sets = e.sets ?? [];
          const best = e.personalRecord ? bestSetIndex(sets) : -1;
          return (
            <Press
              key={`${e.exerciseId}-${i}`}
              onPress={e.exerciseId ? () => router.push(`/exercise/${e.exerciseId}`) : undefined}
              accessibilityRole="button"
              accessibilityLabel={`${e.exerciseName}${e.personalRecord ? ', recorde' : ''}: ${sets.map(setLabel).join(', ')}. Ver evolução`}
              pressedScale={1}
              style={{
                gap: 10,
                paddingVertical: ds.layout.rowPaddingV,
                paddingHorizontal: ds.layout.rowPaddingH,
                borderTopWidth: i > 0 ? 1 : 0,
                borderTopColor: c.border.subtle,
              }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 10 }}>
                <DSText variant="value" style={{ flex: 1 }}>
                  {e.exerciseName}
                </DSText>
                {e.personalRecord ? (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Blade height={14} width={5} tone="done" />
                    <DSText variant="metaStrong" tone="brand">
                      Recorde
                    </DSText>
                  </View>
                ) : null}
              </View>
              {sets.length ? (
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                  {sets.map((s, j) => (
                    <View
                      key={j}
                      style={{
                        height: 30,
                        paddingHorizontal: 10,
                        borderRadius: radius.pill,
                        justifyContent: 'center',
                        backgroundColor: j === best ? c.brand.deep : c.layer.raised,
                      }}>
                      <DSText variant="label" numeric tone={j === best ? 'brand' : 'primary'}>
                        {setLabel(s)}
                      </DSText>
                    </View>
                  ))}
                </View>
              ) : (
                <DSText variant="meta">Nenhuma série registrada.</DSText>
              )}
            </Press>
          );
        })}
      </Card>
    </View>
  );
}

/** Nutrição do dia do treino: kcal, divisão dos macros em Lâminas e os gramas. Some quando o dia não tem refeição. */
export function DayNutrition({ startedAt }: { startedAt?: string }) {
  const { c } = useDS();
  const date = localDate(0, startedAt ? new Date(startedAt) : new Date());
  const meals = useDailyMeals(date);
  const d = meals.data;
  const count = d?.meals?.length ?? 0;
  if (!count) return null;
  const macros = [
    { label: 'Proteína', g: d?.proteinGrams?.total ?? 0, kcal: (d?.proteinGrams?.total ?? 0) * 4, color: c.text.primary },
    { label: 'Carboidratos', g: d?.carbohydrateGrams?.total ?? 0, kcal: (d?.carbohydrateGrams?.total ?? 0) * 4, color: c.text.secondary },
    { label: 'Gorduras', g: d?.fatGrams?.total ?? 0, kcal: (d?.fatGrams?.total ?? 0) * 9, color: c.layer.raised },
  ];
  const macroTotal = macros.reduce((s, m) => s + m.kcal, 0);
  return (
    <View style={{ gap: ds.spacing.lg }}>
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          paddingBottom: 10,
          borderBottomWidth: 1,
          borderBottomColor: c.border.subtle,
        }}>
        <DSText variant="sectionTitle" accessibilityRole="header">
          Nutrição do dia
        </DSText>
        <Press onPress={() => router.push('/training?view=diary')} accessibilityRole="link" accessibilityLabel="Ver no Diário" hitSlop={10}>
          <DSText variant="labelStrong" tone="brand">
            Ver no Diário
          </DSText>
        </Press>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 5 }}>
        <DSText variant="numberLarge" numeric>
          {formatNumber(Math.round(d?.energyKcal?.total ?? 0))}
        </DSText>
        <DSText variant="unit" tone="secondary">
          {`kcal em ${count} ${count === 1 ? 'refeição' : 'refeições'}`}
        </DSText>
      </View>
      {macroTotal > 0 ? (
        <View style={{ flexDirection: 'row', height: 14, gap: 5, paddingLeft: 7 }}>
          {macros.map((m) =>
            m.kcal > 0 ? (
              <View key={m.label} style={{ flex: m.kcal, borderRadius: blade.radius, backgroundColor: m.color, transform: [{ skewX: blade.skew }] }} />
            ) : null,
          )}
        </View>
      ) : null}
      <View style={{ flexDirection: 'row' }}>
        {macros.map((m) => (
          <View key={m.label} style={{ flex: 1, gap: 2 }}>
            <DSText variant="value" numeric>{`${formatNumber(Math.round(m.g))} g`}</DSText>
            <DSText variant="meta">{m.label}</DSText>
          </View>
        ))}
      </View>
    </View>
  );
}
