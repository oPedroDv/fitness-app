import { createContext, useCallback, useContext, useEffect, useMemo, useState, type PropsWithChildren } from 'react';
import { useColorScheme } from 'react-native';

import { readAppearance, writeAppearance, type Appearance } from '@/lib/preferences';

/**
 * Tokens da direção visual B (docs/design/handoff-direcao-b/theme.ts). Fonte: Figtree, carregada no layout raiz.
 */
export const palette = {
  light: {
    bg: '#F7F4EE',
    surface: '#FFFFFF',
    surface2: '#EFEBE3',
    line: '#E3DDD1',
    track: '#EBE6DC',
    text: '#1D2625',
    muted: '#566361',
    accent: '#0F7A74',
    onAccent: '#FFFFFF',
    accentInk: '#0D6F69',
    accent2: '#D0553B',
    danger: '#B3261E',
    scrim: 'rgba(0,0,0,0.5)',
  },
  dark: {
    bg: '#111918',
    surface: '#182322',
    surface2: '#21302E',
    line: '#2B3C3A',
    track: '#2B3C3A',
    text: '#E8EFED',
    muted: '#9FB2AF',
    accent: '#4FC4BB',
    onAccent: '#0A1615',
    accentInk: '#62D3CA',
    accent2: '#FF8F78',
    danger: '#FF8A7A',
    scrim: 'rgba(0,0,0,0.5)',
  },
};

export type Colors = (typeof palette)['light'];
export type ColorName = keyof Colors;

export const radius = { card: 24, control: 16, checkbox: 8, chip: 999, sheet: 24, bar: 3 } as const;
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24 } as const;

export const font = {
  regular: 'Figtree_400Regular',
  medium: 'Figtree_500Medium',
  semibold: 'Figtree_600SemiBold',
  bold: 'Figtree_700Bold',
  extrabold: 'Figtree_800ExtraBold',
} as const;
export type Weight = keyof typeof font;

export const type = {
  display: { fontFamily: font.extrabold, fontSize: 40, lineHeight: 42, letterSpacing: -0.8 },
  h1: { fontFamily: font.extrabold, fontSize: 30, lineHeight: 32, letterSpacing: -0.6 },
  h1Auth: { fontFamily: font.extrabold, fontSize: 34, lineHeight: 36, letterSpacing: -0.7 },
  total: { fontFamily: font.extrabold, fontSize: 36, lineHeight: 38, letterSpacing: -0.7 },
  stat: { fontFamily: font.extrabold, fontSize: 26, lineHeight: 29 },
  timer: { fontFamily: font.extrabold, fontSize: 30, lineHeight: 32 },
  h2: { fontFamily: font.extrabold, fontSize: 19, lineHeight: 23, letterSpacing: -0.4 },
  sheetTitle: { fontFamily: font.extrabold, fontSize: 22, lineHeight: 26, letterSpacing: -0.4 },
  cardTitle: { fontFamily: font.extrabold, fontSize: 21, lineHeight: 24, letterSpacing: -0.4 },
  body: { fontFamily: font.regular, fontSize: 16, lineHeight: 23 },
  bodySm: { fontFamily: font.regular, fontSize: 15, lineHeight: 21 },
  small: { fontFamily: font.regular, fontSize: 13, lineHeight: 17 },
  label: { fontFamily: font.semibold, fontSize: 13, lineHeight: 17 },
  eyebrow: { fontFamily: font.semibold, fontSize: 12, lineHeight: 16 },
  button: { fontFamily: font.bold, fontSize: 16, lineHeight: 20 },
  setInput: { fontFamily: font.semibold, fontSize: 18, lineHeight: 22 },
  tab: { fontFamily: font.medium, fontSize: 12, lineHeight: 16 },
} as const;
export type TypeName = keyof typeof type;

export const size = {
  hitMin: 44,
  button: { sm: 48, md: 52, lg: 56 },
  input: 50,
  setInput: 46,
  setCheck: 48,
  stepper: 44,
  tabBar: 60,
  progressBar: 6,
} as const;

type ThemeValue = {
  colors: Colors;
  scheme: 'light' | 'dark';
  appearance: Appearance;
  setAppearance: (value: Appearance) => void;
};

const ThemeContext = createContext<ThemeValue | null>(null);

/** Tema claro/escuro: escuro no primeiro uso; depois, a escolha do usuário em Conta › Aparência (guardada no aparelho). */
export function ThemeProvider({ children }: PropsWithChildren) {
  const system = useColorScheme();
  const [appearance, setState] = useState<Appearance>('dark');
  useEffect(() => {
    readAppearance().then(setState);
  }, []);
  const setAppearance = useCallback((value: Appearance) => {
    setState(value);
    writeAppearance(value);
  }, []);
  const scheme = appearance === 'system' ? (system === 'dark' ? 'dark' : 'light') : appearance;
  const value = useMemo(
    () => ({ colors: palette[scheme], scheme, appearance, setAppearance }),
    [scheme, appearance, setAppearance],
  );
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeValue {
  const value = useContext(ThemeContext);
  // Fora do provider (testes de componente isolado): tema claro.
  return value ?? { colors: palette.light, scheme: 'light', appearance: 'system', setAppearance: () => {} };
}

export function useColors(): Colors {
  return useTheme().colors;
}
