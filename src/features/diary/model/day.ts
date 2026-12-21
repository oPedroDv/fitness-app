import { formatLongDay, formatNumber } from '@/lib/format';

const dayMonth = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long' });
const weekday = new Intl.DateTimeFormat('pt-BR', { weekday: 'long' });
const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/**
 * Título e linha de data do dia no Diário, como no protótipo: hoje → "Hoje" e "Segunda-feira, 21 de dezembro"; ontem →
 * "Ontem" e o dia por extenso; antes disso → "Sábado" e "19 de dezembro".
 */
export function dayHeading(offset: number, date: string): { title: string; subtitle: string } {
  const d = new Date(`${date}T12:00:00`);
  if (offset === 0) return { title: 'Hoje', subtitle: formatLongDay(d) };
  if (offset === -1) return { title: 'Ontem', subtitle: formatLongDay(d) };
  return { title: capital(weekday.format(d)), subtitle: dayMonth.format(d) };
}

type Macros = { proteinGrams?: number; carbohydrateGrams?: number; fatGrams?: number };

/** Macros informados da refeição numa linha: "Proteína 32 g · Carbo. 48 g · Gord. 14 g". Nada informado: nulo. */
export function macrosLine(m: Macros): string | null {
  const parts = [
    m.proteinGrams != null ? `Proteína ${formatNumber(m.proteinGrams)} g` : null,
    m.carbohydrateGrams != null ? `Carbo. ${formatNumber(m.carbohydrateGrams)} g` : null,
    m.fatGrams != null ? `Gord. ${formatNumber(m.fatGrams)} g` : null,
  ].filter(Boolean);
  return parts.length ? parts.join(' · ') : null;
}

/** Horas de sono em valor e unidade para o numeral: 7,5 → [["7", "h"], ["30", "min"]]; 8 → [["8", "h"]]. */
export function sleepParts(hours: number | undefined): [string, string][] {
  if (hours == null) return [];
  const minutes = Math.round(hours * 60);
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? [[String(h), 'h'], [String(m), 'min']] : [[String(h), 'h']];
}
