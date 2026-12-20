import { useEffect, useState } from 'react';
import { StyleSheet, useWindowDimensions, type LayoutChangeEvent } from 'react-native';
import Animated, { interpolate, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BRAND_GAP, BrandBars, BrandWordmark } from './brand-mark';
import { easing, useReduceMotion } from './motion';
import { useDS } from './theme';

/** Escala da marca no centro da tela. */
const CENTER_SCALE = 1.6;

/** Linha do tempo da abertura, em ms (design "Animação de abertura"). */
export const intro = {
  bars: { delay: 100, duration: 500 },
  name: { delay: 350, duration: 500 },
  move: { delay: 1400, duration: 800 },
  reveal: { delay: 1750, duration: 600 },
} as const;
const TOTAL = intro.reveal.delay + intro.reveal.duration;

/**
 * Abertura do app: sobre o fundo `background.primary`, a marca INOVEO aparece no centro (barras e depois o nome). Com
 * `target`, ela desliza e encolhe até esse ponto (o lugar da marca na tela Entrar, a partir da área segura do topo) e
 * o fundo some, mostrando a tela de baixo já com a marca no lugar. Sem `target` (já logado), a marca some junto com o
 * fundo. Com "reduzir movimento", não aparece. `onDone` avisa quando pode sair da árvore.
 */
export function BrandIntro({ target: targetProp, onDone }: { target: { top: number; left: number } | null; onDone: () => void }) {
  const { c } = useDS();
  const insets = useSafeAreaInsets();
  const { width: screenW, height: screenH } = useWindowDimensions();
  const reduce = useReduceMotion();
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  // O alvo fica fixo a partir da medida da marca (a rota inicial pode se resolver logo depois da primeira renderização).
  const [target, setTarget] = useState(targetProp);

  const bars = useSharedValue(0);
  const name = useSharedValue(0);
  const move = useSharedValue(0);
  const veil = useSharedValue(1);

  // Ponto final: o alvo, ou o centro (sem alvo a marca não se move).
  const top = target ? insets.top + target.top : 0;
  const left = target ? target.left : 0;
  const dx = size ? screenW / 2 - (left + size.w / 2) : 0;
  const dy = size ? screenH / 2 - (top + size.h / 2) : 0;

  useEffect(() => {
    if (reduce) {
      onDone();
      return;
    }
    if (!size) return;
    const t = (d: { delay: number; duration: number }) => withDelay(d.delay, withTiming(1, { duration: d.duration, easing: easing.standard }));
    bars.value = t(intro.bars);
    name.value = t(intro.name);
    if (target) move.value = t(intro.move);
    veil.value = withDelay(intro.reveal.delay, withTiming(0, { duration: intro.reveal.duration, easing: easing.standard }));
    const done = setTimeout(onDone, TOTAL);
    return () => clearTimeout(done);
    // A abertura roda uma vez, quando a marca já foi medida.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduce, size]);

  const veilStyle = useAnimatedStyle(() => ({ opacity: veil.value }));
  const markStyle = useAnimatedStyle(() => ({
    // Sem alvo, a marca some com o fundo; com alvo, fica e cobre a da tela de baixo até o fim.
    opacity: target ? 1 : veil.value,
    transform: [
      { translateX: interpolate(move.value, [0, 1], [dx, 0]) },
      { translateY: interpolate(move.value, [0, 1], [dy, 0]) },
      { scale: interpolate(move.value, [0, 1], [CENTER_SCALE, 1]) },
    ],
  }));
  const barsStyle = useAnimatedStyle(() => ({ opacity: bars.value, transform: [{ translateY: (1 - bars.value) * 8 }] }));
  const nameStyle = useAnimatedStyle(() => ({ opacity: name.value, transform: [{ translateX: (1 - name.value) * -8 }] }));

  if (reduce) return null;

  const onLayout = (e: LayoutChangeEvent) => {
    if (size) return;
    setTarget(targetProp);
    setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height });
  };

  return (
    <Animated.View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={StyleSheet.absoluteFill}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: c.background.primary }, veilStyle]} />
      <Animated.View
        onLayout={onLayout}
        style={[
          { position: 'absolute', top, left, flexDirection: 'row', alignItems: 'center', gap: BRAND_GAP },
          markStyle,
        ]}>
        <Animated.View style={barsStyle}>
          <BrandBars />
        </Animated.View>
        <Animated.View style={nameStyle}>
          <BrandWordmark />
        </Animated.View>
      </Animated.View>
    </Animated.View>
  );
}
