import type { RecordingType } from '@/api/types';

import type { FieldValues } from './fields';

/** Exercício e treino em edição no plano. `key` só identifica a linha na tela, não vai para o servidor. */
export type PlanItemDraft = { key: number; exerciseId: string; exerciseName: string; recordingType: RecordingType; values: FieldValues; notes?: string };
export type WorkoutDraft = { key: number; name: string; items: PlanItemDraft[] };
