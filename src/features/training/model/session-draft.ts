import type { PlannedParameters, RecordingType, Session, SetInput } from '@/api/types';

import { readFieldValues, toFieldValues, type FieldValues } from './fields';
import { isSetComplete, performedFields, type FieldKey } from './recording';

/**
 * Estado editável de uma sessão. `done` é o check da série: só existe no aparelho. O servidor guarda apenas as
 * séries realizadas, então só as marcadas são enviadas (ADR 0002 do app, divergência "série concluída").
 */
export type DraftSet = { key: number; values: FieldValues; done: boolean };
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

/** Rascunho a partir do servidor: as séries já gravadas chegam marcadas. Sessão nova de plano: séries do planejado. */
export function draftFrom(session: Session): DraftExercise[] {
  return (session.exercises ?? []).map((e) => {
    const exercise: DraftExercise = {
      key: draftKey(),
      exerciseId: e.exerciseId!,
      exerciseName: e.exerciseName!,
      recordingType: e.recordingType!,
      planned: e.planned,
      sets: (e.sets ?? []).map((set) => ({
        key: draftKey(),
        values: toFieldValues(performedFields(e.recordingType), set as Partial<Record<FieldKey, number>>),
        done: true,
      })),
    };
    if (session.status === 'IN_PROGRESS' && exercise.sets.length === 0) exercise.sets = plannedSets(exercise);
    return exercise;
  });
}

/** Séries a fazer, a partir do planejado (no mínimo uma). */
export function plannedSets(exercise: DraftExercise): DraftSet[] {
  const count = Math.max(1, Math.min(exercise.planned?.sets ?? 1, 20));
  return Array.from({ length: count }, () => nextSet({ ...exercise, sets: [] }));
}

/** Nova série: repete a anterior ou, na primeira, parte do planejado (repetições, carga, duração, distância). */
export function nextSet(exercise: DraftExercise): DraftSet {
  const last = exercise.sets.at(-1);
  if (last) return { key: draftKey(), values: { ...last.values }, done: false };
  const specs = performedFields(exercise.recordingType);
  return {
    key: draftKey(),
    values: toFieldValues(specs, exercise.planned as Partial<Record<FieldKey, number>>),
    done: false,
  };
}

/** A série pode ser marcada? Valores válidos e os obrigatórios do tipo preenchidos (T-06). */
export function canComplete(exercise: DraftExercise, set: DraftSet): boolean {
  const errors: Record<string, string> = {};
  const values = readFieldValues(performedFields(exercise.recordingType), set.values, '', errors);
  return Object.keys(errors).length === 0 && isSetComplete(exercise.recordingType, values);
}

/**
 * Rascunho → corpo do PUT /sessions/{id}/exercises. Vão todos os exercícios, mas só as séries marcadas; os
 * caminhos de erro usam o índice enviado, o mesmo que o servidor devolve.
 */
export function toRequest(exercises: DraftExercise[]) {
  const errors: Record<string, string> = {};
  const body = exercises.map((e, i) => ({
    exerciseId: e.exerciseId,
    sets: e.sets
      .filter((set) => set.done)
      .map(
        (set, j) =>
          readFieldValues(performedFields(e.recordingType), set.values, `exercises[${i}].sets[${j}].`, errors) as SetInput,
      ),
  }));
  return { body, errors };
}

/** Um exercício conta como feito quando todas as suas séries estão marcadas. */
export function draftProgress(exercises: DraftExercise[]) {
  const done = exercises.filter((e) => e.sets.length > 0 && e.sets.every((s) => s.done)).length;
  return { done, total: exercises.length };
}

/** Progresso de uma sessão gravada: exercício feito quando atingiu as séries planejadas (ou tem ao menos uma). */
export function sessionProgress(session: Session) {
  const exercises = session.exercises ?? [];
  const done = exercises.filter((e) => (e.sets?.length ?? 0) >= Math.max(1, e.planned?.sets ?? 1)).length;
  return { done, total: exercises.length };
}

export function progressText({ done, total }: { done: number; total: number }): string {
  if (total === 0) return 'Nenhum exercício ainda';
  return `${done} de ${total} ${total === 1 ? 'exercício' : 'exercícios'}`;
}

/** Tempo decorrido como mm:ss (ou h:mm:ss). */
export function clock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, '0');
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${String(m).padStart(2, '0')}:${ss}`;
}
