import { createContext, useCallback, useContext, useEffect, useRef, useState, type PropsWithChildren } from 'react';
import { View } from 'react-native';

import { Toast } from './inoveo/toast';

const ToastContext = createContext<(message: string) => void>(() => {});

/** Aviso curto de confirmação ("Plano salvo") no visual INOVEO (`Toast`), acima da barra; some em 2,4 s. */
export function ToastProvider({ children }: PropsWithChildren) {
  const [message, setMessage] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const show = useCallback((text: string) => {
    clearTimeout(timer.current);
    setMessage(text);
    timer.current = setTimeout(() => setMessage(null), 2400);
  }, []);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <ToastContext.Provider value={show}>
      {children}
      {message ? (
        <View pointerEvents="none" style={{ position: 'absolute', left: 20, right: 20, bottom: 100, alignItems: 'center' }}>
          <Toast message={message} />
        </View>
      ) : null}
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
