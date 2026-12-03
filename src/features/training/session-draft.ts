import type { PlannedParameters, RecordingType, Session, SetInput } from '@/api/types';
import { performedFields, type FieldKey } from '@/lib/recording';

import { readFieldValues, toFieldValues, type FieldValues } from './param-fields';

/** Estado editável de uma sessão: exercícios na ordem, cada um com suas séries digitadas. */
export type DraftSet = { key: number; values: FieldValues };
export type DraftExercise = {
  key: number;
  exerciseId: string;
  exerciseName: string;
  recordingType: RecordingType;
  planned?: PlannedParameters;
  sets: DraftSet[];
};

let nextKey = 1;
export const draftKey = () => nextKey++;

export function draftFrom(session: Session): DraftExercise[] {
  return (session.exercises ?? []).map((e) => ({
    key: draftKey(),
    exerciseId: e.exerciseId!,
    exerciseName: e.exerciseName!,
    recordingType: e.recordingType!,
    planned: e.planned,
    sets: (e.sets ?? []).map((set) => ({
      key: draftKey(),
      values: toFieldValues(performedFields(e.recordingType), set as Partial<Record<FieldKey, number>>),
    })),
  }));
}

/** Nova série: repete a anterior ou, na primeira, parte do planejado (repetições, carga, duração, distância). */
export function nextSet(exercise: DraftExercise): DraftSet {
  const last = exercise.sets.at(-1);
  if (last) return { key: draftKey(), values: { ...last.values } };
  const specs = performedFields(exercise.recordingType);
  return { key: draftKey(), values: toFieldValues(specs, exercise.planned as Partial<Record<FieldKey, number>>) };
}

/** Rascunho → corpo do PUT /sessions/{id}/exercises; erros de digitação no formato de caminho do servidor. */
export function toRequest(exercises: DraftExercise[]) {
  const errors: Record<string, string> = {};
  const body = exercises.map((e, i) => ({
    exerciseId: e.exerciseId,
    sets: e.sets.map(
      (set, j) => readFieldValues(performedFields(e.recordingType), set.values, `exercises[${i}].sets[${j}].`, errors) as SetInput,
    ),
  }));
  return { body, errors };
}
