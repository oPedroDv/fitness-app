import { createContext, useCallback, useContext, useEffect, useRef, useState, type PropsWithChildren } from 'react';
import { View } from 'react-native';

import { T } from './text';
import { radius, useColors } from './theme';

const ToastContext = createContext<(message: string) => void>(() => {});

/** Aviso curto de confirmação ("Plano salvo"): fundo text, texto bg, some em 2,4 s. */
export function ToastProvider({ children }: PropsWithChildren) {
  const c = useColors();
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
        <View
          pointerEvents="none"
          accessible
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
          style={{
            position: 'absolute',
            left: 20,
            right: 20,
            bottom: 100,
            backgroundColor: c.text,
            borderRadius: radius.control,
            paddingVertical: 14,
            paddingHorizontal: 16,
          }}>
          <T variant="bodySm" weight="semibold" align="center" style={{ color: c.bg }}>
            {message}
          </T>
        </View>
      ) : null}
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
