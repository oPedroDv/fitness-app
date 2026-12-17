import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { api } from '@/api/client';
import { unwrap } from '@/api/errors';
import type { OnboardingInput } from '@/api/types';

/** Onboarding da conta (ADR 0024): concluído ou não e, se concluído, as respostas. */
export function useOnboarding() {
  return useQuery({ queryKey: ['onboarding'], queryFn: () => unwrap(api.GET('/api/v1/onboarding')) });
}

/** Envio único no fim (ou a edição em Conta): grava perfil, respostas e triagem numa transação. */
export function useSaveOnboarding() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: OnboardingInput) => unwrap(api.PUT('/api/v1/onboarding', { body })),
    onSuccess: async (saved) => {
      client.setQueryData(['onboarding'], saved);
      await Promise.all([
        client.invalidateQueries({ queryKey: ['profile'] }),
        client.invalidateQueries({ queryKey: ['workout-suggestion'] }),
      ]);
    },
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
