import { useMutation } from '@tanstack/react-query';

import { api } from '@/api/client';
import { unwrap } from '@/api/errors';
import { useSession } from '@/auth/session';

export function useLogin() {
  const { signIn } = useSession();
  return useMutation({
    mutationFn: (body: { email: string; password: string }) => unwrap(api.POST('/api/v1/auth/login', { body })),
    onSuccess: (token) => token.accessToken && signIn(token.accessToken),
  });
}

export type RegisterInput = {
  displayName: string;
  email: string;
  password: string;
  acceptTerms: boolean;
  acceptHealthDataConsent: boolean;
};

export function useRegister() {
  const { signIn } = useSession();
  return useMutation({
    mutationFn: (body: RegisterInput) => unwrap(api.POST('/api/v1/auth/register', { body })),
    onSuccess: (token) => token.accessToken && signIn(token.accessToken),
  });
}

/** UC-ID-06: a resposta é sempre a mesma, exista ou não a conta (RN-ID-05). */
export function usePasswordRecovery() {
  return useMutation({
    mutationFn: (email: string) => unwrap(api.POST('/api/v1/auth/password-recovery', { body: { email } })),
  });
}

export function usePasswordReset() {
  return useMutation({
    mutationFn: (body: { token: string; newPassword: string }) => unwrap(api.POST('/api/v1/auth/password-reset', { body })),
  });
}
