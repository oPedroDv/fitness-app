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
