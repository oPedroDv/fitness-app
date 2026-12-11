import { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

import { FillSvg } from './fill-svg';

import { useDS } from './theme';

/**
 * Brilho `brand.tint` no canto superior direito (protótipo: `radial-gradient(130% 120% at 100% 0%, tint,
 * transparent 60%)`), para pôr atrás do conteúdo de um card com `overflow: 'hidden'`.
 */
export function RadialTint({ id }: { id: string }) {
  const { c } = useDS();
  return (
    <FillSvg>
      {(w, h) => (
        <>
          <Defs>
            <RadialGradient id={id} cx={w} cy={0} r={w * 1.3} fx={w} fy={0} gradientUnits="userSpaceOnUse">
              <Stop offset="0" stopColor={c.brand.tint} stopOpacity={1} />
              <Stop offset="0.6" stopColor={c.brand.tint} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Rect width={w} height={h} fill={`url(#${id})`} />
        </>
      )}
    </FillSvg>
  );
}
