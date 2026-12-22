/** Formatação e leitura de valores para o usuário brasileiro (vírgula decimal, datas dd/mm). */

const number = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });

export function formatNumber(value: number | undefined | null): string {
  return value === undefined || value === null ? '—' : number.format(value);
}

export function formatValue(value: number | undefined | null, unit?: string): string {
  if (value === undefined || value === null) return '—';
  return unit ? `${formatNumber(value)} ${unit}` : formatNumber(value);
}

/** Variação com sinal explícito (+1,5 / −2). */
export function formatChange(value: number | undefined | null, unit?: string): string {
  if (value === undefined || value === null) return '—';
  const sign = value > 0 ? '+' : value < 0 ? '−' : '';
  return `${sign}${formatValue(Math.abs(value), unit)}`;
}

export function formatDate(iso: string | undefined): string {
  if (!iso) return '—';
  const date = iso.length === 10 ? new Date(`${iso}T12:00:00`) : new Date(iso);
  return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

export function formatDateTime(iso: string | undefined): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
}

export function formatTime(iso: string | undefined): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

export function formatDuration(seconds: number | undefined | null): string {
  if (seconds === undefined || seconds === null) return '—';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.round(seconds % 60);
  if (h > 0) return `${h} h ${m.toString().padStart(2, '0')} min`;
  if (m > 0) return s > 0 ? `${m} min ${s} s` : `${m} min`;
  return `${s} s`;
}

/** Ritmo em segundos por km → "5:30 /km". */
export function formatPace(secondsPerKm: number | undefined | null): string {
  if (!secondsPerKm) return '—';
  const m = Math.floor(secondsPerKm / 60);
  const s = Math.round(secondsPerKm % 60);
  return `${m}:${s.toString().padStart(2, '0')} /km`;
}

export type Parsed = { value?: number; invalid: boolean };

/** Lê um número digitado ("72,5", "72.5"); vazio = sem valor; texto inválido = `invalid`. */
export function parseDecimal(text: string): Parsed {
  const trimmed = text.trim().replace(',', '.');
  if (trimmed === '') return { invalid: false };
  if (!/^-?\d+(\.\d+)?$/.test(trimmed)) return { invalid: true };
  return { value: Number(trimmed), invalid: false };
}

export function parseInteger(text: string): Parsed {
  const parsed = parseDecimal(text);
  if (parsed.value !== undefined && !Number.isInteger(parsed.value)) return { invalid: true };
  return parsed;
}

/** Valor para preencher um campo de texto a partir de um número. */
export function toInput(value: number | undefined | null): string {
  return value === undefined || value === null ? '' : String(value).replace('.', ',');
}

/** Data de hoje (ou deslocada em dias) no calendário do aparelho, em AAAA-MM-DD. */
export function localDate(offsetDays = 0, from = new Date()): string {
  const date = new Date(from.getFullYear(), from.getMonth(), from.getDate() + offsetDays);
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${mm}-${dd}`;
}

/** Fuso IANA do aparelho (ex.: America/Sao_Paulo), usado no resumo diário de refeições. */
export function deviceTimeZone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
}

/** "20/05/1990" → "1990-05-20"; texto incompleto ou inválido → `invalid`. Vazio → sem valor. */
export function parseBrDate(text: string): { value?: string; invalid: boolean } {
  const trimmed = text.trim();
  if (trimmed === '') return { invalid: false };
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(trimmed);
  if (!match) return { invalid: true };
  const [, dd, mm, yyyy] = match;
  const date = new Date(Number(yyyy), Number(mm) - 1, Number(dd));
  if (date.getDate() !== Number(dd) || date.getMonth() !== Number(mm) - 1) return { invalid: true };
  return { value: `${yyyy}-${mm}-${dd}`, invalid: false };
}

/** "1990-05-20" → "20/05/1990". */
export function toBrDate(iso: string | undefined): string {
  if (!iso) return '';
  const [yyyy, mm, dd] = iso.split('-');
  return `${dd}/${mm}/${yyyy}`;
}

/** Combina a data local (AAAA-MM-DD) com "HH:MM" em um instante ISO; horário inválido → `undefined`. */
export function localDateTimeToIso(date: string, time: string): string | undefined {
  const match = /^(\d{1,2}):(\d{2})$/.exec(time.trim());
  if (!match) return undefined;
  const [h, m] = [Number(match[1]), Number(match[2])];
  if (h > 23 || m > 59) return undefined;
  const [yyyy, mm, dd] = date.split('-').map(Number);
  return new Date(yyyy, mm - 1, dd, h, m).toISOString();
}

/** Data local (AAAA-MM-DD) e horário "HH:MM" de um instante ISO, no fuso do aparelho. */
export function splitLocal(iso: string): { date: string; time: string } {
  const d = new Date(iso);
  return {
    date: localDate(0, d),
    time: `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`,
  };
}

/**
 * Nome do treino em duas partes, a segunda leve (protótipo: "Superior A" + "Empurrar"): quando tem separador
 * ("Superior A — Empurrar") ou quando segue o padrão do protótipo, nome e letra do treino seguidos do foco
 * ("Superior A Empurrar").
 */
export function splitWorkoutName(name: string): [string, string | null] {
  const text = name.trim();
  const m = /^(.+?)\s+[—–·:-]\s+(.+)$/.exec(text) ?? /^(\S+\s+[A-Z])\s+(\S.*)$/.exec(text);
  return m ? [m[1], m[2]] : [text, null];
}

const longDay = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });

/** Dia por extenso, com inicial maiúscula: "Segunda-feira, 14 de dezembro". */
export function formatLongDay(iso: string | Date | undefined): string {
  if (!iso) return '';
  const text = longDay.format(typeof iso === 'string' ? new Date(iso) : iso);
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Variação com sinal e unidade, arredondada a 0,1: "+4,5 kg", "−2 cm", "igual". */
export function signedChange(change: number | undefined, unit?: string): string | null {
  if (change == null || !Number.isFinite(change)) return null;
  const rounded = Math.round(change * 10) / 10;
  if (rounded === 0) return 'igual';
  return `${rounded > 0 ? '+' : '−'}${formatNumber(Math.abs(rounded))}${unit ? ` ${unit}` : ''}`;
}

/** Iniciais do avatar: primeira letra do primeiro e do último nome; "?" sem nome. */
export function initialsOf(name: string | undefined) {
  const parts = (name ?? '').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
}
