const DAY = 86_400_000;
const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

type ChallengeLike = {
  title?: string;
  startsAt?: string;
  endsAt?: string;
  participantsCount?: number;
  rule?: { metric?: string; target?: number };
  group?: { name?: string } | null;
};

export type ChallengeState = 'scheduled' | 'active' | 'finished';

export function challengeState(ch: ChallengeLike, now: Date = new Date()): ChallengeState {
  const t = now.getTime();
  if (ch.startsAt && new Date(ch.startsAt).getTime() > t) return 'scheduled';
  if (ch.endsAt && new Date(ch.endsAt).getTime() < t) return 'finished';
  return 'active';
}

/** "31 de dez" (mocks "ComDesafios" e "ComDesafio"). */
export function shortDate(iso: string | undefined) {
  if (!iso) return '';
  const d = new Date(iso);
  return `${d.getDate()} de ${MONTHS[d.getMonth()]}`;
}

/** Dias inteiros até a data, arredondando para cima (faltam 10 dias). */
export function daysUntil(iso: string | undefined, now: Date = new Date()) {
  if (!iso) return 0;
  return Math.max(0, Math.ceil((new Date(iso).getTime() - now.getTime()) / DAY));
}

/** Duração em semanas inteiras. */
export function challengeWeeks(ch: ChallengeLike) {
  if (!ch.startsAt || !ch.endsAt) return 0;
  return Math.round((new Date(ch.endsAt).getTime() - new Date(ch.startsAt).getTime()) / (7 * DAY));
}

const daysMetric = (ch: ChallengeLike) => ch.rule?.metric === 'training_days';

/** "treino"/"treinos" ou "dia treinado"/"dias treinados", conforme a métrica. */
export function metricUnit(ch: ChallengeLike, n: number) {
  if (daysMetric(ch)) return n === 1 ? 'dia treinado' : 'dias treinados';
  return n === 1 ? 'treino' : 'treinos';
}

/** Como conta (mocks): treinos concluídos ou dias com ao menos um treino. */
export function howItCounts(ch: ChallengeLike) {
  return daysMetric(ch)
    ? 'Conta um dia sempre que você conclui ao menos um treino. Treinos lançados depois também contam, desde que antes do fim do desafio.'
    : 'Cada treino concluído no app vale 1. Treinos lançados depois também contam, desde que antes do fim do desafio.';
}

/**
 * Linha de um desafio aberto (mock "ComDesafios"): "Global · treinos · termina em 10 de jan · 318 pessoas" ou
 * "Global · dias treinados · 2 semanas · começa em 5 de jan · 96 pessoas".
 */
export function openChallengeMeta(ch: ChallengeLike, now: Date = new Date()) {
  const people = ch.participantsCount ?? 0;
  const where = ch.group?.name ? `Grupo ${ch.group.name}` : 'Global';
  const weeks = challengeWeeks(ch);
  const when =
    challengeState(ch, now) === 'scheduled'
      ? `${weeks} ${weeks === 1 ? 'semana' : 'semanas'} · começa em ${shortDate(ch.startsAt)}`
      : `termina em ${shortDate(ch.endsAt)}`;
  return [where, daysMetric(ch) ? 'dias treinados' : 'treinos', when, `${people.toLocaleString('pt-BR')} ${people === 1 ? 'pessoa' : 'pessoas'}`].join(' · ');
}

/** Título em duas linhas (mock "ComDesafio": "16 treinos" / "em dezembro"); sem " em " ou com uma palavra só, uma linha. */
export function splitChallengeTitle(title: string | undefined): [string, string | null] {
  const text = (title ?? '').trim();
  const at = text.indexOf(' em ');
  if (at < 0) return [text, null];
  const head = text.slice(0, at);
  if (!head.includes(' ')) return [text, null];
  return [head, text.slice(at + 1)];
}
