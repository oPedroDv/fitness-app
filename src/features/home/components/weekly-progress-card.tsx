import { router } from 'expo-router';
import { Animated, View } from 'react-native';
import { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { DSText, Icon, Press, useDS } from '@/ui/inoveo';
import { FillSvg } from '@/ui/inoveo/fill-svg';
import { fixed, fontFamily } from '@/ui/inoveo/tokens';

import { useEntrance } from './use-entrance';

const BAR_AREA = 58;

/**
 * "Seu progresso esta semana" (protótipo): % das séries planejadas feitas na semana, diferença para a semana
 * passada e barras das últimas 6 semanas. Sem plano, mostra "—" e o convite para criar um. Abre Treino.
 */
export function WeeklyProgressCard({ series, current, delta, hasPlan }: { series: (number | null)[]; current: number | null; delta: number | null; hasPlan: boolean }) {
  const { c } = useDS();
  const grow = useEntrance(900);
  const values = series.map((v) => v ?? 0);
  const max = Math.max(...values, 1);
  const up = (delta ?? 0) >= 0;
  const deltaColor = up ? c.feedback.success : c.feedback.error;
  const barFill = (i: number): string | readonly [string, string] => {
    const fromEnd = values.length - 1 - i;
    if (fromEnd <= 2) return fixed.weekBars[2 - fromEnd];
    return fromEnd === 3 ? c.border.strong : c.surface.elevated;
  };
  const label = hasPlan
    ? `Seu progresso esta semana: ${current ?? 0}%${delta != null ? `, ${up ? 'mais' : 'menos'} ${Math.abs(delta)} pontos que a semana passada` : ''}. Abrir Treino`
    : 'Seu progresso esta semana: crie um plano para acompanhar. Abrir Treino';

  return (
    <Press
      onPress={() => router.push('/training')}
      accessibilityRole="button"
      accessibilityLabel={label}
      pressedScale={0.985}
      style={{
        minHeight: 100,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: c.border.subtle,
        backgroundColor: c.surface.primary,
        overflow: 'hidden',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 15,
        paddingVertical: 16,
        paddingHorizontal: 18,
      }}>
      <FillSvg>
        {(w, h) => (
          <>
            <Defs>
              <LinearGradient id="weekTint" x1="0" y1="0.37" x2="1" y2="0.63">
                <Stop offset="0.42" stopColor={c.brand.tint} stopOpacity={0} />
                <Stop offset="1" stopColor={c.brand.tint} stopOpacity={0.59} />
              </LinearGradient>
            </Defs>
            <Rect width={w} height={h} fill="url(#weekTint)" />
          </>
        )}
      </FillSvg>

      <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Icon name="timeline" size={20} color={c.brand.primary} />
          <DSText style={{ fontFamily: fontFamily[500], fontSize: 13, flexShrink: 1 }} numberOfLines={2}>
            Seu progresso esta semana
          </DSText>
        </View>
        <DSText variant="numberHeroSm" numeric>
          {hasPlan ? `${current ?? 0}%` : '—'}
        </DSText>
        {hasPlan ? (
          delta != null ? (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 4 }}>
              <Icon name={up ? 'arrow-upward' : 'arrow-downward'} size={15} color={deltaColor} />
              <DSText numeric style={{ fontFamily: fontFamily[700], fontSize: 12.5, color: deltaColor }}>
                {`${up ? '+' : '−'}${Math.abs(delta)}%`}
              </DSText>
              <DSText tone="secondary" style={{ fontSize: 12.5 }}>
                vs semana passada
              </DSText>
            </View>
          ) : null
        ) : (
          <DSText tone="secondary" style={{ fontSize: 12.5 }}>
            Crie um plano em Treino para acompanhar.
          </DSText>
        )}
      </View>

      <View style={{ width: 1, height: 60, backgroundColor: c.border.subtle }} />

      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8, height: BAR_AREA }} importantForAccessibility="no-hide-descendants">
        {values.map((v, i) => {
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
