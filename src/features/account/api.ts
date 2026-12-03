import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { api } from '@/api/client';
import { unwrap } from '@/api/errors';
import type { ProfileInput } from '@/api/types';

export function useAccount() {
  return useQuery({ queryKey: ['account'], queryFn: () => unwrap(api.GET('/api/v1/account')) });
}

export function useProfile() {
  return useQuery({ queryKey: ['profile'], queryFn: () => unwrap(api.GET('/api/v1/profile')) });
}

export function useSaveProfile() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: ProfileInput) => unwrap(api.PUT('/api/v1/profile', { body })),
    onSuccess: (profile) => client.setQueryData(['profile'], profile),
  });
}

export function useUpdateDisplayName() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (displayName: string) => unwrap(api.PATCH('/api/v1/account', { body: { displayName } })),
    onSuccess: (account) => client.setQueryData(['account'], account),
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: (body: { currentPassword: string; newPassword: string }) =>
      unwrap(api.PUT('/api/v1/account/password', { body })),
  });
}

export function useDeleteAccount() {
  return useMutation({
    mutationFn: (password: string) => unwrap(api.POST('/api/v1/account/deletion', { body: { password } })),
  });
}
