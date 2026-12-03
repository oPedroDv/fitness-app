import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { api } from '@/api/client';
import { unwrap } from '@/api/errors';
import type { MealInput, RecoveryInput } from '@/api/types';
import { deviceTimeZone } from '@/lib/format';

/** Resumo do dia no fuso do aparelho (ADR 0015, NR-03). */
export function useDailyMeals(date: string) {
  return useQuery({
    queryKey: ['meals', 'daily', date],
    queryFn: () =>
      unwrap(api.GET('/api/v1/meals/daily', { params: { query: { date, zone: deviceTimeZone() } } })),
  });
}

function useInvalidateMeals() {
  const client = useQueryClient();
  return () => client.invalidateQueries({ queryKey: ['meals'] });
}

export function useRecordMeal() {
  const invalidate = useInvalidateMeals();
  return useMutation({
    mutationFn: (body: MealInput) => unwrap(api.POST('/api/v1/meals', { body })),
    onSuccess: invalidate,
  });
}

export function useCorrectMeal(id: string) {
  const invalidate = useInvalidateMeals();
  return useMutation({
    mutationFn: (body: MealInput) => unwrap(api.PUT('/api/v1/meals/{id}', { params: { path: { id } }, body })),
    onSuccess: invalidate,
  });
}

export function useDeleteMeal() {
  const invalidate = useInvalidateMeals();
  return useMutation({
    mutationFn: (id: string) => unwrap(api.DELETE('/api/v1/meals/{id}', { params: { path: { id } } })),
    onSuccess: invalidate,
  });
}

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

export function useSaveRecovery(existingId: string | undefined) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: RecoveryInput) =>
      existingId
        ? unwrap(api.PUT('/api/v1/recovery-records/{id}', { params: { path: { id: existingId } }, body }))
        : unwrap(api.POST('/api/v1/recovery-records', { body })),
    onSuccess: () => client.invalidateQueries({ queryKey: ['recovery'] }),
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

export function useMeal(id: string | undefined) {
  return useQuery({
    queryKey: ['meals', 'one', id],
    enabled: !!id,
    queryFn: () => unwrap(api.GET('/api/v1/meals/{id}', { params: { path: { id: id! } } })),
  });
}
