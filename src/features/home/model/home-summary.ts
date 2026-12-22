import type { PlannedParameters } from '@/api/types';
import { describePlanned } from '@/features/training';
import { formatNumber, splitWorkoutName } from '@/lib/format';

/** Cálculos do Início a partir do resumo semanal (UC-TR-24) e das medições. Funções puras, testadas. */

export type WeekTotals = { weekStart?: string; sessions?: number; setsDone?: number; volumeKg?: number; durationSeconds?: number };

/** % do plano na semana: séries feitas ÷ séries planejadas, até 100. Sem plano: nulo. */
export function weekPercent(week: WeekTotals | undefined, plannedSets: number | undefined): number | null {
  if (!plannedSets) return null;
  return Math.min(100, Math.round(((week?.setsDone ?? 0) / plannedSets) * 100));
}

/** Semana atual (a última) e a anterior, em %, e a diferença em pontos. */
export function weekProgress(weeks: WeekTotals[], plannedSets: number | undefined) {
  const series = weeks.map((w) => weekPercent(w, plannedSets));
  const current = series[series.length - 1] ?? null;
  const previous = series[series.length - 2] ?? null;
  const delta = current != null && previous != null ? current - previous : null;
  return { series, current, previous, delta };
}

const one = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });
const whole = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });

/** Volume como no protótipo: 4.800 → "4,8k"; 950 → "950". */
export function formatVolume(kg: number): string {
  return kg >= 1000 ? `${one.format(kg / 1000)}k` : whole.format(kg);
}

/**
 * Tempo do indicador em valor e unidade, para caber no número de card (22, ADR 0004 do app): 45 min → "45" + "min";
 * 72 min → "1h12" (sem unidade).
 */
export function durationParts(totalSeconds: number): { value: string; unit?: string } {
  const m = Math.floor(totalSeconds / 60);
  return m >= 60 ? { value: `${Math.floor(m / 60)}h${String(m % 60).padStart(2, '0')}` } : { value: String(m), unit: 'min' };
}

/**
 * Linha sob a saudação (ADR 0004 do app, texto concreto em vez de emoji): o que a pessoa fez na semana. Sem treino:
 * "Nenhum treino nesta semana ainda."; com treinos: "2 treinos nesta semana, 1h12 no total."
 */
export function weekLine(week: WeekTotals | undefined): string {
  const sessions = week?.sessions ?? 0;
  if (!sessions) return 'Nenhum treino nesta semana ainda.';
  const time = durationParts(week?.durationSeconds ?? 0);
  const total = week?.durationSeconds ? `, ${time.value}${time.unit ? ` ${time.unit}` : ''} no total` : '';
  return `${sessions} ${sessions === 1 ? 'treino' : 'treinos'} nesta semana${total}.`;
}

/** Duração estimada do treino: média das vezes anteriores, arredondada para 5 min ("~ 45 min"). */
export function estimatedDuration(averageSeconds: number | undefined): string | null {
  if (!averageSeconds) return null;
  return `~ ${Math.max(5, Math.round(averageSeconds / 300) * 5)} min`;
}

/* ---------- Instrumento (ADR 0005 do app) ---------- */

const DAY = 86_400_000;

/** Segunda-feira 00:00 (hora local) da semana de `now`, como o resumo semanal do backend. */
export function weekStartOf(now: Date): Date {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const offset = (d.getDay() + 6) % 7;
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() - offset);
}

/**
 * Minutos treinados em cada dia da semana atual (segunda a domingo), a partir das sessões do histórico, e o índice de
 * hoje. Sessão sem duração conta 1 minuto, para o dia aparecer como feito.
 */
export function weekDays(sessions: { startedAt?: string; durationSeconds?: number }[], now: Date) {
  const start = weekStartOf(now).getTime();
  const minutes = [0, 0, 0, 0, 0, 0, 0];
  for (const s of sessions) {
    if (!s.startedAt) continue;
    const t = new Date(s.startedAt);
    const day = new Date(t.getFullYear(), t.getMonth(), t.getDate()).getTime();
    const i = Math.round((day - start) / DAY);
    if (i >= 0 && i < 7) minutes[i] += Math.max(1, Math.round((s.durationSeconds ?? 0) / 60));
  }
  return { minutes, today: (now.getDay() + 6) % 7 };
}

export const WEEK_LABELS = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'] as const;

/** Variação entre a semana atual e a anterior, em %: "+18%" / "−7%". Sem base de comparação: nulo. */
export function percentDelta(current: number | undefined, previous: number | undefined): string | null {
  if (!previous || current === undefined) return null;
  const pct = Math.round(((current - previous) / previous) * 100);
  if (pct === 0) return 'igual à semana passada';
  return `${pct > 0 ? '+' : '−'}${Math.abs(pct)}% na semana`;
}

const longDate = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });

/** Linha acima da saudação: "Segunda-feira, 21 de dezembro". */
export function dateLine(now: Date): string {
  const text = longDate.format(now);
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export { splitWorkoutName };

/** Diferença de peso entre a primeira e a última medição: "−1,6 kg". */
export function weightChange(first: number | undefined, last: number | undefined, unit = 'kg'): string | null {
  if (first === undefined || last === undefined) return null;
  const diff = Math.round((last - first) * 10) / 10;
  if (diff === 0) return `0 ${unit}`;
  return `${diff > 0 ? '+' : '−'}${one.format(Math.abs(diff))} ${unit}`;
}

/** Posição (0 a 1) de um horário no dia de refeições, que vai das 6h às 24h. Fora dessa faixa, preso às pontas. */
export function dayPosition(date: Date): number {
  const hours = date.getHours() + date.getMinutes() / 60;
  return Math.min(1, Math.max(0, (hours - 6) / 18));
}

/** Volume do indicador em valor e unidade: 950 → "950" kg; 12.400 → "12,4" t. */
export function volumeParts(kg: number): { value: string; unit: string } {
  return kg >= 1000 ? { value: one.format(kg / 1000), unit: 't' } : { value: whole.format(kg), unit: 'kg' };
}

/* ---------- Tela larga (web, design "Versão web") ---------- */

export const WEEK_DAYS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'] as const;

/** Treino feito em cada dia da semana atual (o mais recente do dia, só a primeira parte do nome); nulo sem treino. */
export function weekWorkouts(sessions: { startedAt?: string; workoutName?: string }[], now: Date): (string | null)[] {
  const start = weekStartOf(now).getTime();
  const names: (string | null)[] = [null, null, null, null, null, null, null];
  const latest = [...sessions].sort((a, b) => (b.startedAt ?? '').localeCompare(a.startedAt ?? ''));
  for (const s of latest) {
    if (!s.startedAt) continue;
    const t = new Date(s.startedAt);
    const i = Math.round((new Date(t.getFullYear(), t.getMonth(), t.getDate()).getTime() - start) / DAY);
    if (i >= 0 && i < 7) names[i] ??= splitWorkoutName(s.workoutName ?? 'Treino livre')[0];
  }
  return names;
}

/** Tempo médio por treino na semana, em segundos; nulo sem treino. */
export function averageSeconds(week: WeekTotals | undefined): number | null {
  return week?.sessions ? (week.durationSeconds ?? 0) / week.sessions : null;
}

type PlannedWorkouts = {
  workouts?: { id?: string; exercises?: { exerciseName?: string; planned?: PlannedParameters }[] }[];
};

/**
 * Exercícios do próximo treino para a lista ao lado do nome e a posição dele no plano (1 = primeiro). `load` só para
 * quem tem carga; o resto do planejado vai em `effort`. Nulo se o treino não está no plano.
 */
export function upcomingWorkout(plan: PlannedWorkouts | undefined, workoutId: string | undefined) {
  const index = plan?.workouts?.findIndex((w) => w.id === workoutId) ?? -1;
  if (!workoutId || index < 0) return null;
  const exercises = (plan!.workouts![index].exercises ?? []).map((e) => ({
    name: e.exerciseName ?? 'Exercício',
    effort: describePlanned({ ...e.planned, loadKg: undefined }),
    load: e.planned?.loadKg != null ? `${formatNumber(e.planned.loadKg)} kg` : null,
  }));
  return { position: index + 1, exercises };
}
