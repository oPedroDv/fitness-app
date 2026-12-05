// SaaS Fitness — Direção B "Claro e equilibrado". Tokens extraídos do protótipo HTML.
// Fontes (Expo): npx expo install @expo-google-fonts/figtree expo-font
//   Figtree_400Regular, Figtree_500Medium, Figtree_600SemiBold, Figtree_700Bold, Figtree_800ExtraBold

export const palette = {
  light: {
    bg: '#F7F4EE',        // fundo da tela (off-white)
    surface: '#FFFFFF',   // cards, inputs
    surface2: '#EFEBE3',  // botão secundário, input de série concluída
    line: '#E3DDD1',      // bordas e divisórias
    track: '#EBE6DC',     // trilho de barras de progresso / switch off
    text: '#1D2625',
    muted: '#566361',     // texto secundário (≥ 4,5:1 sobre bg e surface)
    accent: '#0F7A74',    // botão primário, chip selecionado, aba ativa
    onAccent: '#FFFFFF',
    accentInk: '#0D6F69', // links, gráfico, barras de progresso
    accent2: '#D0553B',   // coral: apenas sinal pontual (sessão em andamento)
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
} as const;

export const radius = { card: 24, control: 16, checkbox: 8, chip: 999, sheet: 24, bar: 3 } as const;

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24 } as const;
// Padding horizontal das telas de abas: 20. Formulários de auth: 24. Sessão/editor: 16.
// Gap vertical entre blocos da tela: 20–24. Gap dentro de cards: 6–12.

export const font = {
  regular: 'Figtree_400Regular',
  medium: 'Figtree_500Medium',
  semibold: 'Figtree_600SemiBold',
  bold: 'Figtree_700Bold',
  extrabold: 'Figtree_800ExtraBold',
} as const;

// size / lineHeight em px. Títulos: letterSpacing -0.02em (≈ -0.6 em 30px).
export const type = {
  display:   { fontFamily: font.extrabold, fontSize: 40, lineHeight: 40, letterSpacing: -0.8 }, // valor da medição
  h1:        { fontFamily: font.extrabold, fontSize: 30, lineHeight: 32, letterSpacing: -0.6 },
  h1Auth:    { fontFamily: font.extrabold, fontSize: 34, lineHeight: 35, letterSpacing: -0.7 },
  total:     { fontFamily: font.extrabold, fontSize: 36, lineHeight: 36, letterSpacing: -0.7 }, // kcal do dia
  stat:      { fontFamily: font.extrabold, fontSize: 26, lineHeight: 29 },                     // cards do resumo
  timer:     { fontFamily: font.extrabold, fontSize: 30, lineHeight: 30 },
  h2:        { fontFamily: font.extrabold, fontSize: 19, lineHeight: 23, letterSpacing: -0.4 },
  cardTitle: { fontFamily: font.extrabold, fontSize: 21, lineHeight: 24, letterSpacing: -0.4 },
  body:      { fontFamily: font.regular,   fontSize: 16, lineHeight: 23 },
  bodySm:    { fontFamily: font.regular,   fontSize: 15, lineHeight: 21 },
  label:     { fontFamily: font.semibold,  fontSize: 13, lineHeight: 17 },
  eyebrow:   { fontFamily: font.semibold,  fontSize: 12, lineHeight: 16 },
  button:    { fontFamily: font.bold,      fontSize: 16, lineHeight: 20 },
  setInput:  { fontFamily: font.semibold,  fontSize: 18, lineHeight: 22 },
  tab:       { fontFamily: font.medium,    fontSize: 12, lineHeight: 16 }, // ativa: bold
} as const;
// Todos os números: fontVariant: ['tabular-nums'].

export const size = {
  hitMin: 44,
  buttonPrimary: 52, buttonPrimaryLarge: 56, buttonCard: 48,
  input: 50, setInput: 46, setCheck: 48, stepper: 44,
  tabBar: 60, tabIndicator: { w: 22, h: 4 },
  switch: { w: 52, h: 32, knob: 26 },
  progressBar: 6,
} as const;
