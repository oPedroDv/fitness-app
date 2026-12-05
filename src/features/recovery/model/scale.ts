/** Escala própria 1–5 (RN-RC-03): rótulos descritivos, sem interpretação clínica. */
export const SCALE_LABEL = ['Muito ruim', 'Ruim', 'Regular', 'Boa', 'Muito boa'] as const;

export const SLEEP_STEP = 0.5;
export const SLEEP_DEFAULT = 7;

/** Horas de sono no passo do botão, dentro de 0–24 (RN-RC-02). */
export function stepSleep(current: number | undefined, delta: number): number {
  const base = current ?? SLEEP_DEFAULT - delta;
  return Math.max(0, Math.min(24, Math.round((base + delta) * 10) / 10));
}
