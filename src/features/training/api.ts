import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { api } from '@/api/client';
import type { operations } from '@/api/schema';
import { unwrap } from '@/api/errors';
import type { PlanInput, RecordingType, SetInput } from '@/api/types';
import { deviceTimeZone } from '@/lib/format';

// ---------- Exercícios

export type MuscleGroup = NonNullable<NonNullable<operations['search']['parameters']['query']>['muscleGroup']>;

/** Catálogo (UC-TR-01/02): busca por nome e, opcionalmente, por grupo muscular. */
export function useExerciseSearch(q: string, muscleGroup?: MuscleGroup) {
  return useQuery({
    queryKey: ['exercises', q, muscleGroup],
    queryFn: () =>
      unwrap(api.GET('/api/v1/exercises', { params: { query: { q: q || undefined, muscleGroup, size: 50 } } })),
  });
}

export function useExercise(id: string) {
  return useQuery({
    queryKey: ['exercise', id],
    queryFn: () => unwrap(api.GET('/api/v1/exercises/{id}', { params: { path: { id } } })),
  });
}

/** UC-TR-15: a última vez de cada exercício (sessão concluída mais recente com séries dele). */
export function useLastPerformances(exerciseIds: string[]) {
  const ids = [...new Set(exerciseIds)].sort();
  return useQuery({
    queryKey: ['last-performance', ids],
    enabled: ids.length > 0,
    queryFn: () =>
      unwrap(api.GET('/api/v1/sessions/last-performances', { params: { query: { exerciseIds: ids } } })),
  });
}

/** UC-TR-16: evolução e recorde pessoal de um exercício em todo o histórico. */
export function useExerciseEvolution(id: string) {
  return useQuery({
    queryKey: ['exercise-evolution', id],
    queryFn: () => unwrap(api.GET('/api/v1/exercises/{id}/evolution', { params: { path: { id } } })),
  });
}

export function useCreateCustomExercise() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: { name: string; recordingType: RecordingType }) =>
      unwrap(api.POST('/api/v1/exercises', { body })),
    onSuccess: () => client.invalidateQueries({ queryKey: ['exercises'] }),
  });
}

// ---------- Planos

export function usePlans() {
  return useQuery({
    queryKey: ['plans'],
    queryFn: () => unwrap(api.GET('/api/v1/plans', { params: { query: { status: ['ACTIVE'], size: 100 } } })),
  });
}

export function usePlan(id: string | undefined) {
  return useQuery({
    queryKey: ['plan', id],
    enabled: !!id,
    queryFn: () => unwrap(api.GET('/api/v1/plans/{id}', { params: { path: { id: id! } } })),
  });
}

function useInvalidatePlans() {
  const client = useQueryClient();
  return () =>
    Promise.all([
      client.invalidateQueries({ queryKey: ['plans'] }),
      client.invalidateQueries({ queryKey: ['plan'] }),
      // O resumo semanal usa o plano de referência e o próximo treino.
      client.invalidateQueries({ queryKey: ['sessions', 'weekly-summary'] }),
    ]);
}

export function useSavePlan(id: string | undefined) {
  const invalidate = useInvalidatePlans();
  return useMutation({
    mutationFn: (body: PlanInput) =>
      id
        ? unwrap(api.PUT('/api/v1/plans/{id}', { params: { path: { id } }, body }))
        : unwrap(api.POST('/api/v1/plans', { body })),
    onSuccess: invalidate,
  });
}

export function useArchivePlan() {
  const invalidate = useInvalidatePlans();
  return useMutation({
    mutationFn: (id: string) => unwrap(api.POST('/api/v1/plans/{id}/archive', { params: { path: { id } } })),
    onSuccess: invalidate,
  });
}

/** Exclui um plano nunca usado em sessão (T-10); os usados são arquivados. */
export function useDeletePlan() {
  const invalidate = useInvalidatePlans();
  return useMutation({
    mutationFn: (id: string) => unwrap(api.DELETE('/api/v1/plans/{id}', { params: { path: { id } } })),
    onSuccess: invalidate,
  });
}

// ---------- Sessões

export function useCurrentSession() {
  return useQuery({
    queryKey: ['session', 'current'],
    // 204 = nenhuma sessão em andamento
    queryFn: async () => (await unwrap(api.GET('/api/v1/sessions/current'))) ?? null,
  });
}

/** Resumo semanal do Início (UC-TR-24): 6 semanas, plano de referência e próximo treino. Invalidado com `['sessions']`. */
export function useWeeklySummary(weeks?: number) {
  return useQuery({
    queryKey: ['sessions', 'weekly-summary', weeks ?? 'default'],
    queryFn: () =>
      unwrap(api.GET('/api/v1/sessions/weekly-summary', { params: { query: { zone: deviceTimeZone(), weeks } } })),
  });
}

/** UC-TR-25: totais das sessões concluídas entre duas datas (inclusive), no fuso do aparelho. */
export function usePeriodTotals(from: string, to: string) {
  return useQuery({
    queryKey: ['sessions', 'totals', from, to],
    queryFn: () => unwrap(api.GET('/api/v1/sessions/totals', { params: { query: { from, to, zone: deviceTimeZone() } } })),
  });
}

export function useSession(id: string) {
  return useQuery({
    queryKey: ['session', id],
    queryFn: () => unwrap(api.GET('/api/v1/sessions/{id}', { params: { path: { id } } })),
  });
}

export function useSessionHistory() {
  return useQuery({
    queryKey: ['sessions'],
    queryFn: () => unwrap(api.GET('/api/v1/sessions', { params: { query: { size: 20 } } })),
  });
}

/** Sessões que começaram num dia (data local AAAA-MM-DD), para o Diário. Invalidado com `['sessions']`. */
export function useSessionsOn(date: string) {
  return useQuery({
    queryKey: ['sessions', 'day', date],
    queryFn: () => {
      const from = new Date(`${date}T00:00:00`);
      const to = new Date(from.getTime() + 86_400_000 - 1);
      return unwrap(api.GET('/api/v1/sessions', { params: { query: { from: from.toISOString(), to: to.toISOString(), size: 10 } } }));
    },
  });
}

/** Sessões desde um dia (data local AAAA-MM-DD), para as últimas semanas na tela larga. Invalidado com `['sessions']`. */
export function useSessionsSince(date: string, enabled = true) {
  return useQuery({
    queryKey: ['sessions', 'since', date],
    enabled,
    queryFn: () =>
      unwrap(api.GET('/api/v1/sessions', { params: { query: { from: new Date(`${date}T00:00:00`).toISOString(), size: 100 } } })),
  });
}

function useInvalidateSessions() {
  const client = useQueryClient();
  return () =>
    Promise.all([
      client.invalidateQueries({ queryKey: ['session'] }),
      client.invalidateQueries({ queryKey: ['sessions'] }),
      client.invalidateQueries({ queryKey: ['plans'] }),
      client.invalidateQueries({ queryKey: ['last-performance'] }),
      client.invalidateQueries({ queryKey: ['exercise-evolution'] }),
      client.invalidateQueries({ queryKey: ['workout-suggestion'] }),
    ]);
}

export function useStartSession() {
  const invalidate = useInvalidateSessions();
  return useMutation({
    /** Livre, de um treino de um plano ou de um treino pronto (`templateId`, UC-TR-19). */
    mutationFn: (origin: { planId?: string; workoutId?: string; templateId?: string }) =>
      unwrap(api.POST('/api/v1/sessions', { body: origin })),
    onSuccess: invalidate,
  });
}

export type ExerciseEntry = { exerciseId: string; sets: SetInput[] };

export function useSaveSessionExercises(id: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: { notes?: string; exercises: ExerciseEntry[] }) =>
      unwrap(api.PUT('/api/v1/sessions/{id}/exercises', { params: { path: { id } }, body })),
    onSuccess: (session) => client.setQueryData(['session', id], session),
  });
}

export function useFinishSession(id: string) {
  const invalidate = useInvalidateSessions();
  return useMutation({
    mutationFn: () => unwrap(api.POST('/api/v1/sessions/{id}/finish', { params: { path: { id } } })),
    onSuccess: invalidate,
  });
}

/** Cancela a sessão em andamento ou exclui a concluída. */
export function useDeleteSession() {
  const invalidate = useInvalidateSessions();
  return useMutation({
    mutationFn: (id: string) => unwrap(api.DELETE('/api/v1/sessions/{id}', { params: { path: { id } } })),
    onSuccess: invalidate,
  });
}

/**
 * UC-TR-18: o treino pronto da combinação do onboarding. 409 `medical_clearance_required` enquanto a liberação não
 * for confirmada; 404 quando ainda não há treino disponível (os provisórios ficam desligados em produção).
 */
export function useWorkoutSuggestion(enabled = true) {
  return useQuery({
    queryKey: ['workout-suggestion'],
    queryFn: () => unwrap(api.GET('/api/v1/workout-templates/suggestion')),
    enabled,
  });
}

/** Catálogo inteiro numa página (até 100), para mostrar os grupos musculares de cada treino do plano. */
export function useExerciseCatalog() {
  return useQuery({
    queryKey: ['exercises', 'catalog'],
    staleTime: 10 * 60_000,
    queryFn: () => unwrap(api.GET('/api/v1/exercises', { params: { query: { size: 100 } } })),
  });
}
