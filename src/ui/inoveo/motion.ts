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
  /** Resposta ao dedo encostando e troca de cor de um controle. */
  press: 90,
  color: 160,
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

export type HapticKind = 'light' | 'selection' | 'success' | 'warning' | 'error';

const { AndroidHaptics, ImpactFeedbackStyle, NotificationFeedbackType } = Haptics;

/** No Android, as vibrações do próprio sistema, como a documentação do Expo recomenda no lugar de impacto e aviso. */
const ANDROID: Record<HapticKind, () => Promise<void>> = {
  light: () => Haptics.performAndroidHapticsAsync(AndroidHaptics.Context_Click),
  selection: () => Haptics.performAndroidHapticsAsync(AndroidHaptics.Clock_Tick),
  success: () => Haptics.performAndroidHapticsAsync(AndroidHaptics.Confirm),
  warning: () => Haptics.performAndroidHapticsAsync(AndroidHaptics.Long_Press),
  error: () => Haptics.performAndroidHapticsAsync(AndroidHaptics.Reject),
};

const IOS: Record<HapticKind, () => Promise<void>> = {
  light: () => Haptics.impactAsync(ImpactFeedbackStyle.Light),
  selection: () => Haptics.selectionAsync(),
  success: () => Haptics.notificationAsync(NotificationFeedbackType.Success),
  warning: () => Haptics.notificationAsync(NotificationFeedbackType.Warning),
  error: () => Haptics.notificationAsync(NotificationFeedbackType.Error),
};

/**
 * Vibração no celular; no navegador, nada. `light`: ação direta (marcar série, curtir). `selection`: troca de opção ou
 * de valor. `success`, `warning` e `error`: resultado (salvo, confirmação de perigo, falha).
 */
export async function tapHaptic(kind: HapticKind = 'light') {
  if (Platform.OS === 'web') return;
  try {
    await (Platform.OS === 'android' ? ANDROID : IOS)[kind]();
  } catch {
    // Aparelho sem vibração ou versão sem este efeito: segue sem.
  }
}
