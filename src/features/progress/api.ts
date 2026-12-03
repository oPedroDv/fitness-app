import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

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
