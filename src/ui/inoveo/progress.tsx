import { useEffect, useId, useState } from 'react';
import { Animated, Easing, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';

import { DSText } from './text';
import { useDS } from './theme';
import { fixed, fontFamily } from './tokens';

/**
 * Barra de progresso: trilho `layer.raised` (ADR 0004; ou `trackColor`), preenchimento
 * `brand.primary` (ou `color`), altura 5–6 e raio 3. O preenchimento cresce até o valor em 1 s,
 * `cubic-bezier(.2,.8,.2,1)`, ao aparecer e a cada mudança (protótipo).
 */
export function LinearProgress({
  percent,
  height = 6,
  color,
  trackColor,
  accessibilityLabel,
}: {
  percent: number;
  height?: 5 | 6;
  color?: string;
  trackColor?: string;
  accessibilityLabel?: string;
}) {
  const { c } = useDS();
  const value = Math.max(0, Math.min(100, percent));
  const [width] = useState(() => new Animated.Value(0));
  useEffect(() => {
    Animated.timing(width, { toValue: value, duration: 1000, easing: Easing.bezier(0.2, 0.8, 0.2, 1), useNativeDriver: false }).start();
  }, [value, width]);
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(value) }}
      style={{ height, borderRadius: 3, backgroundColor: trackColor ?? c.layer.raised, overflow: 'hidden' }}>
      <Animated.View
        style={{
          height: '100%',
          width: width.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] }),
          borderRadius: 3,
          backgroundColor: color ?? c.brand.primary,
        }}
      />
    </View>
  );
}

/**
 * Anel de progresso (protótipo): 96 de lado, raio 42, traço 8 arredondado, trilho `layer.raised` e o arco em
 * degradê #A6E8B7 → #4FA867. No centro, o valor (22·700) e a legenda (10).
 */
export function CircularProgress({ percent, label, caption, size = 96, accessibilityLabel }: { percent: number; label: string; caption?: string; size?: number; accessibilityLabel?: string }) {
  const { c } = useDS();
  const id = useId().replace(/:/g, '');
  const value = Math.max(0, Math.min(100, percent));
  const length = 2 * Math.PI * 42;
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel ?? `${label}${caption ? ` ${caption}` : ''}`}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(value) }}
      style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="0 0 100 100" style={{ transform: [{ rotate: '-90deg' }] }}>
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={fixed.ringGradient[0]} />
            <Stop offset="1" stopColor={fixed.ringGradient[1]} />
          </LinearGradient>
        </Defs>
        <Circle cx="50" cy="50" r="42" fill="none" stroke={c.layer.raised} strokeWidth="8" />
        <Circle
          cx="50"
          cy="50"
          r="42"
          fill="none"
          stroke={`url(#${id})`}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={`${length}`}
          strokeDashoffset={length * (1 - value / 100)}
        />
      </Svg>
      <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }}>
        <DSText numeric style={{ fontSize: 22, letterSpacing: 22 * -0.02, fontFamily: fontFamily[700] }}>
          {label}
        </DSText>
        {caption ? (
          <DSText tone="secondary" style={{ fontSize: 10 }}>
            {caption}
          </DSText>
        ) : null}
      </View>
    </View>
  );
}
