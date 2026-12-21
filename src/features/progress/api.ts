import { useMutation, useQueries, useQuery, useQueryClient } from '@tanstack/react-query';

import { api } from '@/api/client';
import { unwrap } from '@/api/errors';

export function useEvolution(metricCode: string | undefined) {
  return useQuery({
    queryKey: ['evolution', metricCode],
    enabled: !!metricCode,
    queryFn: () =>
      unwrap(api.GET('/api/v1/measurements/evolution', { params: { query: { metricCode: metricCode! } } })),
  });
}

export function useMeasurements(metricCode: string | undefined) {
  return useQuery({
    queryKey: ['measurements', metricCode],
    enabled: !!metricCode,
    queryFn: () =>
      unwrap(api.GET('/api/v1/measurements', { params: { query: { metricCode, size: 50 } } })),
  });
}

/** A medição mais recente de cada métrica (Corpo): uma consulta por métrica, de um item. `null` = sem registro. */
export function useLatestMeasurements(metricCodes: string[]) {
  return useQueries({
    queries: metricCodes.map((metricCode) => ({
      queryKey: ['measurements', metricCode, 'latest'],
      queryFn: async () =>
        (await unwrap(api.GET('/api/v1/measurements', { params: { query: { metricCode, size: 1 } } }))).items?.[0] ?? null,
    })),
  });
}

/** As duas medições mais recentes de cada métrica (valor atual e a variação desde a anterior). */
export function useRecentMeasurements(metricCodes: string[]) {
  return useQueries({
    queries: metricCodes.map((metricCode) => ({
      queryKey: ['measurements', metricCode, 'recent'],
      queryFn: async () =>
        (await unwrap(api.GET('/api/v1/measurements', { params: { query: { metricCode, size: 2 } } }))).items ?? [],
    })),
  });
}

/** Medições de uma métrica num dia (data local AAAA-MM-DD), da mais recente à mais antiga. */
export function useMeasurementsOn(metricCode: string, date: string) {
  return useQuery({
    queryKey: ['measurements', metricCode, 'day', date],
    queryFn: async () => {
      const from = new Date(`${date}T00:00:00`);
      const to = new Date(from.getTime() + 86_400_000 - 1);
      return (
        (await unwrap(api.GET('/api/v1/measurements', { params: { query: { metricCode, from: from.toISOString(), to: to.toISOString(), size: 5 } } })))
          .items ?? []
      );
    },
  });
}

function useInvalidateMeasurements() {
  const client = useQueryClient();
  return () =>
    Promise.all([
      client.invalidateQueries({ queryKey: ['measurements'] }),
      client.invalidateQueries({ queryKey: ['evolution'] }),
      client.invalidateQueries({ queryKey: ['goalProgress'] }),
    ]);
}

export function useRecordMeasurement() {
  const invalidate = useInvalidateMeasurements();
  return useMutation({
    mutationFn: (body: { metricCode: string; value?: number; measuredAt?: string }) =>
      unwrap(api.POST('/api/v1/measurements', { body })),
    onSuccess: invalidate,
  });
}

export function useDeleteMeasurement() {
  const invalidate = useInvalidateMeasurements();
  return useMutation({
    mutationFn: (id: string) => unwrap(api.DELETE('/api/v1/measurements/{id}', { params: { path: { id } } })),
    onSuccess: invalidate,
  });
}
