import { createContext, useCallback, useContext, useRef, useState, type PropsWithChildren } from 'react';

import { Dialog } from './dialog';

type Ask = (title: string, message: string, action: string, options?: { danger?: boolean }) => Promise<boolean>;

const ConfirmContext = createContext<Ask>(() => Promise.resolve(false));

/** Provedor do diálogo de confirmação do protótipo (`ask`): uma pergunta por vez, respondida por promessa. */
export function ConfirmProvider({ children }: PropsWithChildren) {
  const [request, setRequest] = useState<{ title: string; message: string; action: string; danger?: boolean } | null>(null);
  const resolver = useRef<((ok: boolean) => void) | undefined>(undefined);
  const ask = useCallback<Ask>((title, message, action, options) => {
    resolver.current?.(false);
    setRequest({ title, message, action, danger: options?.danger });
    return new Promise<boolean>((resolve) => {
      resolver.current = resolve;
    });
  }, []);
  const answer = (ok: boolean) => {
    resolver.current?.(ok);
    resolver.current = undefined;
    setRequest(null);
  };
  return (
    <ConfirmContext.Provider value={ask}>
      {children}
      <Dialog
        visible={!!request}
        title={request?.title ?? ''}
        message={request?.message ?? ''}
        action={request?.action ?? ''}
        danger={request?.danger}
        onConfirm={() => answer(true)}
        onCancel={() => answer(false)}
      />
    </ConfirmContext.Provider>
  );
}

/** `await confirm('Excluir sessão?', 'Texto', 'Excluir', { danger: true })` → `true` se confirmou. */
export function useConfirm() {
  return useContext(ConfirmContext);
}
