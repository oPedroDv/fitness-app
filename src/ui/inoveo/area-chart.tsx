import { View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { Skeleton, SkeletonText } from './skeleton';
import { sparkPath } from './sparkline';
import { DSText } from './text';
import { useDS } from './theme';

/**
 * Gráfico de área do protótipo (Progresso, Exercício): viewBox 320×120, área `brand.soft`, linha 2,5 `brand.primary`,
 * último ponto r 5 com contorno `layer.card`; datas do primeiro e do último ponto embaixo (11·600, terciário).
 */
export function AreaChart({
  values,
  firstLabel,
  lastLabel,
  accessibilityLabel,
}: {
  values: number[];
  firstLabel: string;
  lastLabel: string;
  accessibilityLabel: string;
}) {
  const { c } = useDS();
  if (values.length < 2) return null;
  const chart = sparkPath(values, 320, 120);
  return (
    <View accessible accessibilityLabel={accessibilityLabel}>
      <Svg width="100%" height={120} viewBox="0 0 320 120" preserveAspectRatio="none">
        <Path d={chart.area} fill={c.brand.soft} />
        <Path d={chart.line} fill="none" stroke={c.brand.primary} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
        <Circle cx={chart.last[0]} cy={chart.last[1]} r={5} fill={c.brand.primary} stroke={c.layer.card} strokeWidth={3} />
      </Svg>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 }}>
        <DSText variant="meta" numeric>
          {firstLabel}
        </DSText>
        <DSText variant="meta" numeric>
          {lastLabel}
        </DSText>
      </View>
    </View>
  );
}

/** Esqueleto do gráfico (microinteração 5): a área de 120 e a linha das datas, como o gráfico real. */
export function AreaChartSkeleton() {
  return (
    <View>
      <Skeleton height={120} radius={12} />
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 }}>
        <SkeletonText variant="meta" width={40} />
        <SkeletonText variant="meta" width={40} />
      </View>
    </View>
  );
}
