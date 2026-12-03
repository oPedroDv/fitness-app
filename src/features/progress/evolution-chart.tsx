import { View } from 'react-native';

import type { Evolution } from '@/api/types';
import { formatDate, formatNumber } from '@/lib/format';
import { Muted } from '@/ui/components';
import { space, useColors } from '@/ui/theme';

/**
 * Série da evolução em barras simples (UC-PG-03), sem biblioteca de gráficos: a altura vai do menor ao maior
 * valor do período. Mostra no máximo os 30 pontos mais recentes.
 */
export function EvolutionChart({ evolution }: { evolution: Evolution }) {
  const c = useColors();
  const points = (evolution.points ?? []).slice(-30);
  if (points.length < 2) return null;
  const values = points.map((p) => p.value ?? 0);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  return (
    <View
      accessible
      accessibilityLabel={`Gráfico de ${points.length} medições, de ${formatNumber(values[0])} a ${formatNumber(values.at(-1))} ${evolution.unit ?? ''}`}
      style={{ gap: space.xs }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: 96, gap: 3 }}>
        {points.map((p, i) => (
          <View
            key={`${p.measuredAt}-${i}`}
            style={{ flex: 1, height: 12 + (((p.value ?? 0) - min) / span) * 84, backgroundColor: c.primary, borderRadius: 3, opacity: 0.85 }}
          />
        ))}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Muted>{formatDate(points[0].measuredAt)}</Muted>
        <Muted>{formatDate(points.at(-1)?.measuredAt)}</Muted>
      </View>
    </View>
  );
}
