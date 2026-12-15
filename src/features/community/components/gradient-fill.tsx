import { useId } from 'react';
import { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { ds } from '@/ui/inoveo';
import { FillSvg } from '@/ui/inoveo/fill-svg';

/** Fundo em degradê horizontal do protótipo, atrás do conteúdo (chip ativo, Participar, Entrar). */
export function GradientFill({ radius }: { radius: number }) {
  const stops = ds.fixed.chipGradient;
  const id = `community-gradient-${useId().replace(/:/g, '')}`;
  return (
    <FillSvg>
      {(w, h) => (
        <>
          <Defs>
            <LinearGradient id={id} x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor={stops[0]} />
              <Stop offset="1" stopColor={stops[1]} />
            </LinearGradient>
          </Defs>
          <Rect x={0} y={0} width={w} height={h} rx={radius} ry={radius} fill={`url(#${id})`} />
        </>
      )}
    </FillSvg>
  );
}
