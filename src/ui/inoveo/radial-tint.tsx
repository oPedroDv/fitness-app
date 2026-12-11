import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

import { useDS } from './theme';

/**
 * Brilho `brand.tint` no canto superior direito (protótipo: `radial-gradient(130% 120% at 100% 0%, tint,
 * transparent 60%)`), para pôr atrás do conteúdo de um card com `overflow: 'hidden'`.
 */
export function RadialTint({ id }: { id: string }) {
  const { c } = useDS();
  return (
    <Svg width="100%" height="100%" style={{ position: 'absolute', left: 0, top: 0 }} preserveAspectRatio="none" pointerEvents="none">
      <Defs>
        <RadialGradient id={id} cx="100%" cy="0%" r="130%" fx="100%" fy="0%" gradientUnits="userSpaceOnUse">
          <Stop offset="0" stopColor={c.brand.tint} stopOpacity={1} />
          <Stop offset="0.6" stopColor={c.brand.tint} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Rect width="100%" height="100%" fill={`url(#${id})`} />
    </Svg>
  );
}
