import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { api } from '@/api/client';
import { unwrap } from '@/api/errors';
import type { GoalInput } from '@/api/types';

type GoalStatus = 'ACTIVE' | 'COMPLETED' | 'ABANDONED';

export function useGoals(status: GoalStatus[]) {
  return useQuery({
    queryKey: ['goals', status],
    queryFn: () => unwrap(api.GET('/api/v1/goals', { params: { query: { status, size: 100 } } })),
  });
}

export function useGoal(id: string) {
  return useQuery({
    queryKey: ['goal', id],
    enabled: !!id,
    queryFn: () => unwrap(api.GET('/api/v1/goals/{id}', { params: { path: { id } } })),
  });
}

export function useGoalProgress(id: string, enabled = true) {
  return useQuery({
    queryKey: ['goalProgress', id],
    enabled,
    queryFn: () => unwrap(api.GET('/api/v1/goals/{id}/progress', { params: { path: { id } } })),
  });
}

export function useMetrics() {
  return useQuery({
    queryKey: ['metrics'],
    staleTime: Infinity,
    queryFn: () => unwrap(api.GET('/api/v1/metrics')),
  });
}

function useInvalidateGoals() {
  const client = useQueryClient();
  return () =>
    Promise.all([
      client.invalidateQueries({ queryKey: ['goals'] }),
      client.invalidateQueries({ queryKey: ['goal'] }),
      client.invalidateQueries({ queryKey: ['goalProgress'] }),
    ]);
}

export function useCreateGoal() {
  const invalidate = useInvalidateGoals();
  return useMutation({
    mutationFn: (body: GoalInput) => unwrap(api.POST('/api/v1/goals', { body })),
    onSuccess: invalidate,
  });
}

export function useUpdateGoal(id: string) {
  const invalidate = useInvalidateGoals();
  return useMutation({
    mutationFn: (body: GoalInput) => unwrap(api.PUT('/api/v1/goals/{id}', { params: { path: { id } }, body })),
    onSuccess: invalidate,
  });
}

export function useCloseGoal(id: string) {
  const invalidate = useInvalidateGoals();
  return useMutation({
    mutationFn: (action: 'complete' | 'abandon') =>
      action === 'complete'
        ? unwrap(api.POST('/api/v1/goals/{id}/complete', { params: { path: { id } } }))
        : unwrap(api.POST('/api/v1/goals/{id}/abandon', { params: { path: { id } } })),
    onSuccess: invalidate,
  });
}
