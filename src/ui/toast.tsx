import { createContext, useCallback, useContext, useEffect, useRef, useState, type PropsWithChildren } from 'react';
import { Animated, Easing } from 'react-native';

import { Toast } from './inoveo/toast';

const ToastContext = createContext<(message: string) => void>(() => {});

/** Aviso curto de confirmação ("Plano salvo") no visual INOVEO (`Toast`), acima da barra; entra e sai em 0,2 s (sobe e aparece), fica 2,4 s. */
export function ToastProvider({ children }: PropsWithChildren) {
  const [message, setMessage] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [shown] = useState(() => new Animated.Value(0));
  const show = useCallback(
    (text: string) => {
      clearTimeout(timer.current);
      setMessage(text);
      shown.setValue(0);
      Animated.timing(shown, { toValue: 1, duration: 200, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
      timer.current = setTimeout(
        () => Animated.timing(shown, { toValue: 0, duration: 200, useNativeDriver: true }).start(() => setMessage(null)),
        2400,
      );
    },
    [shown],
  );
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <ToastContext.Provider value={show}>
      {children}
      {message ? (
        <Animated.View
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: 20,
            right: 20,
            bottom: 100,
            alignItems: 'center',
            opacity: shown,
            transform: [{ translateY: shown.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }],
          }}>
          <Toast message={message} />
        </Animated.View>
      ) : null}
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
