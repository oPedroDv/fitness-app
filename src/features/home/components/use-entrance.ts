import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Easing } from 'react-native';

/**
 * Valor de 0 a 1 que sobe em ~1 s ao entrar na tela (plano, fase 3), ou fica em 1 de cara com "reduzir movimento".
 * Curva do protótipo: cubic-bezier(.2,.8,.2,1).
 */
export function useEntrance(durationMs = 1000) {
  const [value] = useState(() => new Animated.Value(0));
  useEffect(() => {
    let cancelled = false;
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (cancelled) return;
      if (reduce) value.setValue(1);
      else
        Animated.timing(value, {
          toValue: 1,
          duration: durationMs,
          easing: Easing.bezier(0.2, 0.8, 0.2, 1),
          useNativeDriver: false,
        }).start();
    });
    return () => {
      cancelled = true;
    };
  }, [durationMs, value]);
  return value;
}
