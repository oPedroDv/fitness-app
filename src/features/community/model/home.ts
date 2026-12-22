import type { components } from '@/api/schema';

import { postAge, type StatItem } from './format';
import { firstName } from './profile';

type Post = components['schemas']['PostView'];
type Challenge = components['schemas']['ChallengeView'];

/** Filtro do feed no Início (protótipo `Comunidade`, RN-CM-36): Seguindo · Grupos · Todos. */
export type FeedScope = 'following' | 'groups' | 'all';
export const FEED_SCOPES: { value: FeedScope; label: string }[] = [
  { value: 'following', label: 'Seguindo' },
  { value: 'groups', label: 'Grupos' },
  { value: 'all', label: 'Todos' },
];

/**
 * Por que o post aparece (RN-CM-37), na linha acima do autor: "Você segue Marina" (marca verde) e "No grupo X" (marca
 * em tinta). Os motivos `own` e `public` não têm frase no protótipo: a linha não aparece.
 */
export function reasonLine(post: Pick<Post, 'reason' | 'author' | 'group'>): { text: string; tone: 'following' | 'group' } | null {
  const type = post.reason?.type;
  if (type === 'following' && post.author?.name) return { text: `Você segue ${firstName(post.author.name)}`, tone: 'following' };
  if (type === 'group' && post.group?.name) return { text: `No grupo ${post.group.name}`, tone: 'group' };
  return null;
}

const AUDIENCE: Record<string, string> = { PUBLIC: 'Público', FOLLOWERS: 'Seguidores', GROUP: 'Grupo' };

/** "há 20 min · Seguidores": quando e para quem (RN-CM-35). Sem audiência conhecida, só o quando. */
export function postMeta(post: Pick<Post, 'createdAt' | 'audience'>, now: Date = new Date()) {
  const age = postAge(post.createdAt, now);
  const audience = post.audience ? AUDIENCE[post.audience] : undefined;
  return audience ? `${age} · ${audience}` : age;
}

/** Botão de comentários: "Comentar · 2"; numa pergunta, "5 respostas". */
export function commentLabel(post: Pick<Post, 'kind' | 'commentsCount'>) {
  const n = post.commentsCount ?? 0;
  if (post.kind === 'question') return n === 1 ? '1 resposta' : `${n} respostas`;
  return `Comentar · ${n}`;
}

/** "faltam 10 dias" (protótipo da Cápsula do desafio). */
export function daysLeft(iso: string | undefined, now: Date = new Date()) {
  if (!iso) return '';
  const ms = new Date(iso).getTime() - now.getTime();
  if (ms <= 0) return 'encerrado';
  const days = Math.ceil(ms / 86_400_000);
  return days === 1 ? 'falta 1 dia' : `faltam ${days} dias`;
}

/** Cabeçalho da Cápsula: grupo do desafio (ou "Desafio da semana") e o prazo. */
export function capsuleHead(challenge: Pick<Challenge, 'group' | 'endsAt'>, now: Date = new Date()) {
  const left = daysLeft(challenge.endsAt, now);
  const who = challenge.group?.name ?? 'Desafio da semana';
  return left ? `${who} · ${left}` : who;
}

/** Número do anexo em valor e unidade separados, para o numeral leve ("−3,0" + "kg", "92" + "%"). */
export function statParts(item: StatItem): { value: string; unit?: string } {
  return { value: item.value ?? '', unit: item.unit ?? undefined };
}
