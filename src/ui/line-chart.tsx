import { useState } from 'react';
import { View } from 'react-native';

import { T } from './text';
import { useColors } from './theme';

const HEIGHT = 140;
const TOP = 10;
const BOTTOM = 120;

/**
 * Gráfico de linha simples (sem eixo nem zona "ideal"): guias tracejadas de máximo e mínimo, linha accentInk de
 * 2,5, primeiro ponto vazado e último cheio, datas inicial e final. Desenhado com Views (sem SVG).
 */
export function LineChart({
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
  const c = useColors();
  const [width, setWidth] = useState(0);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const points = values.map((v, i) => ({
    x: values.length === 1 ? width / 2 : (i / (values.length - 1)) * width,
    y: max === min ? (TOP + BOTTOM) / 2 : TOP + ((max - v) / span) * (BOTTOM - TOP),
  }));
  const guide = (top: number) => (
    <View style={{ position: 'absolute', left: 0, right: 0, top, borderTopWidth: 1, borderColor: c.line, borderStyle: 'dashed' }} />
  );
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      style={{ height: HEIGHT, marginTop: 10 }}>
      {guide(TOP)}
      {guide(BOTTOM)}
      {width > 0 &&
        points.slice(1).map((p, i) => {
          const a = points[i];
          const dx = p.x - a.x;
          const dy = p.y - a.y;
          const length = Math.sqrt(dx * dx + dy * dy);
          return (
            <View
              key={i}
              style={{
                position: 'absolute',
                left: (a.x + p.x) / 2 - length / 2,
                top: (a.y + p.y) / 2 - 1.25,
                width: length,
                height: 2.5,
                borderRadius: 1.25,
                backgroundColor: c.accentInk,
                transform: [{ rotate: `${Math.atan2(dy, dx)}rad` }],
              }}
            />
          );
        })}
      {width > 0 && points.length > 0 ? (
        <>
          <View
            style={{
              position: 'absolute',
              left: points[0].x - 4,
              top: points[0].y - 4,
              width: 8,
              height: 8,
              borderRadius: 4,
              borderWidth: 2,
              borderColor: c.accentInk,
              backgroundColor: c.surface,
            }}
          />
          <View
            style={{
              position: 'absolute',
              left: points[points.length - 1].x - 5.5,
              top: points[points.length - 1].y - 5.5,
              width: 11,
              height: 11,
              borderRadius: 5.5,
              backgroundColor: c.accentInk,
            }}
          />
        </>
      ) : null}
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: -2, flexDirection: 'row', justifyContent: 'space-between' }}>
        <T variant="small" size={11} color="muted">{firstLabel}</T>
        <T variant="small" size={11} color="muted">{lastLabel}</T>
      </View>
    </View>
  );
}
