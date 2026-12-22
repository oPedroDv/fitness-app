import { Pressable, type GestureResponderEvent, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';

import { duration, spring, tapHaptic, useReduceMotion, type HapticKind } from './motion';
import { state } from './tokens';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/** Troca de cor de fundo com fade curto (transição do Reanimated 4). */
export const colorTransition = { transitionProperty: 'backgroundColor', transitionDuration: duration.color } as const;

/**
 * Área tocável com os estados do plano 1.5: pressionado encolhe (0,98 por padrão) e volta com mola; desabilitado fica
 * com opacidade 0,4. Com `pressedScale={1}` (linhas de lista) ou "reduzir movimento", o toque esmaece em vez de
 * encolher. `haptic` vibra no toque; `animateColor` suaviza a troca do fundo (controles que selecionam). Mínimo de
 * 44 × 44 fica a cargo de quem usa (as medidas de cada componente já respeitam).
 */
export function Press({
  style,
  disabled,
  pressedScale = state.pressedScale,
  pressedOpacity,
  haptic,
  animateColor,
  accessibilityState,
  onPress,
  onPressIn,
  onPressOut,
  ...props
}: Omit<PressableProps, 'style'> & {
  style?: StyleProp<ViewStyle>;
  pressedScale?: number;
  /** Opacidade enquanto pressionado; `1` desliga o esmaecer. */
  pressedOpacity?: number;
  haptic?: HapticKind;
  animateColor?: boolean;
}) {
  const reduce = useReduceMotion();
  const pressed = useSharedValue(0);
  const scale = reduce ? 1 : pressedScale;
  const opacity = pressedOpacity ?? (scale === 1 ? state.pressedOpacity : 1);
  const feedback = useAnimatedStyle(() => ({
    ...(scale === 1 ? null : { transform: [{ scale: 1 - (1 - scale) * pressed.value }] }),
    ...(opacity === 1 ? null : { opacity: 1 - (1 - opacity) * pressed.value }),
  }));
  return (
    <AnimatedPressable
      {...props}
      disabled={disabled}
      accessibilityState={{ disabled: !!disabled, ...accessibilityState }}
      onPress={
        onPress
          ? (e: GestureResponderEvent) => {
              if (haptic) tapHaptic(haptic);
              onPress(e);
            }
          : onPress
      }
      onPressIn={(e: GestureResponderEvent) => {
        pressed.set(withTiming(1, { duration: duration.press }));
        onPressIn?.(e);
      }}
      onPressOut={(e: GestureResponderEvent) => {
        pressed.set(reduce ? withTiming(0, { duration: duration.reduced }) : withSpring(0, spring.standard));
        onPressOut?.(e);
      }}
      style={[style, animateColor ? colorTransition : null, feedback, disabled ? { opacity: state.disabledOpacity } : null]}
    />
  );
}
