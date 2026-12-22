export type Night = { date: string; label: string; hours?: number };

const WEEKDAY = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

/** Uma entrada por dia, na ordem de `dates` (AAAA-MM-DD); a última é hoje. Dia sem sono registrado fica sem horas. */
export function lastNights(records: { date?: string; sleepHours?: number | null }[], dates: string[]): Night[] {
  return dates.map((date, i) => ({
    date,
    label: i === dates.length - 1 ? 'Hoje' : WEEKDAY[new Date(`${date}T12:00:00`).getDay()],
    hours: records.find((r) => r.date === date)?.sleepHours ?? undefined,
  }));
}

/** Média dos dias com registro; sem nenhum, `undefined`. */
export function averageHours(nights: Night[]): number | undefined {
  const known = nights.flatMap((n) => (n.hours === undefined ? [] : [n.hours]));
  return known.length ? known.reduce((sum, h) => sum + h, 0) / known.length : undefined;
}

/** 7,5 → "7h30". */
export function shortSleep(hours: number): string {
  const minutes = Math.round(hours * 60);
  return `${Math.floor(minutes / 60)}h${String(minutes % 60).padStart(2, '0')}`;
}
