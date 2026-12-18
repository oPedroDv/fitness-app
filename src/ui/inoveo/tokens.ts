/**
 * Tokens do design INOVEO (docs/design/handoff-inoveo). Cores, tipografia, espaços e raios das tabelas 1.1 a 1.3 do
 * PLANO-DE-IMPLEMENTACAO.md; os marcados "protótipo" vêm de `Inoveo App.dc.html`, onde o plano não traz o valor.
 * Nenhuma tela usa cor ou tamanho fora daqui.
 */
export type Scheme = 'light' | 'dark';

/** Escuro "grafite" (ADR 0004 do app, 2026-12-17): fundo #141816 em vez do quase preto #090B0A. */
const dark = {
  background: { primary: '#141816', secondary: '#181D1A', input: '#181D1A', nav: 'rgba(20,24,22,0.94)' },
  surface: {
    primary: '#1A1F1C',
    elevated: '#252B27',
    sheet: '#1C2220',
    /** protótipo (Comunidade): fundo do card do desafio e dos anexos dos posts */
    highlight: '#18201B',
    attach: '#1F2522',
  },
  /**
   * Camadas sem borda (ADR 0004): card sobre o fundo e elemento dentro do card. Texto terciário não vai sobre o card
   * (4,3:1); use o secundário. Sombra só no tema claro.
   */
  layer: { card: '#1F2522', raised: '#2A312D', /** segmento ativo sobre `raised` */ top: '#3A433E', shadow: '' },
  overlay: 'rgba(0,0,0,0.6)',
  border: { subtle: 'rgba(255,255,255,0.07)', strong: 'rgba(255,255,255,0.13)', /** protótipo */ brand: 'rgba(116,208,138,0.28)' },
  text: { primary: '#EEF2EF', secondary: '#9AA39E', /** fase 7: #5E6862 → contraste 4,5:1 */ tertiary: '#77847C', onBrand: '#06140A', /** protótipo */ soft: '#CDD3CF' },
  brand: {
    primary: '#74D08A',
    secondary: '#4E9C64',
    soft: 'rgba(116,208,138,0.13)',
    /** protótipo */
    tint: 'rgba(116,208,138,0.16)',
  },
  feedback: {
    success: '#74D08A',
    warning: '#F2A541',
    error: '#F07A6B',
    /** protótipo */
    errorSoft: 'rgba(240,122,107,0.12)',
  },
  /**
   * Cor por tipo de dado (ADR 0004): ícones de categoria e seus fundos. Calorias e nutrição em energia (laranja); sono e
   * carboidratos em hidratação (azul); recordes, objetivos e gorduras em conquista (dourado).
   */
  data: {
    energy: '#F2A541',
    hydration: '#6F9FDC',
    /** protótipo */ achievement: '#F4BE45',
    training: '#74D08A',
    time: '#4FC3B9',
    body: '#B794F4',
    community: '#F28CB1',
  },
};

export type DSColors = typeof dark;

const light: DSColors = {
  background: { primary: '#F2F4F2', secondary: '#E9EDEA', input: '#F6F8F6', nav: 'rgba(255,255,255,0.94)' },
  surface: { primary: '#FFFFFF', elevated: '#E8ECE9', sheet: '#FFFFFF', /** protótipo */ highlight: '#EEF7F1', attach: '#F4F6F4' },
  layer: { card: '#FFFFFF', raised: '#E8ECE9', top: '#FFFFFF', shadow: '0px 1px 2px rgba(12,24,16,0.04), 0px 4px 14px rgba(12,24,16,0.06)' },
  overlay: 'rgba(10,20,14,0.35)',
  border: { subtle: 'rgba(12,24,16,0.08)', strong: 'rgba(12,24,16,0.14)', /** protótipo */ brand: 'rgba(30,138,67,0.24)' },
  text: { primary: '#0E1410', secondary: '#56605A', /** fase 7: #8A938E → contraste 4,5:1 */ tertiary: '#69726D', onBrand: '#06140A', /** protótipo */ soft: '#2E3631' },
  brand: { /** fase 7: #1E8A43 → contraste 4,5:1 */ primary: '#1B7A3B', secondary: '#57B070', soft: 'rgba(46,160,87,0.12)', tint: 'rgba(80,190,110,0.18)' },
  feedback: { success: '#1B7A3B', warning: '#C77A12', /** fase 7: #C8442F → contraste 4,5:1 */ error: '#C5432E', errorSoft: 'rgba(200,68,47,0.1)' },
  data: {
    energy: '#D9822B',
    hydration: '#2F6FB5',
    /** protótipo */ achievement: '#B7820A',
    training: '#1B7A3B',
    time: '#17857C',
    body: '#7B4BC4',
    community: '#C2457A',
  },
};

export const colors: Record<Scheme, DSColors> = { dark, light };

/** Iguais nos dois temas. */
export const fixed = {
  /** Botão primário: degradê vertical (plano 1.1). */
  primaryGradient: ['#93E3A9', '#62C47D'] as const,
  /** protótipo (Comunidade): chip ativo e botões Participar/Entrar, degradê horizontal */
  chipGradient: ['#8EDCA3', '#6FC787'] as const,
  /** Anel de progresso: degradê diagonal (protótipo). */
  ringGradient: ['#A6E8B7', '#4FA867'] as const,
  /** Bolinha do interruptor (protótipo). */
  knob: '#FFFFFF',
  /** Sombras (protótipo): item ativo do segmentado, interruptor, folha, diálogo e aviso. */
  shadow: 'rgba(0,0,0,1)',
  /** Barras das 6 semanas do card "Seu progresso esta semana" (protótipo, iguais nos dois temas): 4ª, 5ª e atual. */
  weekBars: [
    ['rgba(116,208,138,0.5)', 'rgba(116,208,138,0.1)'],
    ['rgba(134,214,155,0.85)', 'rgba(134,214,155,0.22)'],
    ['#9BE7B0', '#5DB876'],
  ] as const,
};

/** Geist por peso (Expo carrega um arquivo por peso). */
export const fontFamily = {
  400: 'Geist_400Regular',
  500: 'Geist_500Medium',
  600: 'Geist_600SemiBold',
  700: 'Geist_700Bold',
  800: 'Geist_800ExtraBold',
} as const;
export type FontWeight = keyof typeof fontFamily;

const t = (fontSize: number, weight: FontWeight, extra: { letterSpacing?: number; lineHeight?: number } = {}) => ({
  fontFamily: fontFamily[weight],
  fontSize,
  ...extra,
});

/** Tipografia: os 9 papéis da hierarquia (ADR 0004). As telas usam só eles. */
export const type = {
  pageTitle: t(32, 800, { letterSpacing: 32 * -0.03, lineHeight: 38 }),
  greeting: t(31, 700, { letterSpacing: 31 * -0.025, lineHeight: 35 }),
  sectionTitle: t(20, 700, { letterSpacing: 20 * -0.01, lineHeight: 26 }),
  cardTitle: t(17, 600, { lineHeight: 22 }),
  numberLarge: t(40, 700, { letterSpacing: 40 * -0.02, lineHeight: 44 }),
  numberMedium: t(22, 700, { letterSpacing: 22 * -0.01, lineHeight: 26 }),
  text: t(15, 400, { lineHeight: 22 }),
  meta: t(13, 500, { lineHeight: 18 }),
  overline: { ...t(12, 600, { letterSpacing: 12 * 0.06, lineHeight: 16 }), textTransform: 'uppercase' as const },
} as const;
export type TypeName = keyof typeof type;

/** Escala de espaço da hierarquia (ADR 0004): 4 · 8 · 12 · 16 · 24 · 32. */
export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

/** Onde cada espaço entra (ADR 0004). */
export const layout = {
  /** Margem lateral das telas. */
  screenMargin: 20,
  /** Entre seções da tela (cada uma com título). */
  sectionGap: 32,
  /** Entre cards do mesmo grupo e entre o título da seção e o conteúdo. */
  groupGap: 12,
  /** Espaço interno do card padrão. */
  cardPadding: 16,
  /** Espaço interno do card de destaque. */
  heroPadding: 20,
  /** Linha de lista: vertical × horizontal. */
  rowPaddingV: 12,
  rowPaddingH: 16,
} as const;


/** Raios (ADR 0004): `control`, `card`, `sheet` e `pill`. */
export const radius = {
  /** Controles: campos, segmentados, botões quadrados. */
  control: 14,
  card: 20,
  sheet: 30,
  pill: 999,
} as const;

/** Área de toque mínima (plano 1.3) e estados (plano 1.5). */
export const touch = { min: 44 } as const;
export const state = { pressedScale: 0.98, disabledOpacity: 0.4 } as const;

/** Cor `#RRGGBB` com transparência (0 a 1), para o fundo dos ícones de categoria (ADR 0004). */
export function alpha(hex: string, opacity: number): string {
  return `${hex}${Math.round(opacity * 255)
    .toString(16)
    .padStart(2, '0')}`;
}
