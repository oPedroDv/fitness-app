import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
import { Easing, useReducedMotion } from 'react-native-reanimated';

/**
 * Movimento do app (ADR 0004 do app, item 2, orientado pelo responsável em 2026-12-18): curva, durações e molas das
 * microinterações. Anima só `transform` e `opacity` sempre que dá. Com "reduzir movimento" ligado, cada interação
 * troca a animação por um fade de `duration.reduced` ou pela mudança imediata do estado.
 */
export const easing = {
  /** Padrão: cubic-bezier(0.22, 1, 0.36, 1). */
  standard: Easing.bezier(0.22, 1, 0.36, 1),
  linear: Easing.linear,
} as const;

export const duration = {
  standard: 250,
  /** Fade que substitui as animações com "reduzir movimento". */
  reduced: 150,
  /** Brilho do esqueleto atravessando o bloco. */
  shimmer: 1400,
  /** Atraso entre itens que entram em sequência e quantos itens entram assim (o resto entra junto). */
  stagger: 40,
  staggerMax: 8,
  /** Os blocos do esqueleto só aparecem se a resposta demorar mais que isto (evita piscar). */
  skeletonDelay: 200,
} as const;

/** Molas (rigidez e amortecimento). */
export const spring = {
  standard: { stiffness: 400, damping: 30 },
  toggle: { stiffness: 500, damping: 30 },
  indicator: { stiffness: 400, damping: 32 },
  magnet: { stiffness: 300, damping: 15 },
  progress: { stiffness: 120, damping: 20 },
} as const;

/** `true` com "reduzir movimento" ligado no aparelho (ou `prefers-reduced-motion` no navegador). */
export function useReduceMotion(): boolean {
  return useReducedMotion();
}

/** Toque curto de vibração no celular, no lugar de `navigator.vibrate(30)`; no navegador, nada. */
export function tapHaptic(kind: 'light' | 'success' = 'light') {
  if (Platform.OS === 'web') return;
  const run = kind === 'success' ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success) : Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  run.catch(() => undefined);
}
