import type { PlannedParameters, RecordingType, SetInput } from '@/api/types';

/**
 * Campos de cada tipo de registro (ADR 0013, T-06), espelhando o backend: o que se planeja no plano e o que se
 * registra por série na sessão. Durações são digitadas em minutos e enviadas em segundos.
 */
export type FieldKey = 'sets' | 'reps' | 'loadKg' | 'restSeconds' | 'durationSeconds' | 'distanceKm';

export type FieldSpec = { key: FieldKey; label: string; integer: boolean; minutes?: boolean };

const FIELD: Record<FieldKey, FieldSpec> = {
  sets: { key: 'sets', label: 'Séries', integer: true },
  reps: { key: 'reps', label: 'Repetições', integer: true },
  loadKg: { key: 'loadKg', label: 'Carga (kg)', integer: false },
  restSeconds: { key: 'restSeconds', label: 'Descanso (s)', integer: true },
  durationSeconds: { key: 'durationSeconds', label: 'Duração (min)', integer: false, minutes: true },
  distanceKm: { key: 'distanceKm', label: 'Distância (km)', integer: false },
};

const PLANNED: Record<RecordingType, FieldKey[]> = {
  STRENGTH: ['sets', 'reps', 'loadKg', 'restSeconds'],
  REPETITIONS: ['sets', 'reps'],
  DURATION: ['durationSeconds'],
  DISTANCE_DURATION: ['distanceKm', 'durationSeconds'],
};

const PERFORMED: Record<RecordingType, FieldKey[]> = {
  STRENGTH: ['reps', 'loadKg'],
  REPETITIONS: ['reps'],
  DURATION: ['durationSeconds'],
  DISTANCE_DURATION: ['distanceKm', 'durationSeconds'],
};

export function plannedFields(type: RecordingType | undefined): FieldSpec[] {
  return type ? PLANNED[type].map((key) => FIELD[key]) : [];
}

export function performedFields(type: RecordingType | undefined): FieldSpec[] {
  return type ? PERFORMED[type].map((key) => FIELD[key]) : [];
}

/** Converte o valor digitado para o valor da API (minutos → segundos inteiros). */
export function toApiValue(spec: FieldSpec, value: number | undefined): number | undefined {
  if (value === undefined) return undefined;
  return spec.minutes ? Math.round(value * 60) : value;
}

/** Converte o valor da API para exibição no campo (segundos → minutos). */
export function fromApiValue(spec: FieldSpec, value: number | undefined): number | undefined {
  if (value === undefined) return undefined;
  return spec.minutes ? Math.round((value / 60) * 100) / 100 : value;
}

/** Resumo legível dos parâmetros planejados ("4 × 10 · 60 kg · 90 s"). */
export function describePlanned(p: PlannedParameters | undefined): string {
  if (!p) return '';
  const parts: string[] = [];
  if (p.sets && p.reps) parts.push(`${p.sets} × ${p.reps}`);
  else if (p.sets) parts.push(`${p.sets} séries`);
  else if (p.reps) parts.push(`${p.reps} repetições`);
  if (p.loadKg !== undefined) parts.push(`${String(p.loadKg).replace('.', ',')} kg`);
  if (p.distanceKm !== undefined) parts.push(`${String(p.distanceKm).replace('.', ',')} km`);
  if (p.durationSeconds !== undefined) parts.push(`${Math.round((p.durationSeconds / 60) * 10) / 10} min`.replace('.', ','));
  if (p.restSeconds !== undefined) parts.push(`descanso ${p.restSeconds} s`);
  return parts.join(' · ');
}

/** Resumo de uma série registrada. */
export function describeSet(set: SetInput & { paceSecondsPerKm?: number }): string {
  const parts: string[] = [];
  if (set.reps !== undefined) parts.push(`${set.reps} rep.`);
  if (set.loadKg !== undefined) parts.push(`${String(set.loadKg).replace('.', ',')} kg`);
  if (set.distanceKm !== undefined) parts.push(`${String(set.distanceKm).replace('.', ',')} km`);
  if (set.durationSeconds !== undefined) {
    const m = Math.floor(set.durationSeconds / 60);
    const s = set.durationSeconds % 60;
    parts.push(m > 0 ? `${m} min${s ? ` ${s} s` : ''}` : `${s} s`);
  }
  return parts.join(' · ');
}
