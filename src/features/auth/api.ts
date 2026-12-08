import { useMutation, useQuery } from '@tanstack/react-query';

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
  /** Versões exibidas ao usuário; o servidor recusa se não forem as vigentes. */
  acceptedDocumentVersions?: Record<string, string>;
};

/** Documentos jurídicos vigentes (termos, privacidade, dados de saúde) e se o cadastro está aberto. */
export function useLegalDocuments() {
  return useQuery({ queryKey: ['legal-documents'], queryFn: () => unwrap(api.GET('/api/v1/legal-documents')) });
}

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
