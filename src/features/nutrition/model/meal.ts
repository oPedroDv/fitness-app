import type { MealType } from '@/api/types';

/** Os 7 tipos do backend, na ordem do dia (decisão do responsável, ADR 0002 do app). */
export const MEAL_TYPE: Record<MealType, string> = {
  BREAKFAST: 'Café da manhã',
  MORNING_SNACK: 'Lanche da manhã',
  LUNCH: 'Almoço',
  AFTERNOON_SNACK: 'Lanche da tarde',
  DINNER: 'Jantar',
  SUPPER: 'Ceia',
  OTHER: 'Outra',
};

export const NUTRIENTS = [
  { key: 'proteinGrams', label: 'Proteínas' },
  { key: 'carbohydrateGrams', label: 'Carboidratos' },
  { key: 'fatGrams', label: 'Gorduras' },
] as const;

/** Tipo sugerido pelo horário, para poupar um toque (o usuário pode trocar). */
export function suggestedType(hour: number): MealType {
  if (hour < 10) return 'BREAKFAST';
  if (hour < 12) return 'MORNING_SNACK';
  if (hour < 15) return 'LUNCH';
  if (hour < 18) return 'AFTERNOON_SNACK';
  if (hour < 21) return 'DINNER';
  return 'SUPPER';
}
