import { useInfiniteQuery, useMutation, useQuery, useQueryClient, type InfiniteData } from '@tanstack/react-query';

import { api } from '@/api/client';
import { unwrap } from '@/api/errors';
import type { components } from '@/api/schema';

/** Post do feed (COMUNIDADE-BACKEND §4.2). O anexo é uma cópia montada pelo servidor; o tipo dele está em `kind`. */
export type Post = components['schemas']['PostView'];
export type FeedPage = components['schemas']['FeedPage'];
export type Challenge = components['schemas']['ChallengeView'];
export type Group = components['schemas']['GroupView'];

export type FeedFilter = 'all' | 'achievements';

const feedKey = (filter: FeedFilter, q: string) => ['community', 'feed', filter, q] as const;

/** UC-CM-01: feed por cursor; `q` com menos de 2 caracteres não busca (RN-CM-10). */
export function useFeed(filter: FeedFilter, q: string, enabled = true) {
  const search = q.trim().length >= 2 ? q.trim() : '';
  return useInfiniteQuery({
    queryKey: feedKey(filter, search),
    enabled,
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam }) =>
      unwrap(
        api.GET('/api/v1/community/feed', {
          params: { query: { filter, q: search || undefined, cursor: pageParam, limit: 20 } },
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

/** UC-CM-16: `mine` e `discover` (este vazio sem a flag de grupos públicos). */
export function useGroups(scope: 'mine' | 'discover', enabled = true) {
  return useQuery({
    queryKey: ['community', 'groups', scope],
    enabled,
    queryFn: async () => (await unwrap(api.GET('/api/v1/groups', { params: { query: { scope } } }))).items ?? [],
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
