import { router } from 'expo-router';
import { Animated, View } from 'react-native';
import { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { cardSurface, DSText, ds, Icon, Press, Skeleton, SkeletonText, useDS } from '@/ui/inoveo';
import { FillSvg } from '@/ui/inoveo/fill-svg';
import { fixed } from '@/ui/inoveo/tokens';

import { useEntrance } from './use-entrance';

const BAR_AREA = 58;

/**
 * "Progresso da semana" (protótipo): % das séries planejadas feitas na semana, diferença para a semana passada e
 * barras das últimas 6 semanas. Sem plano, mostra "—" e o convite para criar um. Abre Treino. Card padrão (ADR 0004
 * do app): sem o brilho, que fica com o card de destaque; o verde fica nas barras e na variação positiva.
 */
export function WeeklyProgressCard({
  series,
  current,
  delta,
  hasPlan,
  loading,
}: {
  series: (number | null)[];
  current: number | null;
  delta: number | null;
  hasPlan: boolean;
  /** Esqueleto no número, na variação e nas barras enquanto carrega (microinteração 5). */
  loading?: boolean;
}) {
  const { c } = useDS();
  const grow = useEntrance(900);
  const values = series.map((v) => v ?? 0);
  const max = Math.max(...values, 1);
  const up = (delta ?? 0) >= 0;
  const deltaColor = up ? c.feedback.success : c.feedback.error;
  const barFill = (i: number): string | readonly [string, string] => {
    const fromEnd = values.length - 1 - i;
    if (fromEnd <= 2) return fixed.weekBars[2 - fromEnd];
    return fromEnd === 3 ? c.border.strong : c.layer.raised;
  };
  const label = loading
    ? 'Progresso da semana: carregando. Abrir Treino'
    : hasPlan
    ? `Progresso da semana: ${current ?? 0}%${delta != null ? `, ${up ? 'mais' : 'menos'} ${Math.abs(delta)} pontos que a semana passada` : ''}. Abrir Treino`
    : 'Progresso da semana: crie um plano para acompanhar. Abrir Treino';

  return (
    <Press
      onPress={() => router.push('/training')}
      accessibilityRole="button"
      accessibilityLabel={label}
      pressedScale={0.985}
      style={{
        ...cardSurface(c),
        minHeight: 100,
        flexDirection: 'row',
        alignItems: 'center',
        gap: ds.spacing.lg,
        padding: ds.layout.cardPadding,
      }}>
      <View style={{ flex: 1, minWidth: 0, gap: ds.spacing.xs }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Icon name="timeline" size={16} color={c.data.training} />
          <DSText variant="overline" style={{ flexShrink: 1 }} numberOfLines={1}>
            Progresso da semana
          </DSText>
        </View>
        {loading ? (
          <>
            <SkeletonText variant="numberLarge" width={84} />
            <SkeletonText variant="meta" width="80%" />
          </>
        ) : (
          <DSText variant="numberLarge" numeric>
            {hasPlan ? `${current ?? 0}%` : '—'}
          </DSText>
        )}
        {loading ? null : hasPlan ? (
          delta != null ? (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: ds.spacing.xs }}>
              <Icon name={up ? 'arrow-upward' : 'arrow-downward'} size={15} color={deltaColor} />
              <DSText variant="meta" numeric style={{ color: deltaColor }}>
                {`${up ? '+' : '−'}${Math.abs(delta)}%`}
              </DSText>
              <DSText variant="meta">vs semana passada</DSText>
            </View>
          ) : null
        ) : (
          <DSText variant="meta">Crie um plano em Treino para acompanhar.</DSText>
        )}
      </View>

      <View style={{ width: 1, height: 60, backgroundColor: c.border.subtle }} />

      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8, height: BAR_AREA }} importantForAccessibility="no-hide-descendants">
        {loading ? [18, 26, 22, 34, 30, 44].map((h, i) => <Skeleton key={i} width={9} height={h} radius={5} />) : null}
        {loading ? null : values.map((v, i) => {
          const fill = barFill(i);
          const target = Math.max(10, (v / max) * BAR_AREA);
          return (
            <Animated.View
              key={i}
              style={{
                width: 9,
                borderRadius: 5,
                overflow: 'hidden',
                height: grow.interpolate({ inputRange: [0, 1], outputRange: [10, target] }),
                backgroundColor: typeof fill === 'string' ? fill : undefined,
              }}>
              {typeof fill === 'string' ? null : (
                <FillSvg>
                  {(w, h) => (
                    <>
                      <Defs>
                        <LinearGradient id={`bar${i}`} x1="0" y1="0" x2="0" y2="1">
                          <Stop offset="0" stopColor={fill[0]} />
                          <Stop offset="1" stopColor={fill[1]} />
                        </LinearGradient>
                      </Defs>
                      <Rect width={w} height={h} fill={`url(#bar${i})`} />
                    </>
                  )}
                </FillSvg>
              )}
            </Animated.View>
          );
        })}
      </View>
    </Press>
  );
}
