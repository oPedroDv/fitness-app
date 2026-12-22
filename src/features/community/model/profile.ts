import type { components } from '@/api/schema';

import { interestLabel, type InterestKind } from './activation';

type Profile = components['schemas']['PublicProfileView'];
type Notification = components['schemas']['NotificationView'];

/** Relação de quem pede com a pessoa (UC-CM-26). */
export type Relationship = 'self' | 'none' | 'pending' | 'following';

export function relationshipOf(profile: Pick<Profile, 'relationship'> | undefined): Relationship {
  const r = profile?.relationship;
  return r === 'self' || r === 'pending' || r === 'following' ? r : 'none';
}

/** Primeiro nome para as frases do perfil ("Marina vê o pedido…"). */
export function firstName(name: string | undefined) {
  return name?.trim().split(/\s+/)[0] || 'Esta pessoa';
}

export type FollowButton = { label: string; primary: boolean; action: 'follow' | 'unfollow' | 'cancel' | null };

/**
 * Botão do perfil (protótipo `ComPerfil` e F-05): "Pedir para seguir" no perfil fechado, "Seguir" no aberto, "Pedido
 * enviado · Cancelar" enquanto espera e "Seguindo" depois; "Bloqueada" depois de bloquear. Nenhum no próprio perfil.
 */
export function followButton(relationship: Relationship, visibility: Profile['visibility'], blocked: boolean): FollowButton | null {
  if (blocked) return { label: 'Bloqueada', primary: false, action: null };
  if (relationship === 'self') return null;
  if (relationship === 'pending') return { label: 'Pedido enviado · Cancelar', primary: false, action: 'cancel' };
  if (relationship === 'following') return { label: 'Seguindo', primary: false, action: 'unfollow' };
  return { label: visibility === 'OPEN' ? 'Seguir' : 'Pedir para seguir', primary: true, action: 'follow' };
}

/** Interesses à mostra, na ordem objetivo, modalidades, nível, com os rótulos do questionário. */
export function interestChips(profile: Pick<Profile, 'interests'> | undefined): string[] {
  const order: InterestKind[] = ['OBJECTIVE', 'MODALITY', 'LEVEL'];
  return order.flatMap((kind) =>
    (profile?.interests ?? []).filter((i) => i.kind === kind && i.value).map((i) => interestLabel(kind, i.value!)),
  );
}

export type CommonRow = { key: string; title: string; sub: string; groupId?: string; highlight?: boolean };

/**
 * "Vocês têm em comum" (protótipo `ComPerfil`): mesmo objetivo (o único destacado), modalidades, grupos e desafios em
 * comum. Vazio = a seção não aparece.
 */
export function commonRows(profile: Pick<Profile, 'common' | 'interests'> | undefined): CommonRow[] {
  const common = profile?.common;
  if (!common) return [];
  const rows: CommonRow[] = [];
  const objective = profile?.interests?.find((i) => i.kind === 'OBJECTIVE')?.value;
  if (common.objective && objective) {
    rows.push({ key: 'objective', title: 'Mesmo objetivo', sub: interestLabel('OBJECTIVE', objective), highlight: true });
  }
  const modalities = (common.modalities ?? []).map((m) => interestLabel('MODALITY', m));
  if (modalities.length) {
    rows.push({ key: 'modalities', title: modalities.length > 1 ? 'Mesmas modalidades' : 'Mesma modalidade', sub: modalities.join(' · ') });
  }
  for (const g of common.groups ?? []) {
    if (g.id && g.name) rows.push({ key: `group-${g.id}`, title: g.name, sub: 'Vocês dois são membros', groupId: g.id });
  }
  for (const ch of common.challenges ?? []) {
    if (ch.id && ch.title) rows.push({ key: `challenge-${ch.id}`, title: ch.title, sub: 'Desafio de que vocês participam' });
  }
  return rows;
}

/** Aviso abaixo das publicações quando o perfil é fechado e quem pede ainda não segue. */
export function closedNotice(profile: Pick<Profile, 'visibility' | 'canSeeFollowersPosts' | 'name'> | undefined) {
  if (!profile || profile.visibility !== 'CLOSED' || profile.canSeeFollowersPosts) return null;
  return `Perfil fechado. As publicações para seguidores aparecem quando ${firstName(profile.name)} aceitar seu pedido.`;
}

/** Para onde a notificação leva: o perfil de quem agiu, a publicação ou os pedidos para seguir. */
export type NotificationTarget = { kind: 'profile'; id: string } | { kind: 'post'; id: string } | { kind: 'requests' } | null;

export function notificationTarget(n: Pick<Notification, 'type' | 'actor' | 'postId'>): NotificationTarget {
  if (n.type === 'follow_requested') return { kind: 'requests' };
  if ((n.type === 'user_followed' || n.type === 'follow_accepted') && n.actor?.id) return { kind: 'profile', id: n.actor.id };
  if (n.postId && (n.type === 'post_liked' || n.type === 'post_commented' || n.type === 'comment_helpful')) {
    return { kind: 'post', id: n.postId };
  }
  return null;
}
