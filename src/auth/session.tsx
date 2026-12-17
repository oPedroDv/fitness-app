import { useQueryClient } from '@tanstack/react-query';
import { createContext, use, useCallback, useEffect, useMemo, useRef, useState, type PropsWithChildren } from 'react';

import { api, configureAuth } from '@/api/client';
import { clearUserDrafts } from '@/lib/user-draft';

import { readToken, writeToken } from './token-storage';

type Session = {
  token: string | null;
  isLoading: boolean;
  signIn: (token: string) => void;
  /** Encerra a sessão; com `revoke`, também invalida o token no servidor (logout). */
  signOut: (options?: { revoke?: boolean }) => void;
};

const SessionContext = createContext<Session | null>(null);

export function useSession(): Session {
  const value = use(SessionContext);
  if (!value) throw new Error('useSession precisa estar dentro de <SessionProvider>');
  return value;
}

export function SessionProvider({ children }: PropsWithChildren) {
  const queryClient = useQueryClient();
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setLoading] = useState(true);
  const tokenRef = useRef<string | null>(null);

  const signOut = useCallback(
    (options?: { revoke?: boolean }) => {
      const current = tokenRef.current;
      if (options?.revoke && current) {
        // Token enviado explicitamente: a configuração global é limpa logo abaixo, antes da requisição sair.
        api.POST('/api/v1/auth/logout', { headers: { Authorization: `Bearer ${current}` } }).catch(() => undefined);
      }
      tokenRef.current = null;
      setToken(null);
      configureAuth(null, null);
      void writeToken(null);
      void clearUserDrafts();
      queryClient.clear();
    },
    [queryClient],
  );

  const signIn = useCallback(
    (newToken: string) => {
      queryClient.clear();
      configureAuth(newToken, () => signOut());
      tokenRef.current = newToken;
      setToken(newToken);
      void writeToken(newToken);
    },
    [queryClient, signOut],
  );

  useEffect(() => {
    let active = true;
    readToken()
      .then((stored) => {
        if (!active) return;
        if (stored) {
          configureAuth(stored, () => signOut());
          tokenRef.current = stored;
          setToken(stored);
        }
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [signOut]);

  const value = useMemo(() => ({ token, isLoading, signIn, signOut }), [token, isLoading, signIn, signOut]);
  return <SessionContext value={value}>{children}</SessionContext>;
}
