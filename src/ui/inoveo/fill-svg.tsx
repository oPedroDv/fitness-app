import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg from 'react-native-svg';

/**
 * SVG que cobre o pai inteiro (degradês de fundo). Mede o pai e desenha em pixels: no nativo, `width="100%"` em SVG
 * posicionado por cima pode ser medido errado e cobrir só parte do botão ou do card.
 */
export function FillSvg({ children }: { children: (width: number, height: number) => ReactNode }) {
  const [size, setSize] = useState<{ w: number; h: number }>();
  return (
    <View
      pointerEvents="none"
      style={StyleSheet.absoluteFill}
      onLayout={(e) => {
        const { width, height } = e.nativeEvent.layout;
        if (!size || size.w !== width || size.h !== height) setSize({ w: width, h: height });
      }}>
      {size ? (
        <Svg width={size.w} height={size.h}>
          {children(size.w, size.h)}
        </Svg>
      ) : null}
    </View>
  );
}
