/**
 * Tokens do design INOVEO (docs/design/handoff-inoveo). Cores, tipografia, espaços e raios das tabelas 1.1 a 1.3 do
 * PLANO-DE-IMPLEMENTACAO.md; os marcados "protótipo" vêm de `Inoveo App.dc.html`, onde o plano não traz o valor.
 * Nenhuma tela usa cor ou tamanho fora daqui.
 */
export type Scheme = 'light' | 'dark';

const dark = {
  background: { primary: '#090B0A', secondary: '#0E1210', input: '#0E1210', nav: 'rgba(11,14,12,0.94)' },
  surface: {
    primary: '#121614',
    elevated: '#1C211E',
    sheet: '#151A17',
    /** protótipo (Comunidade): fundo do card do desafio e dos anexos dos posts */
    highlight: '#101713',
    attach: '#171C19',
  },
  overlay: 'rgba(0,0,0,0.6)',
  border: { subtle: 'rgba(255,255,255,0.07)', strong: 'rgba(255,255,255,0.13)', /** protótipo */ brand: 'rgba(116,208,138,0.28)' },
  text: { primary: '#EEF2EF', secondary: '#8F9993', /** fase 7: #5E6862 → contraste 4,5:1 */ tertiary: '#77847C', onBrand: '#06140A', /** protótipo */ soft: '#CDD3CF' },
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
  data: { energy: '#F2A541', hydration: '#6F9FDC', /** protótipo */ achievement: '#F4BE45' },
};

export type DSColors = typeof dark;

const light: DSColors = {
  background: { primary: '#F2F4F2', secondary: '#E9EDEA', input: '#F6F8F6', nav: 'rgba(255,255,255,0.94)' },
  surface: { primary: '#FFFFFF', elevated: '#E8ECE9', sheet: '#FFFFFF', /** protótipo */ highlight: '#EEF7F1', attach: '#F4F6F4' },
  overlay: 'rgba(10,20,14,0.35)',
  border: { subtle: 'rgba(12,24,16,0.08)', strong: 'rgba(12,24,16,0.14)', /** protótipo */ brand: 'rgba(30,138,67,0.24)' },
  text: { primary: '#0E1410', secondary: '#56605A', /** fase 7: #8A938E → contraste 4,5:1 */ tertiary: '#69726D', onBrand: '#06140A', /** protótipo */ soft: '#2E3631' },
  brand: { /** fase 7: #1E8A43 → contraste 4,5:1 */ primary: '#1B7A3B', secondary: '#57B070', soft: 'rgba(46,160,87,0.12)', tint: 'rgba(80,190,110,0.18)' },
  feedback: { success: '#1B7A3B', warning: '#C77A12', /** fase 7: #C8442F → contraste 4,5:1 */ error: '#C5432E', errorSoft: 'rgba(200,68,47,0.1)' },
  data: { energy: '#D9822B', hydration: '#2F6FB5', /** protótipo */ achievement: '#B7820A' },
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

/** Tipografia (plano 1.2). Onde o plano dá uma faixa, ficam as duas pontas. */
export const type = {
  display: t(31, 700, { letterSpacing: 31 * -0.025, lineHeight: 35 }),
  titlePage: t(32, 800, { letterSpacing: 32 * -0.03, lineHeight: 38 }),
  numberHero: t(42, 700, { letterSpacing: 42 * -0.02 }),
  numberHeroSm: t(38, 700, { letterSpacing: 38 * -0.02 }),
  titleCard: t(17, 600),
  numberCard: t(23, 700),
  numberCardSm: t(18, 700),
  body: t(15, 500, { lineHeight: 22 }),
  label: t(13, 600),
  caption: t(12, 500),
  captionSm: t(11, 500),
} as const;
export type TypeName = keyof typeof type;

/** Espaçamento (plano 1.3). Margem lateral das telas: 18–20. */
export const space = [4, 8, 10, 12, 14, 16, 18, 20, 24] as const;
export const screenPadding = 20;

/** Raios (plano 1.3). */
export const radius = {
  fieldSm: 10,
  field: 14,
  cardSm: 18,
  card: 20,
  cardLg: 22,
  sheet: 30,
  pill: 999,
} as const;

/** Área de toque mínima (plano 1.3) e estados (plano 1.5). */
export const touch = { min: 44 } as const;
export const state = { pressedScale: 0.98, disabledOpacity: 0.4 } as const;
