import { MUSCLE_GROUP } from './catalog';
import { mondayOf } from './history';

/** Grupos musculares do treino em frase, como no protótipo: "peito, ombros e tríceps" (sem repetir, na ordem). */
export function muscleSummary(groups: (string | undefined | null)[], max = 3): string | null {
  const labels = [...new Set(groups.filter((g): g is string => !!g && g !== 'FULL_BODY' && !!MUSCLE_GROUP[g]))]
    .slice(0, max)
    .map((g) => MUSCLE_GROUP[g].toLowerCase());
  if (!labels.length) return null;
  return labels.length === 1 ? labels[0] : `${labels.slice(0, -1).join(', ')} e ${labels[labels.length - 1]}`;
}

const DONE_ON = ['no domingo', 'na segunda', 'na terça', 'na quarta', 'na quinta', 'na sexta', 'no sábado'];

/**
 * "feito na quinta" quando o treino do plano já foi feito nesta semana (de segunda até agora), pela sessão mais
 * recente com o mesmo plano e o mesmo nome de treino. Hoje vira "feito hoje".
 */
export function doneThisWeek(
  sessions: { startedAt?: string; planName?: string; workoutName?: string }[],
  planName: string | undefined,
  workoutName: string | undefined,
  now: Date = new Date(),
): string | null {
  if (!planName || !workoutName) return null;
  const monday = mondayOf(now).getTime();
  const hit = sessions
    .filter((s) => s.planName === planName && s.workoutName === workoutName && s.startedAt && new Date(s.startedAt).getTime() >= monday)
    .sort((a, b) => new Date(b.startedAt!).getTime() - new Date(a.startedAt!).getTime())[0];
  if (!hit) return null;
  const day = new Date(hit.startedAt!);
  if (day.toDateString() === now.toDateString()) return 'feito hoje';
  return `feito ${DONE_ON[day.getDay()]}`;
}

/** Linha de apoio do treino: "6 exercícios · peito, ombros e tríceps" ou "7 exercícios · feito na quinta". */
export function workoutSubline(count: number, tail: string | null) {
  const head = `${count} ${count === 1 ? 'exercício' : 'exercícios'}`;
  return tail ? `${head} · ${tail}` : head;
}
