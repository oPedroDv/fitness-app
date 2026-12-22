import { useInfiniteQuery, useMutation, useQuery, useQueryClient, type InfiniteData } from '@tanstack/react-query';

import { api } from '@/api/client';
import { ApiError, unwrap } from '@/api/errors';
import type { components } from '@/api/schema';

import type { CommunityMe, CommunityMeInput } from './model/activation';

/** Post do feed (COMUNIDADE-BACKEND §4.2). O anexo é uma cópia montada pelo servidor; o tipo dele está em `kind`. */
export type Post = components['schemas']['PostView'];
export type FeedPage = components['schemas']['FeedPage'];
export type Challenge = components['schemas']['ChallengeView'];
export type Group = components['schemas']['GroupView'];
export type PersonCard = components['schemas']['PersonCard'];

/** `following` e `groups` são os filtros da Comunidade v2 (RN-CM-36); sem a flag `follow`, devolvem o feed de sempre. */
export type FeedFilter = 'all' | 'achievements' | 'following' | 'groups';

const feedKey = (filter: FeedFilter, q: string, groupId?: string) => ['community', 'feed', filter, q, groupId ?? ''] as const;

/** UC-CM-01: feed por cursor; `q` com menos de 2 caracteres não busca (RN-CM-10). */
export function useFeed(filter: FeedFilter, q: string, enabled = true, groupId?: string) {
  const search = q.trim().length >= 2 ? q.trim() : '';
  return useInfiniteQuery({
    queryKey: feedKey(filter, search, groupId),
    enabled,
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam }) =>
      unwrap(
        api.GET('/api/v1/community/feed', {
          params: { query: { filter, q: search || undefined, cursor: pageParam, limit: 20, groupId } },
        }),
      ),
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });
}

/** UC-CM-12: o desafio da semana, ou `null` se não houver (204). */
export function useCurrentChallenge() {
  return useQuery({
    queryKey: ['community', 'challenge', 'current'],
    queryFn: async () => (await unwrap(api.GET('/api/v1/challenges/current'))) ?? null,
  });
}

/** UC-CM-13: todos os desafios ativos (oficiais e de usuários, CM-26). */
export function useChallenges(enabled = true) {
  return useQuery({
    queryKey: ['community', 'challenge', 'active'],
    enabled,
    queryFn: async () => (await unwrap(api.GET('/api/v1/challenges', { params: { query: { status: 'active' } } }))).items ?? [],
  });
}

/** C5 (flag `challengesV2`): os desafios em que você está (`mine`) ou abertos para entrar (`discover`, globais). */
export function useChallengeList(scope: 'mine' | 'discover', enabled = true) {
  return useQuery({
    queryKey: ['community', 'challenge', 'list', scope],
    enabled,
    queryFn: async () => (await unwrap(api.GET('/api/v1/challenges', { params: { query: { scope, limit: 30 } } }))).items ?? [],
  });
}

/** C7 (flag `explore`): pessoas com o seu objetivo, grupos e desafios para você. */
export function useExplore(enabled = true) {
  return useQuery({
    queryKey: ['community', 'explore', 'home'],
    enabled,
    queryFn: () => unwrap(api.GET('/api/v1/community/explore')),
  });
}

/** Pessoas filtradas pelos seus interesses à mostra e pela busca (2+ letras). */
export function useExplorePeople(filters: { objective?: string; modality?: string; level?: string }, q: string, enabled = true) {
  const search = q.trim().length >= 2 ? q.trim() : undefined;
  return useQuery({
    queryKey: ['community', 'explore', 'people', filters, search ?? null],
    enabled,
    queryFn: async () =>
      (await unwrap(api.GET('/api/v1/community/explore/people', { params: { query: { ...filters, q: search, limit: 20 } } }))).items ?? [],
  });
}

/** Detalhe do desafio, com os participantes em ordem alfabética (mock "ComDesafio"). */
export function useChallengeDetail(id: string | undefined) {
  return useQuery({
    queryKey: ['community', 'challenge', 'detail', id],
    enabled: !!id,
    queryFn: () => unwrap(api.GET('/api/v1/challenges/{id}', { params: { path: { id: id! } } })),
  });
}

/** CM-26: criar ("fazer N treinos"), denunciar e apagar o próprio desafio. */
export function useChallengeActions() {
  const client = useQueryClient();
  const refresh = () => client.invalidateQueries({ queryKey: ['community', 'challenge'] });
  const create = useMutation({
    mutationFn: (body: { title: string; perWeek: number; weeks: number }) =>
      unwrap(api.POST('/api/v1/challenges', { body: { ...body, zone: Intl.DateTimeFormat().resolvedOptions().timeZone } })),
    onSuccess: refresh,
  });
  const report = useMutation({
    mutationFn: (id: string) =>
      unwrap(api.POST('/api/v1/challenges/{id}/reports', { params: { path: { id } }, body: { reason: 'Denúncia pelo app' } })),
    onSuccess: refresh,
  });
  const remove = useMutation({
    mutationFn: (id: string) => unwrap(api.DELETE('/api/v1/challenges/{id}', { params: { path: { id } } })),
    onSuccess: refresh,
  });
  return { create, report, remove };
}

/** UC-CM-16: `mine` e `discover` (este vazio sem a flag de grupos públicos). */
export function useGroups(scope: 'mine' | 'discover', enabled = true, category?: string, q?: string) {
  const search = q && q.trim().length >= 2 ? q.trim() : undefined;
  return useQuery({
    queryKey: ['community', 'groups', scope, category ?? null, search ?? null],
    enabled,
    queryFn: async () => (await unwrap(api.GET('/api/v1/groups', { params: { query: { scope, category, q: search } } }))).items ?? [],
  });
}

/** Atualiza um post em todas as páginas de feed em cache (curtir e salvar respondem na hora). */
function usePatchPost() {
  const client = useQueryClient();
  return (id: string, patch: (post: Post) => Post) =>
    client.setQueriesData<InfiniteData<FeedPage>>({ queryKey: ['community', 'feed'] }, (data) =>
      data
        ? {
            ...data,
            pages: data.pages.map((page) => ({
              ...page,
              items: page.items?.map((post) => (post.id === id ? patch(post) : post)),
            })),
          }
        : data,
    );
}

/** UC-CM-05: curtir e descurtir, com a contagem devolvida pelo servidor. */
export function useToggleLike() {
  const patch = usePatchPost();
  return useMutation({
    mutationFn: ({ id, liked }: { id: string; liked: boolean }) =>
      unwrap(
        liked
          ? api.PUT('/api/v1/posts/{id}/like', { params: { path: { id } } })
          : api.DELETE('/api/v1/posts/{id}/like', { params: { path: { id } } }),
      ),
    onMutate: ({ id, liked }) =>
      patch(id, (p) => ({
        ...p,
        likesCount: Math.max(0, (p.likesCount ?? 0) + (liked ? 1 : -1)),
        viewer: { ...p.viewer, liked },
      })),
    onSuccess: (result, { id }) =>
      patch(id, (p) => ({ ...p, likesCount: result.likesCount, viewer: { ...p.viewer, liked: result.liked } })),
    onError: (_error, { id, liked }) =>
      patch(id, (p) => ({
        ...p,
        likesCount: Math.max(0, (p.likesCount ?? 0) + (liked ? -1 : 1)),
        viewer: { ...p.viewer, liked: !liked },
      })),
  });
}

/** UC-CM-06: salvar e tirar dos salvos. */
export function useToggleSave() {
  const patch = usePatchPost();
  return useMutation({
    mutationFn: ({ id, saved }: { id: string; saved: boolean }) =>
      unwrap(
        saved
          ? api.PUT('/api/v1/posts/{id}/save', { params: { path: { id } } })
          : api.DELETE('/api/v1/posts/{id}/save', { params: { path: { id } } }),
      ),
    onMutate: ({ id, saved }) => patch(id, (p) => ({ ...p, viewer: { ...p.viewer, saved } })),
    onError: (_error, { id, saved }) => patch(id, (p) => ({ ...p, viewer: { ...p.viewer, saved: !saved } })),
  });
}

/** UC-CM-14: participar (com o fuso do aparelho, CM-10) e sair. */
export function useChallengeParticipation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, join }: { id: string; join: boolean }) =>
      join
        ? unwrap(
            api.POST('/api/v1/challenges/{id}/participants', {
              params: { path: { id } },
              body: { zone: Intl.DateTimeFormat().resolvedOptions().timeZone },
            }),
          )
        : unwrap(api.DELETE('/api/v1/challenges/{id}/participants', { params: { path: { id } } })),
    onSettled: () => client.invalidateQueries({ queryKey: ['community', 'challenge'] }),
  });
}

export type Comment = components['schemas']['CommentView'];
export type Composer = components['schemas']['ComposerOptions'];
export type Notification = components['schemas']['NotificationView'];

function useInvalidateFeed() {
  const client = useQueryClient();
  return () => client.invalidateQueries({ queryKey: ['community', 'feed'] });
}

/** UC-CM-09: comentários do post, do mais antigo ao mais novo. */
export function useComments(postId: string | undefined) {
  return useInfiniteQuery({
    queryKey: ['community', 'comments', postId],
    enabled: !!postId,
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam }) =>
      unwrap(api.GET('/api/v1/posts/{id}/comments', { params: { path: { id: postId! }, query: { cursor: pageParam, limit: 50 } } })),
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });
}

/** UC-CM-10 e UC-CM-11: comentar e apagar; o contador do post vem do feed recarregado. */
export function useCommentActions(postId: string | undefined) {
  const client = useQueryClient();
  const invalidateFeed = useInvalidateFeed();
  const refresh = () => Promise.all([client.invalidateQueries({ queryKey: ['community', 'comments', postId] }), invalidateFeed()]);
  const add = useMutation({
    mutationFn: (text: string) => unwrap(api.POST('/api/v1/posts/{id}/comments', { params: { path: { id: postId! } }, body: { text } })),
    onSuccess: refresh,
  });
  const remove = useMutation({
    mutationFn: (id: string) => unwrap(api.DELETE('/api/v1/comments/{id}', { params: { path: { id } } })),
    onSuccess: refresh,
  });
  // Quem perguntou marca (ou desmarca) a resposta que ajudou; o post aberto recarrega para mostrar a placa.
  const helpful = useMutation({
    mutationFn: (commentId: string | null) =>
      commentId
        ? unwrap(api.PUT('/api/v1/posts/{id}/helpful-comment', { params: { path: { id: postId! } }, body: { commentId } }))
        : unwrap(api.DELETE('/api/v1/posts/{id}/helpful-comment', { params: { path: { id: postId! } } })),
    onSuccess: () => Promise.all([refresh(), client.invalidateQueries({ queryKey: ['community', 'post', postId] })]),
  });
  return { add, remove, helpful };
}

/** Menu "•••": ocultar, denunciar, apagar o próprio post e bloquear o autor. */
export function usePostActions() {
  const invalidateFeed = useInvalidateFeed();
  const hide = useMutation({
    mutationFn: (id: string) => unwrap(api.POST('/api/v1/posts/{id}/hide', { params: { path: { id } } })),
    onSuccess: invalidateFeed,
  });
  const report = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      unwrap(api.POST('/api/v1/posts/{id}/reports', { params: { path: { id } }, body: { reason } })),
  });
  const remove = useMutation({
    mutationFn: (id: string) => unwrap(api.DELETE('/api/v1/posts/{id}', { params: { path: { id } } })),
    onSuccess: invalidateFeed,
  });
  const block = useMutation({
    mutationFn: (userId: string) => unwrap(api.POST('/api/v1/users/{id}/block', { params: { path: { id: userId } } })),
    onSuccess: invalidateFeed,
  });
  return { hide, report, remove, block };
}

/** UC-CM-03: último treino, números disponíveis e as autorizações. */
export function useComposer(enabled: boolean) {
  return useQuery({
    queryKey: ['community', 'composer'],
    enabled,
    queryFn: () =>
      unwrap(api.GET('/api/v1/community/composer', { params: { query: { zone: Intl.DateTimeFormat().resolvedOptions().timeZone } } })),
  });
}

export type PublishInput = {
  text?: string;
  groupId?: string;
  /** Comunidade v2 (UC-CM-02 com a flag `follow`): obrigatória lá, ignorada com a flag desligada. */
  audience?: 'PUBLIC' | 'FOLLOWERS' | 'GROUP';
  /** RN-CM-38: `question` marca a publicação como pergunta (texto de 10 a 2.000, sem números). */
  kind?: 'question';
  attachment?: { type: 'workout'; sessionId: string } | { type: 'stats'; keys: string[]; zone: string };
};

/** UC-CM-02: publicar. */
export function usePublish() {
  const invalidateFeed = useInvalidateFeed();
  return useMutation({
    mutationFn: (body: PublishInput) => unwrap(api.POST('/api/v1/posts', { body })),
    onSuccess: invalidateFeed,
  });
}

/** Autorizações: comunidade aberta (CM-24) e números nos posts (CM-07). */
export function useAuthorizations() {
  const client = useQueryClient();
  // Feed, desafios e composer mudam com as autorizações.
  const refresh = () => client.invalidateQueries({ queryKey: ['community'] });
  const openCommunity = useMutation({
    mutationFn: (open: boolean) =>
      unwrap(open ? api.PUT('/api/v1/community/participation') : api.DELETE('/api/v1/community/participation')),
    onSuccess: refresh,
  });
  const sharing = useMutation({
    mutationFn: async (accept: boolean) => {
      if (!accept) return unwrap(api.DELETE('/api/v1/me/consents/community-sharing'));
      return unwrap(api.PUT('/api/v1/me/consents/community-sharing', { body: {} }));
    },
    onSuccess: refresh,
  });
  return { openCommunity, sharing };
}

/** Sino: contador e caixa de notificações (UC-NT-05..07). */
export function useUnreadCount() {
  return useQuery({
    queryKey: ['notifications', 'unread'],
    queryFn: async () => (await unwrap(api.GET('/api/v1/notifications/unread-count'))).count ?? 0,
    refetchInterval: 60_000,
  });
}

export function useNotifications(enabled: boolean) {
  return useQuery({
    queryKey: ['notifications', 'list'],
    enabled,
    queryFn: () => unwrap(api.GET('/api/v1/notifications', { params: { query: { limit: 50 } } })),
  });
}

export function useMarkAllRead() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => unwrap(api.POST('/api/v1/notifications/read', { body: { all: true } })),
    onSuccess: () => client.invalidateQueries({ queryKey: ['notifications'] }),
  });
}

/** Detalhe do grupo, com membros (UC-CM-17). */
export function useGroup(id: string | undefined) {
  return useQuery({
    queryKey: ['community', 'group', id],
    enabled: !!id,
    queryFn: () => unwrap(api.GET('/api/v1/groups/{id}', { params: { path: { id: id! } } })),
  });
}

/** Código de convite do squad (CM-25). */
export function useInviteCode(id: string | undefined, enabled: boolean) {
  return useQuery({
    queryKey: ['community', 'invite', id],
    enabled: !!id && enabled,
    queryFn: async () => (await unwrap(api.GET('/api/v1/groups/{id}/invite', { params: { path: { id: id! } } }))).code ?? '',
  });
}

/** Criar squad, entrar pelo código e sair do grupo. */
export function useSquadActions() {
  const client = useQueryClient();
  const refresh = () => client.invalidateQueries({ queryKey: ['community'] });
  const create = useMutation({
    mutationFn: (name: string) => unwrap(api.POST('/api/v1/groups', { body: { name } })),
    onSuccess: refresh,
  });
  const join = useMutation({
    mutationFn: (code: string) => unwrap(api.POST('/api/v1/groups/join', { body: { code } })),
    onSuccess: refresh,
  });
  const leave = useMutation({
    mutationFn: (id: string) => unwrap(api.DELETE('/api/v1/groups/{id}/members/me', { params: { path: { id } } })),
    onSuccess: refresh,
  });
  // C4: entrar em grupo público exige aceitar as regras.
  const enter = useMutation({
    mutationFn: (id: string) => unwrap(api.POST('/api/v1/groups/{id}/members', { params: { path: { id } }, body: { acceptRules: true } })),
    onSuccess: refresh,
  });
  const report = useMutation({
    mutationFn: (id: string) => unwrap(api.POST('/api/v1/groups/{id}/reports', { params: { path: { id } }, body: { reason: 'Denúncia pelo app' } })),
  });
  return { create, join, leave, enter, report };
}

/** Card do Início (UC-CM-20, RN-CM-23): pessoas ativas em 30 dias e até 4 avatares. */
export function useCommunitySummary() {
  return useQuery({
    queryKey: ['community', 'summary'],
    queryFn: () => unwrap(api.GET('/api/v1/community/summary')),
    staleTime: 10 * 60_000,
  });
}

/** Post aberto pelo link compartilhado; 404 se a pessoa não pode vê-lo. */
export function usePost(id: string | undefined) {
  return useQuery({
    queryKey: ['community', 'post', id],
    enabled: !!id,
    queryFn: () => unwrap(api.GET('/api/v1/posts/{id}', { params: { path: { id: id! } } })),
  });
}

// ---------- Comunidade v2, fase C1: perfil e ativação (UC-CM-23..25)

/**
 * Meu perfil da comunidade. `null` quando o backend ainda não tem a C1 (404 na rota): o app segue com a comunidade
 * atual, sem a ativação.
 */
export function useCommunityMe() {
  return useQuery({
    queryKey: ['community', 'me'],
    retry: false,
    queryFn: async (): Promise<CommunityMe | null> => {
      try {
        return await unwrap(api.GET('/api/v1/community/me'));
      } catch (error) {
        if (error instanceof ApiError && (error.status === 404 || error.status === 405)) return null;
        throw error;
      }
    },
  });
}

export function useInterestSuggestions(enabled: boolean) {
  return useQuery({
    queryKey: ['community', 'me', 'interest-suggestions'],
    enabled,
    queryFn: () => unwrap(api.GET('/api/v1/community/me/interest-suggestions')),
  });
}

/** UC-CM-24: ativar, desativar e editar o perfil da comunidade. */
export function useSaveCommunityMe() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: CommunityMeInput) => unwrap(api.PUT('/api/v1/community/me', { body })),
    onSuccess: (me) => {
      client.setQueryData(['community', 'me'], me);
      return client.invalidateQueries({ queryKey: ['community'], predicate: (q) => q.queryKey[1] !== 'me' });
    },
  });
}

// ---------- Comunidade v2, fase C2: perfil de outra pessoa, seguir e pedidos (UC-CM-26..31; trilha A2)

export type PublicProfile = components['schemas']['PublicProfileView'];
export type FollowRequest = components['schemas']['FollowRequestView'];

const profileKey = (id: string | undefined) => ['community', 'profile', id ?? ''] as const;

/** UC-CM-26: perfil público de outra pessoa (ou o próprio). 404 = não existe, não ativou ou há bloqueio. */
export function useProfile(id: string | undefined) {
  return useQuery({
    queryKey: profileKey(id),
    enabled: !!id,
    retry: false,
    queryFn: () => unwrap(api.GET('/api/v1/community/profiles/{id}', { params: { path: { id: id! } } })),
  });
}

/** UC-CM-27: publicações da pessoa que quem pede pode ver, por cursor. */
export function useProfilePosts(id: string | undefined, enabled = true) {
  return useInfiniteQuery({
    queryKey: [...profileKey(id), 'posts'] as const,
    enabled: !!id && enabled,
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam }) =>
      unwrap(api.GET('/api/v1/community/profiles/{id}/posts', { params: { path: { id: id! }, query: { cursor: pageParam, limit: 20 } } })),
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });
}

/**
 * UC-CM-28: seguir (perfil aberto → `following`; fechado → `pending`), deixar de seguir ou cancelar o pedido; denunciar
 * e bloquear a partir do perfil. Cada ação recarrega o perfil e as publicações dele.
 */
export function useProfileActions(id: string | undefined) {
  const client = useQueryClient();
  const refresh = () => client.invalidateQueries({ queryKey: profileKey(id) });
  const follow = useMutation({
    mutationFn: () => unwrap(api.POST('/api/v1/community/profiles/{id}/follow', { params: { path: { id: id! } } })),
    onSettled: refresh,
  });
  const unfollow = useMutation({
    mutationFn: () => unwrap(api.DELETE('/api/v1/community/profiles/{id}/follow', { params: { path: { id: id! } } })),
    onSettled: refresh,
  });
  const report = useMutation({
    mutationFn: () =>
      unwrap(api.POST('/api/v1/community/profiles/{id}/reports', { params: { path: { id: id! } }, body: { reason: 'Denúncia pelo app' } })),
  });
  // Depois de bloquear, o perfil responde 404: a tela guarda o que já tinha e não recarrega até desfazer.
  const block = useMutation({
    mutationFn: () => unwrap(api.POST('/api/v1/users/{id}/block', { params: { path: { id: id! } } })),
    onSuccess: () => client.invalidateQueries({ queryKey: ['community', 'feed'] }),
  });
  const unblock = useMutation({
    mutationFn: () => unwrap(api.DELETE('/api/v1/users/{id}/block', { params: { path: { id: id! } } })),
    onSuccess: () => Promise.all([refresh(), client.invalidateQueries({ queryKey: ['community', 'feed'] })]),
  });
  return { follow, unfollow, report, block, unblock };
}

/** UC-CM-31: pedidos para seguir recebidos, dos mais novos aos mais antigos. */
export function useFollowRequests() {
  return useInfiniteQuery({
    queryKey: ['community', 'follow-requests'],
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam }) =>
      unwrap(api.GET('/api/v1/community/me/follow-requests', { params: { query: { cursor: pageParam, limit: 30 } } })),
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });
}

/** Aceitar ou recusar um pedido (recusar não avisa ninguém, RN-CM-29). */
export function useFollowRequestActions() {
  const client = useQueryClient();
  const refresh = () => client.invalidateQueries({ queryKey: ['community'] });
  const accept = useMutation({
    mutationFn: (userId: string) =>
      unwrap(api.POST('/api/v1/community/me/follow-requests/{id}/accept', { params: { path: { id: userId } } })),
    onSettled: refresh,
  });
  const decline = useMutation({
    mutationFn: (userId: string) => unwrap(api.DELETE('/api/v1/community/me/follow-requests/{id}', { params: { path: { id: userId } } })),
    onSettled: refresh,
  });
  return { accept, decline };
}

export type CommunityFeatures = components['schemas']['CommunityProperties'];

/**
 * UC-CM-21: flags da Comunidade no ambiente. Rotas atrás de flag desligada respondem 404, então a tela esconde o que
 * depende delas (seguir, pedidos e publicações do perfil dependem de `follow`). Sem a rota: tudo desligado.
 */
export function useCommunityFeatures() {
  return useQuery({
    queryKey: ['community', 'features'],
    staleTime: 5 * 60_000,
    queryFn: async (): Promise<CommunityFeatures> => {
      try {
        return await unwrap(api.GET('/api/v1/community/features'));
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) return {};
        throw error;
      }
    },
  });
}
