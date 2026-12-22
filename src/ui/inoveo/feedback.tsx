import { useEffect, useRef, type PropsWithChildren } from 'react';
import { useWindowDimensions, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';
import Animated, { cancelAnimation, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withSpring, withTiming } from 'react-native-reanimated';

import { duration, easing, spring, tapHaptic, useReduceMotion } from './motion';

/** Respostas curtas a um acontecimento: ligar algo (`Pop`), errar (`useShake`), estar ao vivo (`LiveDot`) e segurar − / +. */

/** O conteúdo "salta" (0,6 → 1 com mola) quando `on` passa a verdadeiro. Já ligado na abertura: parado. */
export function Pop({ on, children, style }: PropsWithChildren<{ on: boolean; style?: StyleProp<ViewStyle> }>) {
  const reduce = useReduceMotion();
  const scale = useSharedValue(1);
  const before = useRef(on);
  useEffect(() => {
    if (on && !before.current && !reduce) {
      scale.set(withSequence(withTiming(0.6, { duration: 0 }), withSpring(1, spring.magnet)));
    }
    before.current = on;
  }, [on, reduce, scale]);
  const pop = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return <Animated.View style={[style, pop]}>{children}</Animated.View>;
}

/** Balanço lateral curto quando um erro aparece ou muda. Com "reduzir movimento", nada: o texto e a borda bastam. */
export function useShake(error: string | undefined) {
  const reduce = useReduceMotion();
  const x = useSharedValue(0);
  const before = useRef(error);
  useEffect(() => {
    if (error && error !== before.current && !reduce) {
      const to = (value: number) => withTiming(value, { duration: 55 });
      x.set(withSequence(to(-6), to(6), to(-4), to(4), to(0)));
    }
    before.current = error;
  }, [error, reduce, x]);
  return useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
}

/** Ponto "ao vivo": respira devagar enquanto a sessão corre; parado com "reduzir movimento". */
export function LiveDot({ size, color }: { size: number; color: string }) {
  const reduce = useReduceMotion();
  const opacity = useSharedValue(1);
  useEffect(() => {
    if (reduce) return;
    opacity.set(withRepeat(withTiming(0.35, { duration: 1000, easing: easing.linear }), -1, true));
    return () => {
      cancelAnimation(opacity);
      opacity.set(1);
    };
  }, [reduce, opacity]);
  const breathe = useAnimatedStyle(() => ({ opacity: opacity.value }));
  return <Animated.View style={[{ width: size, height: size, borderRadius: size / 2, backgroundColor: color }, breathe]} />;
}

const HOLD = { delay: 350, every: 110 } as const;

/**
 * Botão − / + que repete enquanto a pessoa segura. `step` devolve `false` quando o valor não mudou (chegou ao limite):
 * aí não vibra e a repetição para. Use só onde cada passo não dispara uma chamada ao servidor.
 */
export function useHoldRepeat(step: () => boolean) {
  const latest = useRef(step);
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  useEffect(() => {
    latest.current = step;
  });
  const stop = () => clearInterval(timer.current);
  useEffect(() => () => clearInterval(timer.current), []);
  const run = () => {
    if (latest.current()) tapHaptic('selection');
    else stop();
  };
  return {
    onPress: run,
    delayLongPress: HOLD.delay,
    onLongPress: () => {
      stop();
      timer.current = setInterval(run, HOLD.every);
      run();
    },
    onPressOut: stop,
  };
}

/** Sobe a folha (`BottomSheet`) ao abrir; o fundo aparece em fade. Montado de novo a cada abertura, porque o `Modal` fechado não desenha os filhos. */
export function Rise({ children, style, ...props }: ViewProps) {
  const reduce = useReduceMotion();
  const { height } = useWindowDimensions();
  const y = useSharedValue(reduce ? 0 : height * 0.5);
  useEffect(() => {
    y.set(withTiming(0, { duration: duration.standard + 100, easing: easing.standard }));
  }, [y]);
  const rise = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  return (
    <Animated.View {...props} style={[style, rise]}>
      {children}
    </Animated.View>
  );
}
