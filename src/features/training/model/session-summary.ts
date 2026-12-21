import type { EvolutionPoint, Session } from '@/api/types';
import { formatDuration, formatNumber } from '@/lib/format';

import { epley } from './evolution';
import { volumeOf } from './recording';

type SetLike = { reps?: number; loadKg?: number; durationSeconds?: number; distanceKm?: number };

/** Totais de uma sessão concluída: exercícios, séries e volume (carga × repetições, como no backend). */
export function sessionTotals(session: Pick<Session, 'exercises'> | undefined) {
  const exercises = session?.exercises ?? [];
  const sets = exercises.flatMap((e) => e.sets ?? []);
  return { exercises: exercises.length, sets: sets.length, volumeKg: volumeOf(sets) };
}

/** Série como etiqueta curta: "60 kg × 10", "12 repetições", "5 km · 25 min", "1 min 30 s". */
export function setLabel(set: SetLike): string {
  if (set.loadKg != null && set.reps != null) return `${formatNumber(set.loadKg)} kg × ${set.reps}`;
  if (set.distanceKm != null) {
    return [`${formatNumber(set.distanceKm)} km`, set.durationSeconds != null ? formatDuration(set.durationSeconds) : ''].filter(Boolean).join(' · ');
  }
  if (set.reps != null) return `${set.reps} ${set.reps === 1 ? 'repetição' : 'repetições'}`;
  if (set.durationSeconds != null) return formatDuration(set.durationSeconds);
  return '—';
}

/**
 * A melhor série do exercício, para destacar o recorde: maior carga (empate: mais repetições), senão maior distância,
 * mais repetições ou maior duração. Sem séries: −1.
 */
export function bestSetIndex(sets: readonly SetLike[]): number {
  if (!sets.length) return -1;
  const score = (s: SetLike): [number, number] => {
    if (s.loadKg != null) return [s.loadKg, s.reps ?? 0];
    if (s.distanceKm != null) return [s.distanceKm, -(s.durationSeconds ?? 0)];
    if (s.reps != null) return [s.reps, 0];
    return [s.durationSeconds ?? 0, 0];
  };
  let best = 0;
  sets.forEach((s, i) => {
    const [a, b] = score(s);
    const [ba, bb] = score(sets[best]);
    if (a > ba || (a === ba && b > bb)) best = i;
  });
  return best;
}

/** 1RM estimado (Epley) de cada sessão, na ordem dos pontos. Só força (kg); pontos sem repetições ficam de fora. */
export function oneRmSeries(points: readonly EvolutionPoint[]): { startedAt?: string; value: number }[] {
  return points.flatMap((p) => {
    const value = epley(p.loadKg ?? p.value, p.reps);
    return value == null ? [] : [{ startedAt: p.startedAt, value }];
  });
}

const oneDecimal = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });
const whole = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });

/**
 * Os três números do topo da sessão concluída, em valor e unidade: duração ("52" min, "1h12"), volume ("950" kg,
 * "7,9" t) e séries.
 */
export function summaryCells(durationSeconds: number | undefined, totals: { sets: number; volumeKg: number }) {
  const minutes = Math.round((durationSeconds ?? 0) / 60);
  const duration = minutes >= 60 ? { value: `${Math.floor(minutes / 60)}h${String(minutes % 60).padStart(2, '0')}`, unit: '' } : { value: String(minutes), unit: 'min' };
  const kg = totals.volumeKg;
  const volume = kg >= 1000 ? { value: oneDecimal.format(kg / 1000), unit: 't' } : { value: whole.format(kg), unit: 'kg' };
  return [
    { ...duration, label: 'Duração' },
    { ...volume, label: 'Volume' },
    { value: String(totals.sets), unit: '', label: totals.sets === 1 ? 'Série' : 'Séries' },
  ];
}
