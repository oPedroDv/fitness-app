import type { EvolutionPoint } from '@/api/types';
import { formatDuration, formatNumber, formatPace } from '@/lib/format';

/** Valor principal de uma sessão na unidade do tipo de registro: kg, repetições, duração ou km. */
export function formatEvolutionValue(value: number | undefined, unit: string | undefined): string {
  if (value === undefined) return '—';
  switch (unit) {
    case 'kg':
      return `${formatNumber(value)} kg`;
    case 'reps':
      return `${formatNumber(value)} ${value === 1 ? 'repetição' : 'repetições'}`;
    case 's':
      return formatDuration(value);
    case 'km':
      return `${formatNumber(value)} km`;
    default:
      return formatNumber(value);
  }
}

/** Detalhe da série escolhida: repetições na carga máxima, ou duração e ritmo na maior distância. */
export function pointDetail(point: EvolutionPoint, unit: string | undefined): string {
  if (unit === 'kg' && point.reps != null) return `${point.reps} ${point.reps === 1 ? 'repetição' : 'repetições'}`;
  if (unit === 'km') {
    return [point.durationSeconds != null ? formatDuration(point.durationSeconds) : '', point.paceSecondsPerKm ? formatPace(point.paceSecondsPerKm) : '']
      .filter(Boolean)
      .join(' · ');
  }
  return '';
}

/** O que o valor de cada ponto significa, por unidade. */
export const EVOLUTION_MEANING: Record<string, string> = {
  kg: 'Maior carga de cada treino',
  reps: 'Mais repetições numa série, por treino',
  s: 'Maior duração de cada treino',
  km: 'Maior distância de cada treino',
};

/** Variação entre o primeiro e o último treino, com sinal explícito: "+5 kg", "−2 repetições", "+1 min 30 s". */
export function formatEvolutionChange(change: number | undefined, unit: string | undefined): string {
  if (change === undefined) return '—';
  if (change === 0) return 'Sem variação';
  const sign = change > 0 ? '+' : '−';
  return `${sign}${formatEvolutionValue(Math.abs(change), unit)}`;
}

/** 1RM estimado pela fórmula de Epley: carga × (1 + repetições ÷ 30). Só para força. */
export function epley(loadKg: number | undefined, reps: number | undefined): number | null {
  if (loadKg == null || reps == null || reps < 1) return null;
  return reps === 1 ? loadKg : Math.round(loadKg * (1 + reps / 30) * 10) / 10;
}
