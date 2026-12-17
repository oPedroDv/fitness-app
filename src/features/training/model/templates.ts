/** Treinos prontos (UC-TR-17..19): rótulos da combinação como a API devolve (ADR 0024 do backend, OB-05). */
import type { WorkoutTemplate } from '@/api/types';

/** Família do treino pronto sugerido (OB-05), como a API devolve. */
export type ObjectiveFamily = NonNullable<WorkoutTemplate['goal']>;
export const FAMILY_LABEL: Record<ObjectiveFamily, string> = {
  GAIN_STRENGTH: 'Ganhar força',
  LOSE_WEIGHT: 'Emagrecer',
  CONDITIONING: 'Condicionamento',
};

/** Realidade do treino pronto sugerido (OB-05), como a API devolve. */
export type Reality = NonNullable<WorkoutTemplate['reality']>;
export const REALITY_LABEL: Record<Reality, string> = {
  SHORT_TIME: 'Pouco tempo',
  GYM: 'Academia',
  HOME_NO_EQUIPMENT: 'Casa, sem equipamento',
};
