import { useId } from 'react';
import { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { ds } from '@/ui/inoveo';
import { FillSvg } from '@/ui/inoveo/fill-svg';

/**
 * Fundo em degradê do protótipo, atrás do conteúdo: horizontal (chip ativo, Participar, Entrar) ou vertical com o
 * degradê do botão primário (botão + da Comunidade).
 */
export function GradientFill({ radius, vertical }: { radius: number; vertical?: boolean }) {
  const stops = vertical ? ds.fixed.primaryGradient : ds.fixed.chipGradient;
  const id = `community-gradient-${useId().replace(/:/g, '')}`;
  return (
    <FillSvg>
      {(w, h) => (
        <>
          <Defs>
            <LinearGradient id={id} x1="0" y1="0" x2={vertical ? '0' : '1'} y2={vertical ? '1' : '0'}>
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
