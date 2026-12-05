import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { api } from '@/api/client';
import { unwrap } from '@/api/errors';
import type { RecoveryInput } from '@/api/types';

/** Registro de recuperação de uma data (no máximo um — RN-RC-01). */
export function useRecoveryOf(date: string) {
  return useQuery({
    queryKey: ['recovery', date],
    queryFn: async () => {
      const page = await unwrap(
        api.GET('/api/v1/recovery-records', { params: { query: { from: date, to: date, size: 1 } } }),
      );
      return page.items?.[0] ?? null;
    },
  });
}

/** Cria ou atualiza o registro do dia (o id vem do registro já existente, se houver). */
export function useSaveRecovery() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id?: string; body: RecoveryInput }) =>
      id
        ? unwrap(api.PUT('/api/v1/recovery-records/{id}', { params: { path: { id } }, body }))
        : unwrap(api.POST('/api/v1/recovery-records', { body })),
    onSuccess: (record) => client.setQueryData(['recovery', record.date], record),
  });
}

export function useDeleteRecovery() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      unwrap(api.DELETE('/api/v1/recovery-records/{id}', { params: { path: { id } } })),
    onSuccess: () => client.invalidateQueries({ queryKey: ['recovery'] }),
  });
}
