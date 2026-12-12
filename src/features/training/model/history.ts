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
