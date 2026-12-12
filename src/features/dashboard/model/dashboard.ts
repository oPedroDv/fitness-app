type Nutrient = { total?: number | null; days?: number } | undefined;

/** Média diária de um valor nas semanas: soma informada ÷ dias em que foi informado (UC-NU-05). Sem dados → nulo. */
export function dailyAverage(values: Nutrient[]): number | null {
  const total = values.reduce((sum, v) => sum + (v?.total ?? 0), 0);
  const days = values.reduce((sum, v) => sum + (v?.days ?? 0), 0);
  return days ? total / days : null;
}

/** Média das horas de sono registradas (só os dias com o valor). Sem registros → nulo. */
export function sleepAverage(records: { sleepHours?: number | null }[]): number | null {
  const hours = records.map((r) => r.sleepHours).filter((h): h is number => h != null);
  return hours.length ? hours.reduce((a, b) => a + b, 0) / hours.length : null;
}

/** 7,08 h → "7h 05" (protótipo do Painel). */
export function hoursLabel(hours: number | null): string {
  if (hours == null) return '—';
  const minutes = Math.round(hours * 60);
  return `${Math.floor(minutes / 60)}h ${String(minutes % 60).padStart(2, '0')}`;
}

/** Rótulos das barras semanais: S1, S2… e "atual" na última (protótipo). */
export function weekLabels(count: number): string[] {
  return Array.from({ length: count }, (_, i) => (i === count - 1 ? 'atual' : `S${i + 1}`));
}

/** Primeiro e último dia do mês corrente, em AAAA-MM-DD (datas locais). */
export function currentMonth(now = new Date()): { from: string; to: string; name: string } {
  const pad = (n: number) => String(n).padStart(2, '0');
  const y = now.getFullYear();
  const m = now.getMonth();
  const last = new Date(y, m + 1, 0).getDate();
  return {
    from: `${y}-${pad(m + 1)}-01`,
    to: `${y}-${pad(m + 1)}-${pad(last)}`,
    name: now.toLocaleDateString('pt-BR', { month: 'long' }),
  };
}
