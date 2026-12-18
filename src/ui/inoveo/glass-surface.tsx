import { GlassView, isGlassEffectAPIAvailable, isLiquidGlassAvailable, type GlassEffectStyleConfig } from 'expo-glass-effect';
import { createContext, useContext, useMemo, useState, useSyncExternalStore, type PropsWithChildren } from 'react';
import { AccessibilityInfo, Platform, View, type ColorValue, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';

import { useDS } from './theme';

/**
 * Efeito de vidro (Liquid Glass) exclusivo do iPhone (pedido do responsável, 2026-12-18). Fora do iOS com Liquid Glass,
 * ou com "Reduzir transparência" ligado, nada muda: cada elemento continua com o visual de hoje (`fallbackStyle`).
 */

/** Condições de plataforma, calculadas uma vez ao carregar o módulo (fora do render). */
const PLATFORM_GLASS = (() => {
  if (Platform.OS !== 'ios') return false;
  try {
    return isLiquidGlassAvailable() && isGlassEffectAPIAvailable();
  } catch {
    return false;
  }
})();

/** "Reduzir transparência": até o sistema responder, sem vidro. Escutado só no iOS com Liquid Glass. */
let reduceTransparency = true;
const listeners = new Set<() => void>();
const setReduceTransparency = (value: boolean) => {
  reduceTransparency = value;
  listeners.forEach((listener) => listener());
};
if (PLATFORM_GLASS) {
  AccessibilityInfo.isReduceTransparencyEnabled().then(setReduceTransparency, () => setReduceTransparency(true));
  AccessibilityInfo.addEventListener('reduceTransparencyChanged', setReduceTransparency);
}
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};
const subscribeNone = () => () => undefined;
const glassSnapshot = () => !reduceTransparency;
const noGlass = () => false;

/** `true` só no iOS com Liquid Glass e com "Reduzir transparência" desligado. */
export function useGlassEnabled(): boolean {
  return useSyncExternalStore(PLATFORM_GLASS ? subscribe : subscribeNone, PLATFORM_GLASS ? glassSnapshot : noGlass);
}

/** Entrada e saída do vidro animadas pelo próprio efeito (nunca por opacidade). */
const GLASS_STYLE: GlassEffectStyleConfig = { style: 'regular', animate: true };

/**
 * Superfície de vidro. `style` vale nos dois casos (layout); `fallbackStyle` é o visual atual do elemento (fundo sólido,
 * borda), usado só sem vidro, então fora do iPhone o elemento fica idêntico ao de hoje. `interactive` nos botões.
 */
export function GlassSurface({
  children,
  style,
  fallbackStyle,
  interactive,
  tintColor,
  ...rest
}: ViewProps & { fallbackStyle?: StyleProp<ViewStyle>; interactive?: boolean; tintColor?: ColorValue }) {
  const glass = useGlassEnabled();
  const { scheme } = useDS();
  if (!glass) {
    return (
      <View {...rest} style={[style, fallbackStyle]}>
        {children}
      </View>
    );
  }
  return (
    <GlassView {...rest} style={style} glassEffectStyle={GLASS_STYLE} isInteractive={interactive} tintColor={tintColor} colorScheme={scheme}>
      {children}
    </GlassView>
  );
}

/**
 * Altura da barra de abas quando ela flutua sobre o conteúdo (só com vidro), para as telas das abas reservarem o espaço
 * no fim da rolagem.
 */
const TabInset = createContext<{ height: number; setHeight: (height: number) => void }>({ height: 0, setHeight: () => undefined });

export function GlassTabInsetProvider({ children }: PropsWithChildren) {
  const [height, setHeight] = useState(0);
  const value = useMemo(() => ({ height, setHeight }), [height]);
  return <TabInset.Provider value={value}>{children}</TabInset.Provider>;
}

export function useGlassTabInset() {
  return useContext(TabInset);
}
