import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { spring, useReduceMotion } from './motion';
import { colorTransition, Press } from './press';
import { DSText } from './text';
import { useDS } from './theme';
import { fixed } from './tokens';

/**
 * Interruptor (protótipo, "Dia de descanso"): trilho 52 × 32, raio 16, padding 3; ligado `brand.primary`, desligado
 * `surface.elevated`; bolinha branca de 26 com sombra. Com `label`, vira a linha inteira tocável (título 15·700 e
 * detalhe 12 `text.secondary`). A bolinha desliza com mola e o trilho troca de cor em fade.
 */
export function Toggle({
  value,
  onChange,
  label,
  detail,
  disabled,
}: {
  value: boolean;
  onChange: (value: boolean) => void;
  label: string;
  detail?: string;
  disabled?: boolean;
}) {
  const { c } = useDS();
  const reduce = useReduceMotion();
  const x = useSharedValue(value ? 20 : 0);
  useEffect(() => {
    const to = value ? 20 : 0;
    x.set(reduce ? to : withSpring(to, spring.toggle));
  }, [value, reduce, x]);
  const slide = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  return (
    <Press
      onPress={() => onChange(!value)}
      disabled={disabled}
      pressedScale={1}
      pressedOpacity={1}
      haptic="selection"
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value, disabled: !!disabled }}
      style={{ minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingVertical: 14 }}>
      <View style={{ flex: 1 }}>
        <DSText variant="text">{label}</DSText>
        {detail ? (
          <DSText variant="meta" style={{ marginTop: 2 }}>
            {detail}
          </DSText>
        ) : null}
      </View>
      <Animated.View style={[{ width: 52, height: 32, borderRadius: 16, padding: 3, backgroundColor: value ? c.brand.primary : c.layer.raised }, colorTransition]}>
        <Animated.View
          style={[
            {
              width: 26,
              height: 26,
              borderRadius: 13,
              backgroundColor: fixed.knob,
              shadowColor: fixed.shadow,
              shadowOpacity: 0.25,
              shadowRadius: 3,
              shadowOffset: { width: 0, height: 1 },
              elevation: 2,
            },
            slide,
          ]}
        />
      </Animated.View>
    </Press>
  );
}
