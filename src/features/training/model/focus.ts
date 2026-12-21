import { parseDecimal, toInput } from '@/lib/format';

import type { FieldKey } from './recording';
import type { DraftExercise } from './session-draft';

/**
 * Modo foco da sessão (ADR 0005 do app, mock "Sessão"): um exercício por vez, a série atual em destaque e os botões
 * − / +. Funções puras, testadas.
 */

/** Passo dos botões − / + por campo, nas unidades digitadas (minutos para duração). */
export const STEP: Record<FieldKey, number> = {
  loadKg: 2.5,
  reps: 1,
  durationSeconds: 0.5,
  distanceKm: 0.5,
  sets: 1,
  restSeconds: 15,
};

/** Rótulo e unidade de cada campo no modo foco. */
export const FOCUS_FIELD: Record<FieldKey, { label: string; unit?: string }> = {
  loadKg: { label: 'Carga', unit: 'kg' },
  reps: { label: 'Repetições' },
  durationSeconds: { label: 'Tempo', unit: 'min' },
  distanceKm: { label: 'Distância', unit: 'km' },
  sets: { label: 'Séries' },
  restSeconds: { label: 'Descanso', unit: 's' },
};

/**
 * Soma `direction` passos ao texto do campo e devolve o texto novo (vírgula decimal). Texto vazio ou inválido parte do
 * zero; nunca fica negativo. Arredonda para evitar 0,30000000000000004.
 */
export function stepValue(text: string, key: FieldKey, direction: 1 | -1): string {
  const parsed = parseDecimal(text);
  const base = parsed.invalid ? 0 : (parsed.value ?? 0);
  const next = Math.max(0, Math.round((base + STEP[key] * direction) * 100) / 100);
  return toInput(next);
}

/** Índice da primeira série não marcada; −1 se todas estão feitas. */
export function currentSetIndex(exercise: DraftExercise): number {
  return exercise.sets.findIndex((s) => !s.done);
}

export const isExerciseDone = (exercise: DraftExercise) => exercise.sets.length > 0 && exercise.sets.every((s) => s.done);

/**
 * Exercício em foco: o escolhido pela pessoa, se ainda existe; senão o primeiro com série pendente; senão o último.
 * −1 sem exercícios.
 */
export function focusIndex(draft: DraftExercise[], chosenKey: number | undefined): number {
  if (!draft.length) return -1;
  const chosen = draft.findIndex((e) => e.key === chosenKey);
  if (chosen >= 0) return chosen;
  const pending = draft.findIndex((e) => !isExerciseDone(e));
  return pending >= 0 ? pending : draft.length - 1;
}

/** Próximo exercício com série pendente depois do foco (dando a volta); −1 se não há. */
export function nextPendingIndex(draft: DraftExercise[], from: number): number {
  for (let step = 1; step < draft.length; step++) {
    const i = (from + step) % draft.length;
    if (!isExerciseDone(draft[i])) return i;
  }
  return -1;
}
