/** Resumos da subseção Corpo (ADR 0024 do backend, OB-10): só médias e contagens, sem interpretação (RN-X7). */
import type { RecoveryRecord } from '@/api/types';

export type SleepSummary = { nights: number; averageHours?: number; averageQuality?: number };

const mean = (values: number[]) => (values.length ? values.reduce((a, b) => a + b, 0) / values.length : undefined);

/** Noites com algum dado de sono no período e as médias de horas e de qualidade (1–5) das que têm o dado. */
export function sleepSummary(records: readonly RecoveryRecord[]): SleepSummary {
  const hours = records.map((r) => r.sleepHours).filter((h): h is number => h != null);
  const quality = records.map((r) => r.sleepQuality).filter((q): q is number => q != null);
  const nights = records.filter((r) => r.sleepHours != null || r.sleepQuality != null).length;
  return { nights, averageHours: mean(hours), averageQuality: mean(quality) };
}

/** Rótulo da qualidade média na escala própria 1–5 (RN-RC-03). */
export function qualityLabel(average: number | undefined, labels: readonly string[]): string | undefined {
  if (average === undefined) return undefined;
  return labels[Math.min(labels.length, Math.max(1, Math.round(average))) - 1];
}

/** Sessões concluídas nas semanas do resumo semanal. */
export function sessionsIn(weeks: readonly { sessions?: number }[] | undefined): number {
  return (weeks ?? []).reduce((total, week) => total + (week.sessions ?? 0), 0);
}
