import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { api } from '@/api/client';
import { unwrap } from '@/api/errors';
import type { MealInput } from '@/api/types';
import { deviceTimeZone } from '@/lib/format';

/** Resumo do dia no fuso do aparelho (ADR 0015, NR-03). */
export function useDailyMeals(date: string) {
  return useQuery({
    queryKey: ['meals', 'daily', date],
    queryFn: () =>
      unwrap(api.GET('/api/v1/meals/daily', { params: { query: { date, zone: deviceTimeZone() } } })),
  });
}

/** UC-NU-05: totais de nutrição por semana (segunda a domingo), da mais antiga à atual. */
export function useWeeklyNutrition(weeks = 8) {
  return useQuery({
    queryKey: ['meals', 'weekly-summary', weeks],
    queryFn: () =>
      unwrap(api.GET('/api/v1/meals/weekly-summary', { params: { query: { zone: deviceTimeZone(), weeks } } })),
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

export function useMeal(id: string | undefined) {
  return useQuery({
    queryKey: ['meals', 'one', id],
    enabled: !!id,
    queryFn: () => unwrap(api.GET('/api/v1/meals/{id}', { params: { path: { id: id! } } })),
  });
}
