import { router, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

import { formatDate } from '@/lib/format';
import { Card, Empty, Eyebrow, FieldError, H1, LineChart, ListRow, Loading, Muted, Screen, StackHeader, T } from '@/ui';

import { useExercise, useExerciseEvolution } from '../api';
import { EVOLUTION_MEANING, formatEvolutionChange, formatEvolutionValue, pointDetail } from '../model/evolution';

const shortDate = (iso?: string) =>
  iso ? new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) : '';

/** UC-TR-16 (ADR 0020): evolução e recorde pessoal de um exercício. Compara a pessoa só com ela mesma. */
export function ExerciseEvolutionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const exercise = useExercise(id);
  const evolution = useExerciseEvolution(id);
  const e = evolution.data;
  const unit = e?.unit;
  const points = e?.points ?? [];
  const best = e?.personalBest;
  const name = exercise.data?.name ?? 'Exercício';

  return (
    <Screen
      refreshing={evolution.isRefetching}
      onRefresh={() => evolution.refetch()}
      header={<StackHeader title="Evolução" onBack={() => router.back()} />}>
      <View style={{ gap: 4, paddingHorizontal: 4 }}>
        <H1 size={26}>{name}</H1>
        {unit ? <Muted>{EVOLUTION_MEANING[unit] ?? ''}</Muted> : null}
      </View>
      <FieldError message={exercise.error?.message ?? evolution.error?.message} />
      {evolution.isPending ? <Loading /> : null}

      {e && !points.length ? (
        <Empty>Você ainda não registrou {name.toLowerCase()}. Quando concluir um treino com ele, a evolução aparece aqui.</Empty>
      ) : null}

      {best ? (
        <Card gap={4}>
          <Eyebrow>Recorde pessoal · {formatDate(best.startedAt)}</Eyebrow>
          <T variant="display" numeric>{formatEvolutionValue(best.value, unit)}</T>
          {pointDetail(best, unit) ? <Muted numeric>{pointDetail(best, unit)}</Muted> : null}
          {points.length > 1 ? (
            <>
              <Muted numeric style={{ marginTop: 8 }}>
                {formatEvolutionChange(e?.absoluteChange, unit)} desde{' '}
                {formatDate(e?.first?.startedAt)}
              </Muted>
              <LineChart
                values={points.map((p) => p.value ?? 0)}
                firstLabel={shortDate(points[0].startedAt)}
                lastLabel={shortDate(points[points.length - 1].startedAt)}
                accessibilityLabel={`Evolução de ${name}: de ${formatEvolutionValue(points[0].value, unit)} a ${formatEvolutionValue(points[points.length - 1].value, unit)}`}
              />
            </>
          ) : (
            <Muted style={{ marginTop: 8 }}>Com mais um treino, o gráfico aparece.</Muted>
          )}
        </Card>
      ) : null}

      {points.length ? <Eyebrow style={{ marginTop: 4 }}>Treinos</Eyebrow> : null}
      {[...points].reverse().slice(0, 30).map((p) => (
        <ListRow
          key={p.sessionId}
          onPress={() => router.push(`/session/${p.sessionId}`)}
          label={`Treino de ${formatDate(p.startedAt)}: ${formatEvolutionValue(p.value, unit)}${p.personalRecord ? ', recorde' : ''}`}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <View style={{ flex: 1 }}>
              <T weight="semibold" numeric>{formatEvolutionValue(p.value, unit)}</T>
              <Muted size={14} numeric>
                {formatDate(p.startedAt)}
                {pointDetail(p, unit) ? ` · ${pointDetail(p, unit)}` : ''}
              </Muted>
            </View>
            {p.personalRecord ? <T variant="small" weight="bold" color="accentInk">Recorde</T> : null}
          </View>
        </ListRow>
      ))}
    </Screen>
  );
}
