import { router, useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { formatDate, formatNumber } from '@/lib/format';
import { DSScreen, DSStackHeader, DSText, EmptyState, Icon, Press, RadialTint, sparkPath, useDS } from '@/ui/inoveo';
import { fontFamily } from '@/ui/inoveo/tokens';

import { useExercise, useExerciseEvolution } from '../api';
import { MUSCLE_GROUP } from '../model/catalog';
import { epley, EVOLUTION_MEANING, formatEvolutionChange, formatEvolutionValue, pointDetail } from '../model/evolution';

const shortDate = (iso?: string) => (iso ? new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) : '');

/** UC-TR-16 (ADR 0020), protótipo "Exercício": recorde, 1RM estimado, gráfico por sessão e sessões anteriores. */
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
  const chart = points.length > 1 ? sparkPath(points.map((p) => p.value ?? 0), 320, 120) : null;
  const card = { backgroundColor: c.surface.primary, borderWidth: 1, borderColor: c.border.subtle } as const;

  return (
    <DSScreen
      padding={20}
      gap={16}
      bottomInset={40}
      refreshing={evolution.isRefetching}
      onRefresh={() => evolution.refetch()}
      header={<DSStackHeader onBack={() => router.back()} />}>
      <View>
        <DSText accessibilityRole="header" style={{ fontFamily: fontFamily[800], fontSize: 28, letterSpacing: -0.56, lineHeight: 32 }}>
          {name}
        </DSText>
        <DSText tone="secondary" style={{ fontSize: 14, marginTop: 4 }}>
          {[group, unit ? EVOLUTION_MEANING[unit] : undefined].filter(Boolean).join(' · ')}
        </DSText>
      </View>
      {exercise.error || evolution.error ? (
        <DSText variant="caption" tone="error">{exercise.error?.message ?? evolution.error?.message}</DSText>
      ) : null}
      {evolution.isPending ? <ActivityIndicator color={c.brand.primary} /> : null}

      {e && !points.length ? <EmptyState message="Ainda sem registros. Sua evolução aparece aqui depois da primeira sessão." /> : null}

      {best ? (
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <View style={[card, { flex: 1, borderRadius: 20, padding: 16, overflow: 'hidden' }]}>
            <RadialTint id="prTint" />
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Icon name="emoji-events" size={18} color={c.brand.primary} />
              <DSText style={{ fontFamily: fontFamily[700], fontSize: 12, color: c.brand.primary }}>Recorde pessoal</DSText>
            </View>
            <DSText numeric style={{ fontFamily: fontFamily[800], fontSize: 20, marginTop: 8 }}>
              {formatEvolutionValue(best.value, unit)}
            </DSText>
            <DSText variant="caption" tone="secondary" style={{ marginTop: 2 }}>
              {[formatDate(best.startedAt), pointDetail(best, unit)].filter(Boolean).join(' · ')}
            </DSText>
          </View>
          {oneRm != null ? (
            <View style={[card, { flex: 1, borderRadius: 20, padding: 16 }]}>
              <DSText style={{ fontFamily: fontFamily[700], fontSize: 12, color: c.text.secondary }}>1RM estimado</DSText>
              <DSText numeric style={{ fontFamily: fontFamily[800], fontSize: 20, marginTop: 8 }}>
                {`${formatNumber(oneRm)} kg`}
              </DSText>
              <DSText variant="caption" tone="secondary" style={{ marginTop: 2 }}>
                fórmula de Epley
              </DSText>
            </View>
          ) : null}
        </View>
      ) : null}

      {points.length ? (
        <View style={[card, { borderRadius: 22, padding: 18, gap: 12 }]}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
            <DSText style={{ fontFamily: fontFamily[700], fontSize: 15, flexShrink: 1 }}>{unit ? EVOLUTION_MEANING[unit] : 'Evolução'}</DSText>
            {points.length > 1 ? (
              <DSText numeric style={{ fontFamily: fontFamily[700], fontSize: 12, color: c.brand.primary }}>
                {formatEvolutionChange(e?.absoluteChange, unit)}
              </DSText>
            ) : null}
          </View>
          {chart ? (
            <View
              accessible
              accessibilityLabel={`Evolução de ${name}: de ${formatEvolutionValue(points[0].value, unit)} a ${formatEvolutionValue(points[points.length - 1].value, unit)}`}>
              <Svg width="100%" height={120} viewBox="0 0 320 120" preserveAspectRatio="none">
                <Path d={chart.area} fill={c.brand.soft} />
                <Path d={chart.line} fill="none" stroke={c.brand.primary} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
                <Circle cx={chart.last[0]} cy={chart.last[1]} r={5} fill={c.brand.primary} stroke={c.surface.primary} strokeWidth={3} />
              </Svg>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 }}>
                <DSText variant="captionSm" tone="tertiary">{shortDate(points[0].startedAt)}</DSText>
                <DSText variant="captionSm" tone="tertiary">{shortDate(points[points.length - 1].startedAt)}</DSText>
              </View>
            </View>
          ) : (
            <DSText tone="secondary" style={{ fontSize: 13 }}>Com mais um treino, o gráfico aparece.</DSText>
          )}
        </View>
      ) : null}

      {points.length ? (
        <DSText accessibilityRole="header" style={{ fontFamily: fontFamily[800], fontSize: 17, marginTop: 4 }}>
          Sessões anteriores
        </DSText>
      ) : null}
      {points.length ? (
        <View style={[card, { borderRadius: 22, overflow: 'hidden' }]}>
          {[...points].reverse().slice(0, 30).map((p, i, list) => (
            <Press
              key={p.sessionId}
              onPress={() => router.push(`/session/${p.sessionId}`)}
              accessibilityRole="button"
              accessibilityLabel={`Treino de ${formatDate(p.startedAt)}: ${formatEvolutionValue(p.value, unit)}${p.personalRecord ? ', recorde' : ''}`}
              pressedScale={1}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 12,
                paddingVertical: 13,
                paddingHorizontal: 16,
                borderBottomWidth: i < list.length - 1 ? 1 : 0,
                borderBottomColor: c.border.subtle,
              }}>
              <DSText numeric style={{ width: 56, fontFamily: fontFamily[600], fontSize: 13, color: c.text.secondary }}>
                {shortDate(p.startedAt)}
              </DSText>
              <DSText numeric style={{ flex: 1, fontFamily: fontFamily[700], fontSize: 14 }}>
                {[formatEvolutionValue(p.value, unit), pointDetail(p, unit)].filter(Boolean).join(' · ')}
              </DSText>
              {p.personalRecord ? (
                <DSText style={{ fontFamily: fontFamily[700], fontSize: 12, color: c.brand.primary }}>Recorde</DSText>
              ) : null}
            </Press>
          ))}
        </View>
      ) : null}
    </DSScreen>
  );
}
