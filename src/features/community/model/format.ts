/** Formatação da Comunidade (protótipo: "agora", "40 min", "há 2 h", "ontem"). */

export function initialsOf(name: string | undefined) {
  const parts = (name ?? '').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
}

const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

/** Quando o post foi publicado, relativo a `now`. */
export function postAge(iso: string | undefined, now: Date = new Date()) {
  if (!iso) return '';
  const at = new Date(iso);
  const minutes = Math.floor((now.getTime() - at.getTime()) / 60000);
  if (minutes < 1) return 'agora';
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `há ${hours} h`;
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (at.toDateString() === yesterday.toDateString()) return 'ontem';
  const date = `${at.getDate()} ${MONTHS[at.getMonth()]}`;
  return at.getFullYear() === now.getFullYear() ? date : `${date} ${at.getFullYear()}`;
}

/** "Termina em 3 dias" a partir de `endsAt` (COMUNIDADE-BACKEND §4.5: calculado no app). */
export function endsIn(iso: string | undefined, now: Date = new Date()) {
  if (!iso) return '';
  const ms = new Date(iso).getTime() - now.getTime();
  if (ms <= 0) return 'Encerrado';
  const hours = Math.floor(ms / 3600000);
  if (hours < 1) return 'Termina em menos de 1 hora';
  if (hours < 24) return hours === 1 ? 'Termina em 1 hora' : `Termina em ${hours} horas`;
  const days = Math.floor(hours / 24);
  return days === 1 ? 'Termina em 1 dia' : `Termina em ${days} dias`;
}

/** Números com separador de milhar (2.847). */
export function count(value: number | undefined) {
  return (value ?? 0).toLocaleString('pt-BR');
}

/** Descrição do desafio: com pontos (flag ligada), o app acrescenta a frase de pontos (ADR 0022, CM-15). */
export function challengeDescription(description: string | undefined, rewardPoints: number | undefined | null) {
  const base = description ?? '';
  return rewardPoints ? `${base}\ne ganhe ${rewardPoints} pontos!` : base;
}

export type WorkoutAttachment = { sessionId?: string; name?: string; durationMin?: number };
export type StatItem = { key?: string; value?: string; unit?: string | null; label?: string };

/** Valor do número como o app mostra: "-3.0 kg", "92%", "5/5", "3 treinos". */
export function statValue(item: StatItem) {
  if (!item.unit) return item.value ?? '';
  return item.unit === '%' ? `${item.value}%` : `${item.value} ${item.unit}`;
}

/** Contagem curta do card do Início: 950, 1,2k, 12k (protótipo: "+1,2k"). */
export function compactCount(value: number) {
  if (value < 1000) return String(value);
  const thousands = value / 1000;
  const digits = thousands < 10 ? 1 : 0;
  return `${(Math.floor(thousands * 10 ** digits) / 10 ** digits).toLocaleString('pt-BR', { maximumFractionDigits: digits })}k`;
}
