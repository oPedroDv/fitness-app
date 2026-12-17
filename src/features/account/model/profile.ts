import type { ProfileInput, ProfileModality } from '@/api/types';
import { parseDecimal } from '@/lib/format';

export const MODALITY: Record<ProfileModality, string> = {
  STRENGTH_TRAINING: 'Musculação',
  FUNCTIONAL_TRAINING: 'Funcional',
  RUNNING: 'Corrida',
  CYCLING: 'Ciclismo',
  CROSS_TRAINING: 'Cross training',
  CALISTHENICS: 'Calistenia',
  SWIMMING: 'Natação',
  OTHER: 'Outras',
};

export type Level = NonNullable<ProfileInput['experienceLevel']>;
export const EXPERIENCE_LEVEL: Record<Level, string> = { BEGINNER: 'Iniciante', INTERMEDIATE: 'Intermediário', ADVANCED: 'Avançado' };

export type Sex = NonNullable<ProfileInput['sex']>;
export const SEX: Record<Sex, string> = { FEMALE: 'Feminino', MALE: 'Masculino' };

/** Altura digitada em metros ("1,75") → centímetros, como a API guarda (PD-21). */
export function metersToCm(text: string): { value?: number; invalid: boolean } {
  const parsed = parseDecimal(text);
  if (parsed.invalid) return parsed;
  if (parsed.value === undefined) return { invalid: false };
  return { value: Math.round(parsed.value * 1000) / 10, invalid: false };
}

/** Centímetros → texto em metros ("1,75"). */
export function cmToMeters(cm: number | undefined | null): string {
  if (cm === undefined || cm === null) return '';
  return (cm / 100).toFixed(2).replace('.', ',');
}
