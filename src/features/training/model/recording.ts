import type { PlannedParameters, RecordingType, SetInput } from '@/api/types';
import { formatNumber } from '@/lib/format';

/**
 * Campos de cada tipo de registro (ADR 0013, T-06 do backend): o que se planeja no plano e o que se registra por
 * série na sessão. Durações são digitadas em minutos e enviadas em segundos.
 */
export type FieldKey = 'sets' | 'reps' | 'loadKg' | 'restSeconds' | 'durationSeconds' | 'distanceKm';

export type FieldSpec = { key: FieldKey; label: string; integer: boolean; minutes?: boolean };

const FIELD: Record<FieldKey, FieldSpec> = {
  sets: { key: 'sets', label: 'Séries', integer: true },
  reps: { key: 'reps', label: 'Reps', integer: true },
  loadKg: { key: 'loadKg', label: 'Carga (kg)', integer: false },
  restSeconds: { key: 'restSeconds', label: 'Descanso (s)', integer: true },
  durationSeconds: { key: 'durationSeconds', label: 'Duração (min)', integer: false, minutes: true },
  distanceKm: { key: 'distanceKm', label: 'Distância (km)', integer: false },
};

/** Rótulos dos tipos, como no design. */
export const RECORDING_TYPE: Record<RecordingType, string> = {
  STRENGTH: 'Repetições e carga',
  REPETITIONS: 'Repetições',
  DURATION: 'Duração',
  DISTANCE_DURATION: 'Distância e tempo',
};

/** Igual ao backend (`RecordingType`): o servidor recusa campos que não se aplicam ao tipo. */
const PLANNED: Record<RecordingType, FieldKey[]> = {
  STRENGTH: ['sets', 'reps', 'loadKg', 'restSeconds'],
  REPETITIONS: ['sets', 'reps'],
  DURATION: ['durationSeconds'],
  DISTANCE_DURATION: ['distanceKm', 'durationSeconds'],
};

/** Colunas da grade de séries: até dois valores por série. */
const PERFORMED: Record<RecordingType, { key: FieldKey; label: string }[]> = {
  STRENGTH: [
    { key: 'reps', label: 'Reps' },
    { key: 'loadKg', label: 'Carga (kg)' },
  ],
  REPETITIONS: [{ key: 'reps', label: 'Reps' }],
  DURATION: [{ key: 'durationSeconds', label: 'Duração (min)' }],
  DISTANCE_DURATION: [
    { key: 'distanceKm', label: 'Distância (km)' },
    { key: 'durationSeconds', label: 'Tempo (min)' },
  ],
};

export function plannedFields(type: RecordingType | undefined): FieldSpec[] {
  return type ? PLANNED[type].map((key) => FIELD[key]) : [];
}

export function performedFields(type: RecordingType | undefined): (FieldSpec & { column: string })[] {
  return type ? PERFORMED[type].map(({ key, label }) => ({ ...FIELD[key], column: label })) : [];
}

/** Valores exigidos para uma série valer (T-06): força exige os dois; distância/tempo, ao menos um. */
export function isSetComplete(type: RecordingType, values: Partial<Record<FieldKey, number>>): boolean {
  switch (type) {
    case 'STRENGTH':
      return values.reps !== undefined && values.loadKg !== undefined;
    case 'REPETITIONS':
      return values.reps !== undefined;
    case 'DURATION':
      return values.durationSeconds !== undefined;
    case 'DISTANCE_DURATION':
      return values.distanceKm !== undefined || values.durationSeconds !== undefined;
  }
}

/** Converte o valor digitado para o valor da API (minutos → segundos inteiros). */
export function toApiValue(spec: FieldSpec, value: number | undefined | null): number | undefined {
  if (value == null) return undefined;
  return spec.minutes ? Math.round(value * 60) : value;
}

/** Converte o valor da API para exibição no campo (segundos → minutos). */
export function fromApiValue(spec: FieldSpec, value: number | undefined | null): number | undefined {
  if (value == null) return undefined;
  return spec.minutes ? Math.round((value / 60) * 100) / 100 : value;
}

const minutes = (seconds: number) => `${formatNumber(Math.round((seconds / 60) * 10) / 10)} min`;

/** Resumo do planejado, como no design: "4 × 10 · 60 kg", "1 min", "5 km · 30 min". */
export function describePlanned(p: PlannedParameters | undefined): string {
  if (!p) return '';
  const parts: string[] = [];
  if (p.sets && p.reps) parts.push(`${p.sets} × ${p.reps}`);
  else if (p.sets) parts.push(`${p.sets} séries`);
  else if (p.reps) parts.push(`${p.reps} repetições`);
  if (p.loadKg != null) parts.push(`${formatNumber(p.loadKg)} kg`);
  if (p.distanceKm != null) parts.push(`${formatNumber(p.distanceKm)} km`);
  if (p.durationSeconds != null) parts.push(minutes(p.durationSeconds));
  return parts.join(' · ');
}

/** Resumo de uma série registrada. */
export function describeSet(set: SetInput): string {
  const parts: string[] = [];
  if (set.reps != null) parts.push(`${set.reps} rep.`);
  if (set.loadKg != null) parts.push(`${formatNumber(set.loadKg)} kg`);
  if (set.distanceKm != null) parts.push(`${formatNumber(set.distanceKm)} km`);
  if (set.durationSeconds != null) parts.push(minutes(set.durationSeconds));
  return parts.join(' · ');
}

/** Série em forma curta, para a coluna "Última vez" (protótipo: "60 × 10"). */
export function describeSetShort(set: SetInput | undefined): string {
  if (!set) return '—';
  if (set.loadKg != null && set.reps != null) return `${formatNumber(set.loadKg)} × ${set.reps}`;
  const parts: string[] = [];
  if (set.reps != null) parts.push(`${set.reps}`);
  if (set.distanceKm != null) parts.push(`${formatNumber(set.distanceKm)} km`);
  if (set.durationSeconds != null) parts.push(minutes(set.durationSeconds));
  return parts.join(' · ') || '—';
}

/** Volume das séries: soma de carga × repetições das que têm os dois (como no backend, UC-TR-24). */
export function volumeOf(sets: SetInput[]): number {
  return sets.reduce((sum, s) => sum + (s.loadKg != null && s.reps != null ? s.loadKg * s.reps : 0), 0);
}

/** Cabeçalho curto da coluna de cada campo da série, em frase (ADR 0005 do app: sem caixa alta). */
export const SHORT_COLUMN: Record<FieldKey, string> = {
  sets: 'Séries',
  reps: 'Reps',
  loadKg: 'kg',
  restSeconds: 'Desc.',
  durationSeconds: 'min',
  distanceKm: 'km',
};
