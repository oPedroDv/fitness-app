import { useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';

import { niceTicks } from './chart-scale';
import { DSText } from './text';
import { useDS } from './theme';
import { fixed } from './tokens';

const LEFT = 48;
const RIGHT = 12;
const TOP = 16;
const BOTTOM = 34;

/**
 * Linha no tempo para tela larga (web): grade com marcas redondas, datas embaixo e o ponto escolhido em verde. Passar o
 * mouse escolhe o ponto mais próximo (`onActive`); ao sair, volta `null`. Os pontos ficam na distância real das datas.
 * Quem usa mostra o valor do ponto por escrito e uma tabela com os registros.
 */
export function LineChart({
  points,
  active,
  onActive,
  formatTick,
  formatDay,
  height = 280,
  accessibilityLabel,
}: {
  points: { value: number; time: number }[];
  active: number;
  onActive: (index: number | null) => void;
  formatTick: (value: number) => string;
  formatDay: (time: number) => string;
  height?: number;
  accessibilityLabel: string;
}) {
  const { c } = useDS();
  const [width, setWidth] = useState(0);
  const ticks = niceTicks(points.map((p) => p.value));
  const [lo, hi] = [ticks[0], ticks[ticks.length - 1]];
  const [start, end] = [points[0].time, points[points.length - 1].time];
  const plot = Math.max(0, width - LEFT - RIGHT);
  const x = (time: number) => LEFT + (end === start ? plot : ((time - start) / (end - start)) * plot);
  const y = (value: number) => TOP + (1 - (value - lo) / (hi - lo)) * (height - TOP - BOTTOM);
  const path = points.map((p, i) => `${i ? 'L' : 'M'}${x(p.time).toFixed(1)} ${y(p.value).toFixed(1)}`).join(' ');
  const at = points[active] ?? points[points.length - 1];

  const choose = (px: number) => {
    const distance = (p: { time: number }) => Math.abs(x(p.time) - px);
    onActive(points.reduce((best, p, i) => (distance(p) < distance(points[best]) ? i : best), 0));
  };
  // Cinco datas igualmente espaçadas no tempo, sem repetir o mesmo dia.
  const days = Array.from({ length: 5 }, (_, i) => start + ((end - start) * i) / 4).filter((t, i, all) => !i || formatDay(t) !== formatDay(all[i - 1]));

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      onPointerMove={(e) => choose(e.nativeEvent.offsetX)}
      onPointerLeave={() => onActive(null)}
      style={{ height }}>
      {width ? (
        <View pointerEvents="none">
          <Svg width={width} height={height}>
            {ticks.map((t) => (
              <Line key={t} x1={LEFT} x2={width - RIGHT} y1={y(t)} y2={y(t)} stroke={c.border.subtle} strokeWidth={1} />
            ))}
            <Line x1={x(at.time)} x2={x(at.time)} y1={TOP} y2={height - BOTTOM} stroke={c.border.strong} strokeWidth={1} />
            <Path d={path} fill="none" stroke={c.text.primary} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
            <Circle cx={x(at.time)} cy={y(at.value)} r={7} fill={fixed.pulse.fill} stroke={c.layer.card} strokeWidth={3} />
          </Svg>
          {ticks.map((t) => (
            <DSText key={t} variant="meta" numeric style={{ position: 'absolute', left: 0, top: y(t) - 9 }}>
              {formatTick(t)}
            </DSText>
          ))}
          {days.map((t, i) => (
            <DSText
              key={t}
              variant="meta"
              numeric
              style={{
                position: 'absolute',
                top: height - 20,
                width: 100,
                left: i === 0 ? LEFT : i === days.length - 1 ? width - RIGHT - 100 : x(t) - 50,
                textAlign: i === 0 ? 'left' : i === days.length - 1 ? 'right' : 'center',
              }}>
              {formatDay(t)}
            </DSText>
          ))}
        </View>
      ) : null}
    </View>
  );
}
