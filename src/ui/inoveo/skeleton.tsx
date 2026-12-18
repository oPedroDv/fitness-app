import { useEffect, useId, useState, type ReactNode } from 'react';
import { View, type DimensionValue, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { cancelAnimation, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withTiming } from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { duration, easing, useReduceMotion } from './motion';
import { useDS } from './theme';
import { type as typeScale, type TypeName } from './tokens';

/**
 * Carregamento de conteúdo (microinteração 5, ADR 0004 do app): esqueleto com o formato do conteúdo final e brilho que
 * atravessa da esquerda para a direita em 1,4 s; os itens reais entram em sequência (`Stagger`). O esqueleto ocupa o
 * lugar do conteúdo desde o início (nada de dado provisório errado), mas os blocos só aparecem depois de 200 ms, com
 * fade: resposta rápida não pisca. Com "reduzir movimento": esqueleto parado e entrada em fade.
 */

/** Faixa de brilho que atravessa o bloco (só transform). */
function Shimmer({ width, height }: { width: number; height: number }) {
  const { c } = useDS();
  const id = useId().replace(/:/g, '');
  const t = useSharedValue(0);
  const band = Math.max(80, width * 0.6);
  useEffect(() => {
    t.value = withRepeat(withTiming(1, { duration: duration.shimmer, easing: easing.linear }), -1, false);
    return () => cancelAnimation(t);
  }, [t]);
  const move = useAnimatedStyle(() => ({ transform: [{ translateX: -band + t.value * (width + band) }] }));
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', top: 0, left: 0, width: band, height }, move]}>
      <Svg width={band} height={height}>
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor={c.layer.top} stopOpacity={0} />
            <Stop offset="0.5" stopColor={c.layer.top} stopOpacity={0.9} />
            <Stop offset="1" stopColor={c.layer.top} stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Rect width={band} height={height} fill={`url(#${id})`} />
      </Svg>
    </Animated.View>
  );
}

/**
 * Bloco do esqueleto. `on="card"` (padrão) para dentro de um card; `on="screen"` direto no fundo da tela, com a cor do
 * card.
 */
export function Skeleton({
  width = '100%',
  height,
  radius = 6,
  on = 'card',
  style,
}: {
  width?: DimensionValue;
  height: number;
  radius?: number;
  on?: 'card' | 'screen';
  style?: StyleProp<ViewStyle>;
}) {
  const { c } = useDS();
  const reduce = useReduceMotion();
  const [size, setSize] = useState<{ w: number; h: number }>();
  const shown = useSharedValue(0);
  useEffect(() => {
    shown.value = withDelay(duration.skeletonDelay, withTiming(1, { duration: duration.reduced }));
  }, [shown]);
  const appear = useAnimatedStyle(() => ({ opacity: shown.value }));
  return (
    <Animated.View
      onLayout={(e) => {
        const { width: w, height: h } = e.nativeEvent.layout;
        if (!size || size.w !== w || size.h !== h) setSize({ w, h });
      }}
      style={[{ width, height, borderRadius: radius, overflow: 'hidden', backgroundColor: on === 'card' ? c.layer.raised : c.layer.card }, style, appear]}>
      {!reduce && size ? <Shimmer width={size.w} height={size.h} /> : null}
    </Animated.View>
  );
}

/**
 * Linha de texto no esqueleto: ocupa a altura de linha do papel (`variant`), então o card não muda de tamanho quando o
 * texto real chega.
 */
export function SkeletonText({ variant = 'text', width = '60%', style }: { variant?: TypeName; width?: DimensionValue; style?: StyleProp<ViewStyle> }) {
  const role = typeScale[variant];
  return (
    <View style={[{ height: role.lineHeight, justifyContent: 'center' }, style]}>
      <Skeleton width={width} height={Math.max(8, Math.round(role.fontSize * 0.72))} radius={4} />
    </View>
  );
}

/** Agrupa um esqueleto para os leitores de tela: anuncia "Carregando" uma vez e esconde os blocos. */
export function SkeletonGroup({ children, label = 'Carregando', style }: { children: ReactNode; label?: string; style?: StyleProp<ViewStyle> }) {
  return (
    <View accessible accessibilityLabel={label} accessibilityState={{ busy: true }} style={style}>
      {children}
    </View>
  );
}

/**
 * Estado do carregamento de uma lista ou card. `skeleton`: o esqueleto ocupa o lugar do conteúdo (os blocos só ficam
 * visíveis depois de 200 ms, no próprio `Skeleton`). `animate`: os itens reais entram em sequência; só quando a tela
 * abriu carregando (dados em cache entram parados).
 */
export function useContentLoad(pending: boolean) {
  const [cameFromLoading] = useState(pending);
  return { skeleton: pending, animate: cameFromLoading };
}

/**
 * Item que entra em sequência: fade e translateY 8 → 0, 40 ms depois do anterior. Só os 8 primeiros animam; do 9º em
 * diante (e as páginas seguintes de uma lista) aparecem junto, sem atraso. `animate={false}` mostra direto. Com "reduzir movimento", só o fade de 150 ms.
 */
export function Stagger({ index, animate = true, children, style }: { index: number; animate?: boolean; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const reduce = useReduceMotion();
  const [start] = useState(() => ({ animate: animate && index < duration.staggerMax, reduce }));
  const opacity = useSharedValue(start.animate ? 0 : 1);
  const y = useSharedValue(start.animate && !start.reduce ? 8 : 0);
  useEffect(() => {
    if (!start.animate) return;
    if (start.reduce) {
      opacity.value = withTiming(1, { duration: duration.reduced });
      return;
    }
    const delay = index * duration.stagger;
    const timing = { duration: duration.standard, easing: easing.standard };
    opacity.value = withDelay(delay, withTiming(1, timing));
    y.value = withDelay(delay, withTiming(0, timing));
  }, [start, index, opacity, y]);
  const enter = useAnimatedStyle(() => ({ opacity: opacity.value, transform: [{ translateY: y.value }] }));
  return <Animated.View style={[style, enter]}>{children}</Animated.View>;
}
