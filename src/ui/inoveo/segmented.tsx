import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { spring, useReduceMotion } from './motion';
import { Press } from './press';
import { DSText } from './text';
import { useDS } from './theme';
import { fixed, fontFamily, radius } from './tokens';

const GAP = 4;

/**
 * Controle segmentado (protótipo: Histórico, Aparência): trilho `surface.elevated`, raio 14, padding e espaço 4; itens
 * de 40 e raio 10, 14·700. Ativo: `surface.primary`, texto `text.primary` e sombra leve; inativo: transparente,
 * `text.secondary`. O fundo do ativo é uma peça só, que desliza até a opção escolhida (com "reduzir movimento", troca
 * direto).
 */
export function SegmentedControl<V extends string>({
  options,
  value,
  onChange,
  accessibilityLabel,
}: {
  options: { value: V; label: string; disabled?: boolean }[];
  value?: V;
  onChange: (value: V) => void;
  accessibilityLabel?: string;
}) {
  const { c } = useDS();
  const reduce = useReduceMotion();
  const [width, setWidth] = useState(0);
  const index = options.findIndex((o) => o.value === value);
  const item = width ? (width - GAP * 2 - GAP * (options.length - 1)) / options.length : 0;
  const x = useSharedValue(0);
  const placed = useRef(false);
  useEffect(() => {
    if (!item || index < 0) {
      placed.current = false;
      return;
    }
    const to = index * (item + GAP);
    // A primeira posição (abertura ou primeira escolha) entra parada.
    x.set(placed.current && !reduce ? withSpring(to, spring.indicator) : to);
    placed.current = true;
  }, [index, item, reduce, x]);
  const slide = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel={accessibilityLabel}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      style={{ flexDirection: 'row', gap: GAP, padding: GAP, borderRadius: radius.control, backgroundColor: c.layer.raised }}>
      {item && index >= 0 ? (
        <Animated.View
          pointerEvents="none"
          style={[
            {
              position: 'absolute',
              top: GAP,
              left: GAP,
              width: item,
              height: 40,
              borderRadius: 10,
              backgroundColor: c.layer.top,
              shadowColor: fixed.shadow,
              shadowOpacity: 0.18,
              shadowRadius: 3,
              shadowOffset: { width: 0, height: 1 },
              elevation: 1,
            },
            slide,
          ]}
        />
      ) : null}
      {options.map((o) => {
        const active = o.value === value;
        return (
          <Press
            key={o.value}
            onPress={() => onChange(o.value)}
            disabled={o.disabled}
            accessibilityRole="tab"
            accessibilityLabel={o.label}
            accessibilityState={{ selected: active, disabled: !!o.disabled }}
            haptic="selection"
            style={{ flex: 1, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center', zIndex: 1, elevation: 2 }}>
            <DSText style={{ fontFamily: fontFamily[700], fontSize: 14, color: active ? c.text.primary : c.text.secondary }} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>
              {o.label}
            </DSText>
          </Press>
        );
      })}
    </View>
  );
}
