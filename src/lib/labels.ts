/** Rótulos em português para os valores enumerados da API (os códigos ficam em inglês — DOMAIN §9). */

export const MODALITY = {
  STRENGTH_TRAINING: 'Musculação',
  FUNCTIONAL_TRAINING: 'Funcional',
  RUNNING: 'Corrida',
  CYCLING: 'Ciclismo',
  CROSS_TRAINING: 'Cross training',
} as const;

export const EXPERIENCE_LEVEL = { BEGINNER: 'Iniciante', INTERMEDIATE: 'Intermediário', ADVANCED: 'Avançado' } as const;

export const SEX = { FEMALE: 'Feminino', MALE: 'Masculino' } as const;

export const GOAL_TYPE = {
  HYPERTROPHY: 'Hipertrofia',
  WEIGHT_LOSS: 'Emagrecimento',
  CONDITIONING: 'Condicionamento',
  PERFORMANCE: 'Desempenho',
  HEALTH_AND_WELLBEING: 'Saúde e bem-estar',
} as const;

export const GOAL_STATUS = { ACTIVE: 'Ativo', COMPLETED: 'Concluído', ABANDONED: 'Abandonado' } as const;

export const RECORDING_TYPE = {
  STRENGTH: 'Força (repetições e carga)',
  REPETITIONS: 'Repetições',
  DURATION: 'Duração',
  DISTANCE_DURATION: 'Distância e duração',
} as const;

export const MUSCLE_GROUP = {
  CHEST: 'Peito',
  BACK: 'Costas',
  LOWER_BACK: 'Lombar',
  SHOULDERS: 'Ombros',
  BICEPS: 'Bíceps',
  TRICEPS: 'Tríceps',
  FOREARMS: 'Antebraços',
  ABDOMINALS: 'Abdômen',
  QUADRICEPS: 'Quadríceps',
  HAMSTRINGS: 'Posteriores da coxa',
  GLUTES: 'Glúteos',
  CALVES: 'Panturrilhas',
  FULL_BODY: 'Corpo inteiro',
} as const;

export const MEAL_TYPE = {
  BREAKFAST: 'Café da manhã',
  MORNING_SNACK: 'Lanche da manhã',
  LUNCH: 'Almoço',
  AFTERNOON_SNACK: 'Lanche da tarde',
  DINNER: 'Jantar',
  SUPPER: 'Ceia',
  OTHER: 'Outra',
} as const;

/** Escala própria 1–5 do Recovery (PD-53): rótulos descritivos, sem interpretação clínica. */
export const SCALE = [
  { value: 1, label: '1 · Muito ruim' },
  { value: 2, label: '2 · Ruim' },
  { value: 3, label: '3 · Regular' },
  { value: 4, label: '4 · Boa' },
  { value: 5, label: '5 · Muito boa' },
] as const;

export function options<T extends Record<string, string>>(labels: T) {
  return (Object.keys(labels) as (keyof T & string)[]).map((value) => ({ value, label: labels[value] }));
}

export function label<T extends Record<string, string>>(labels: T, value: string | undefined): string {
  return value && value in labels ? labels[value as keyof T] : (value ?? '');
}
