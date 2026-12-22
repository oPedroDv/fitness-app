const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const WEEKDAYS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];

/** Dia da sessão no histórico, como no protótipo: "Hoje · qua, 09 dez", "Ontem · ter, 08 dez" ou "seg, 07 dez". */
export function sessionDay(iso: string | undefined, now = new Date()): string {
  if (!iso) return '';
  const d = new Date(iso);
  const day = `${WEEKDAYS[d.getDay()]}, ${String(d.getDate()).padStart(2, '0')} ${MONTHS[d.getMonth()]}`;
  const start = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((start(now) - start(d)) / 86_400_000);
  if (diff === 0) return `Hoje · ${day}`;
  if (diff === 1) return `Ontem · ${day}`;
  return day;
}

const DAY = 86_400_000;
const startOfDay = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate());
/** Dias de calendário entre duas datas (o arredondamento absorve o horário de verão). */
const daysBetween = (from: Date, to: Date) => Math.round((startOfDay(to).getTime() - startOfDay(from).getTime()) / DAY);

/** Segunda-feira 00:00 (hora local) de `weeksAgo` semanas atrás. */
export function mondayOf(now: Date, weeksAgo = 0): Date {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7) - weeksAgo * 7);
}

export type WeekRow = { label: string; days: ('done' | 'today' | 'empty')[]; count: number };

/** Dias com treino nas últimas semanas (segunda a domingo), da mais antiga à atual; hoje sem treino fica `today`. */
export function recentWeeks(sessions: { startedAt?: string }[], now: Date, weeks = 4): WeekRow[] {
  return Array.from({ length: weeks }, (_, w) => {
    const ago = weeks - 1 - w;
    const monday = mondayOf(now, ago);
    const sunday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 6);
    const days = Array.from({ length: 7 }, (_, d): WeekRow['days'][number] => {
      const day = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + d);
      if (sessions.some((s) => s.startedAt && daysBetween(day, new Date(s.startedAt)) === 0)) return 'done';
      return daysBetween(day, now) === 0 ? 'today' : 'empty';
    });
    const month = (x: Date) => MONTHS[x.getMonth()];
    const from = monday.getMonth() === sunday.getMonth() ? String(monday.getDate()) : `${monday.getDate()} ${month(monday)}`;
    const label = ago === 0 ? 'Esta semana' : `${from} a ${sunday.getDate()} ${month(sunday)}`;
    return { label, days, count: days.filter((x) => x === 'done').length };
  });
}

const WEEKDAY_LONG = ['no domingo', 'na segunda', 'na terça', 'na quarta', 'na quinta', 'na sexta', 'no sábado'];

/** Última vez de um treino do plano, pelo nome do treino e do plano: "Feito hoje", "Feito na terça", "Feito em 3 dez". */
export function lastDone(
  sessions: { startedAt?: string; workoutName?: string; planName?: string }[],
  workout: { name?: string; planName?: string },
  now = new Date(),
): string | null {
  const times = sessions
    .filter((s) => s.startedAt && s.workoutName === workout.name && s.planName === workout.planName)
    .map((s) => new Date(s.startedAt!).getTime());
  if (!times.length) return null;
  const d = new Date(Math.max(...times));
  const diff = daysBetween(d, now);
  if (diff <= 0) return 'Feito hoje';
  if (diff === 1) return 'Feito ontem';
  if (diff < 7) return `Feito ${WEEKDAY_LONG[d.getDay()]}`;
  return `Feito em ${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

/** Duração redonda do histórico, como no protótipo: "48 min"; a partir de 1 hora, "1 h 05 min". */
export function sessionLength(seconds: number | undefined | null): string {
  if (seconds === undefined || seconds === null) return '—';
  const minutes = Math.max(1, Math.round(seconds / 60));
  if (minutes < 60) return `${minutes} min`;
  return `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, '0')} min`;
}
