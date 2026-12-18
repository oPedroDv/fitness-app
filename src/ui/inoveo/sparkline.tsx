import Svg, { Circle, Path } from 'react-native-svg';

import { useDS } from './theme';
import { alpha } from './tokens';

const W = 110;
const H = 30;

/** Caminho suave do protótipo (`spark`): pontos com margem de 3 nas pontas, 5 embaixo e 8 em cima. */
export function sparkPath(values: number[], w = W, h = H) {
  const min = Math.min(...values);
  const range = Math.max(...values) - min || 1;
  const pts = values.map((v, i) => [3 + (i * (w - 6)) / Math.max(1, values.length - 1), h - 5 - ((v - min) / range) * (h - 13)]);
  let line = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1];
    const [bx, by] = pts[i];
    const dx = (bx - ax) / 2;
    line += ` C${(ax + dx).toFixed(1)} ${ay.toFixed(1)} ${(bx - dx).toFixed(1)} ${by.toFixed(1)} ${bx.toFixed(1)} ${by.toFixed(1)}`;
  }
  const first = pts[0];
  const last = pts[pts.length - 1];
  return { line, area: `${line} L${last[0].toFixed(1)} ${h} L${first[0].toFixed(1)} ${h} Z`, first, last };
}

/** Minigráfico do pé dos indicadores: área `brand.soft`, linha `brand.primary` 1,6 e pontos nas pontas; `color` troca o verde pela cor do tipo de dado. */
export function Sparkline({ values, color }: { values: number[]; color?: string }) {
  const { c } = useDS();
  if (values.length < 2) return null;
  const { line, area, first, last } = sparkPath(values);
  const stroke = color ?? c.brand.primary;
  return (
    <Svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }}>
      <Path d={area} fill={color ? alpha(color, 0.13) : c.brand.soft} />
      <Path d={line} fill="none" stroke={stroke} strokeWidth={1.6} strokeLinecap="round" />
      <Circle cx={first[0]} cy={first[1]} r={2} fill={stroke} />
      <Circle cx={last[0]} cy={last[1]} r={2.6} fill={stroke} />
    </Svg>
  );
}
