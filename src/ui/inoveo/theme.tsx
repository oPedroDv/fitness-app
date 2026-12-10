import { createContext, useContext, type PropsWithChildren } from 'react';

import { useTheme } from '../theme';
import { colors, type Scheme } from './tokens';

const SchemeOverride = createContext<Scheme | null>(null);

/** Força um tema num trecho da árvore (página de componentes mostra os dois lado a lado). */
export function DSScheme({ scheme, children }: PropsWithChildren<{ scheme: Scheme }>) {
  return <SchemeOverride.Provider value={scheme}>{children}</SchemeOverride.Provider>;
}

/** Cores do design INOVEO no tema atual (Conta › Aparência), ou no tema forçado por `DSScheme`. */
export function useDS() {
  const override = useContext(SchemeOverride);
  const { scheme } = useTheme();
  const current = override ?? scheme;
  return { c: colors[current], scheme: current };
}
