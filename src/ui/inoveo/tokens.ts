/**
 * Tokens do design INOVEO — direção **Instrumento** (ADR 0005 do app, 2026-12-21; referência visual no canvas
 * "Fitness app — nova direção", páginas Sistema Instrumento e Tela inicial). Os nomes vêm do ADR 0004 para que as
 * telas mudem de visual sem mudar de código; os valores são os da direção nova. Nenhuma tela usa cor ou tamanho fora
 * daqui.
 *
 * Regra de cor: ~90% neutros, verde no máximo 5% da tela e sempre com o sentido "você, agora, feito". A Cápsula é
 * preta nos dois temas.
 */
export type Scheme = 'light' | 'dark';

/** Escuro "grafite quente" (Instrumento): base #121513, placa #1B1F1C, sem sombra, com 1 px de luz no topo. */
const dark = {
  background: { primary: '#121513', secondary: '#161A17', input: '#1B1F1C', nav: 'rgba(27,31,28,0.82)' },
  surface: {
    primary: '#1B1F1C',
    elevated: '#252A27',
    sheet: '#1B1F1C',
    /** Fundo do card de destaque e dos anexos dos posts. */
    highlight: '#1B1F1C',
    attach: '#252A27',
  },
  /**
   * Camadas sem borda: placa sobre a base e elemento dentro da placa. No escuro a placa não tem sombra: ganha 1 px de
   * luz no topo (sombra interna).
   */
  layer: { card: '#1B1F1C', raised: '#252A27', /** segmento ativo sobre `raised` */ top: '#2F3531', /** trilho do interruptor desligado (mock "Conta") */ off: '#3A403C', /** 1 px de luz no topo */ shadow: 'inset 0px 1px 0px rgba(255,255,255,0.06)' },
  overlay: 'rgba(0,0,0,0.55)',
  border: { subtle: 'rgba(255,255,255,0.07)', strong: 'rgba(255,255,255,0.13)', brand: 'rgba(98,224,138,0.28)' },
  text: { primary: '#EDF0EE', secondary: '#9BA39E', tertiary: '#87908A', onBrand: '#0A0B0A', soft: '#CDD3CF' },
  brand: {
    /** Verde Pulso: texto, linhas e preenchimentos no escuro. */
    primary: '#62E08A',
    secondary: '#3FAE66',
    soft: 'rgba(98,224,138,0.13)',
    tint: 'rgba(98,224,138,0.16)',
    /** Verde profundo: fundo de estado ("descanso", "ativo"). */
    deep: '#12301F',
  },
  feedback: {
    success: '#62E08A',
    warning: '#FFB020',
    error: '#FF6A5E',
    errorSoft: 'rgba(255,106,94,0.12)',
  },
  /**
   * Instrumento: a categoria é dita pelo ícone, não pela cor. Treino fica com o verde ("você, agora, feito"); os
   * demais tipos são neutros. Os nomes ficam para não mudar as telas.
   */
  data: {
    energy: '#C4CAC6',
    hydration: '#C4CAC6',
    achievement: '#C4CAC6',
    training: '#62E08A',
    time: '#C4CAC6',
    body: '#C4CAC6',
    community: '#C4CAC6',
  },
};

export type DSColors = typeof dark;

/** Claro "Névoa": base #F4F4F1, placa branca com sombra de 4–6%, verde escuro para texto e linhas. */
const light: DSColors = {
  background: { primary: '#F4F4F1', secondary: '#EAEAE5', input: '#FFFFFF', nav: 'rgba(255,255,255,0.78)' },
  surface: { primary: '#FFFFFF', elevated: '#EAEAE5', sheet: '#FFFFFF', highlight: '#FFFFFF', attach: '#F4F4F1' },
  layer: { card: '#FFFFFF', raised: '#E2E2DC', top: '#FFFFFF', off: '#CFD2CD', shadow: '0px 1px 2px rgba(17,20,18,0.04), 0px 8px 24px rgba(17,20,18,0.05)' },
  overlay: 'rgba(17,20,18,0.35)',
  border: { subtle: 'rgba(17,20,18,0.08)', strong: 'rgba(17,20,18,0.14)', brand: 'rgba(18,132,63,0.24)' },
  text: { primary: '#111412', secondary: '#5C625E', /** 4,9:1 sobre a Névoa */ tertiary: '#6B716D', onBrand: '#0A0B0A', soft: '#2E3431' },
  brand: { /** 4,6:1 sobre a Névoa: texto e linhas. Preenchimento usa `fixed.pulse`. */ primary: '#12843F', secondary: '#3FAE66', soft: 'rgba(18,132,63,0.12)', tint: 'rgba(98,224,138,0.18)', deep: '#DDF3E4' },
  feedback: { success: '#12843F', warning: '#B86E00', error: '#C23A2E', errorSoft: 'rgba(194,58,46,0.1)' },
  data: {
    energy: '#5C625E',
    hydration: '#5C625E',
    achievement: '#5C625E',
    training: '#12843F',
    time: '#5C625E',
    body: '#5C625E',
    community: '#5C625E',
  },
};

export const colors: Record<Scheme, DSColors> = { dark, light };

/** Iguais nos dois temas. */
export const fixed = {
  /** Verde Pulso para preenchimento (botão primário, ponto de hoje no gráfico) e o texto que vai sobre ele. */
  pulse: { fill: '#62E08A', onFill: '#0A0B0A' },
  /** A Cápsula: preta nos dois temas, com texto claro (Instrumento). */
  capsule: { fill: '#0A0B0A', text: '#EDF0EE', sub: '#9BA39E', track: '#252A27' },
  /** Instrumento: sem degradê. Mantidos como pares iguais para os componentes que ainda desenham SVG. */
  primaryGradient: ['#62E08A', '#62E08A'] as const,
  chipGradient: ['#62E08A', '#62E08A'] as const,
  ringGradient: ['#62E08A', '#62E08A'] as const,
  /** Bolinha do interruptor. */
  knob: '#FFFFFF',
  /** Cor base das sombras. */
  shadow: 'rgba(0,0,0,1)',
  /** Barras das semanas do Início (as três mais recentes). */
  weekBars: [
    ['rgba(98,224,138,0.45)', 'rgba(98,224,138,0.45)'],
    ['rgba(98,224,138,0.75)', 'rgba(98,224,138,0.75)'],
    ['#62E08A', '#62E08A'],
  ] as const,
};

/** Geist por peso (Expo carrega um arquivo por peso). 300 é o numeral leve do Instrumento. */
export const fontFamily = {
  300: 'Geist_300Light',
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

/**
 * Tipografia Instrumento. Mesmos 9 papéis do ADR 0004 (as telas não mudam), mais `numeral` e `section`:
 * títulos em 600, números grandes em Geist 300 com tracking negativo, legendas em frase (sem caixa alta).
 */
export const type = {
  pageTitle: t(34, 600, { letterSpacing: 34 * -0.03, lineHeight: 40 }),
  greeting: t(30, 600, { letterSpacing: 30 * -0.025, lineHeight: 36 }),
  sectionTitle: t(20, 600, { letterSpacing: 20 * -0.01, lineHeight: 26 }),
  cardTitle: t(17, 600, { lineHeight: 22 }),
  /** Segunda parte do nome do treino na linha do plano ("Superior A Empurrar"). */
  cardTitleLight: t(17, 300, { lineHeight: 22 }),
  /** Numeral protagonista (ex.: "78,4"). */
  numeral: t(64, 300, { letterSpacing: 64 * -0.05, lineHeight: 64 }),
  numberLarge: t(44, 300, { letterSpacing: 44 * -0.045, lineHeight: 46 }),
  numberMedium: t(28, 300, { letterSpacing: 28 * -0.04, lineHeight: 32 }),
  /** Instrumento (ADR 0005): o nome do treino de hoje, em duas linhas (a segunda leve). */
  display: t(42, 600, { letterSpacing: 42 * -0.035, lineHeight: 44 }),
  displayLight: t(42, 300, { letterSpacing: 42 * -0.035, lineHeight: 44 }),
  /** Tela larga (web): o nome do treino de hoje, o número fantasma atrás dele, o cronômetro e os números da semana. */
  displayWide: t(88, 600, { letterSpacing: 88 * -0.05, lineHeight: 88 }),
  displayWideLight: t(88, 300, { letterSpacing: 88 * -0.05, lineHeight: 88 }),
  ghostWide: t(400, 300, { letterSpacing: 400 * -0.07, lineHeight: 400 }),
  /** Celular (mock "Início"): o número fantasma atrás do treino de hoje. */
  ghost: t(150, 300, { letterSpacing: 150 * -0.07, lineHeight: 150 }),
  clockWide: t(144, 300, { letterSpacing: 144 * -0.06, lineHeight: 136 }),
  statWide: t(48, 300, { letterSpacing: 48 * -0.045, lineHeight: 50 }),
  /** Tela larga: valor da medida no gráfico (96), descanso e tempo na sessão (104), números do dia e da série (56). */
  metricWide: t(96, 300, { letterSpacing: 96 * -0.055, lineHeight: 96 }),
  timerWide: t(104, 300, { letterSpacing: 104 * -0.06, lineHeight: 100 }),
  numberWide: t(56, 300, { letterSpacing: 56 * -0.05, lineHeight: 58 }),
  /** Tela larga: exercício da vez (64), nome do plano em edição (44) e nome do treino no cartão (30, em dois pesos). */
  exerciseWide: t(64, 600, { letterSpacing: 64 * -0.045, lineHeight: 66 }),
  exerciseWideLight: t(64, 300, { letterSpacing: 64 * -0.045, lineHeight: 66 }),
  planWide: t(44, 600, { letterSpacing: 44 * -0.035, lineHeight: 52 }),
  workoutWide: t(30, 600, { letterSpacing: 30 * -0.035, lineHeight: 33 }),
  workoutWideLight: t(30, 300, { letterSpacing: 30 * -0.035, lineHeight: 33 }),
  /** Cronômetro da Cápsula. */
  clock: t(56, 300, { letterSpacing: 56 * -0.04, lineHeight: 58 }),
  /** Contagem ao lado da semana em Lâminas. */
  stat: t(52, 300, { letterSpacing: 52 * -0.05, lineHeight: 52 }),
  /** Número de indicador sem placa (três lado a lado). */
  indicator: t(34, 300, { letterSpacing: 34 * -0.045, lineHeight: 36 }),
  /** Resumo do dia no Diário (mock "Diário"): kcal, proteína e refeições. */
  indicatorSmall: t(30, 300, { letterSpacing: 30 * -0.045, lineHeight: 32 }),
  /** Valor pequeno com unidade (macros, "62,5 kg × 8"). */
  /** Mock "ComPost": o texto da publicação aberta (19·500) e o das respostas (15·400). */
  postLead: t(19, 500, { letterSpacing: 19 * -0.01, lineHeight: 27 }),
  commentText: t(15, 400, { lineHeight: 22 }),
  /** Título do desafio em duas linhas (mock "ComDesafio": "16 treinos" / "em dezembro"). */
  challengeTitle: t(38, 600, { letterSpacing: 38 * -0.035, lineHeight: 40 }),
  challengeTitleLight: t(38, 300, { letterSpacing: 38 * -0.035, lineHeight: 40 }),
  /** Seu progresso no desafio (mock "ComDesafio": "12"). */
  statLarge: t(72, 300, { letterSpacing: 72 * -0.055, lineHeight: 72 }),
  /** Total do grupo na Cápsula "Juntos" (mock "ComDesafio"). */
  numberXL: t(48, 300, { letterSpacing: 48 * -0.05, lineHeight: 48 }),
  /** Denominador ao lado dos números grandes ("/16"). */
  fraction: t(24, 400, { lineHeight: 28 }),
  fractionSmall: t(18, 400, { lineHeight: 22 }),
  /** Título da página do grupo (mock "ComGrupo"). */
  heroTitle: t(32, 600, { letterSpacing: 32 * -0.03, lineHeight: 36 }),
  /** Título de folha (mocks "ComPublicar" e "ComGrupo": "Compartilhar números", "Antes de entrar"). */
  sheetTitle: t(24, 600, { letterSpacing: 24 * -0.02, lineHeight: 30 }),
  /** Rótulo de seção pequena (mocks "Conta" e "ComPublicar": "Aparência", "Anexar", "Quem vê"). */
  sectionLabel: t(15, 600, { lineHeight: 20 }),
  /** Texto digitado no campo grande do Publicar (mock "ComPublicar"). */
  composerText: t(17, 400, { lineHeight: 24 }),
  value: t(16, 600, { lineHeight: 22 }),
  text: t(16, 400, { lineHeight: 22 }),
  /** Unidade ao lado de um número grande. */
  unit: t(15, 500, { lineHeight: 20 }),
  /** Número digitado num campo de valor (mock "Refeicao": 32·300). */
  fieldNumber: t(32, 300, { letterSpacing: 32 * -0.04, lineHeight: 38 }),
  /** Opção de escolha (mock "Questionario": 16·500). */
  option: t(16, 500, { lineHeight: 22 }),
  /** Texto corrido pequeno (mock "ComGrupos": descrição dos grupos). */
  textSmall: t(14, 400, { lineHeight: 19 }),
  label: t(14, 500, { lineHeight: 18 }),
  labelStrong: t(14, 600, { lineHeight: 18 }),
  meta: t(13, 500, { lineHeight: 18 }),
  metaStrong: t(13, 600, { lineHeight: 18 }),
  /** Rótulos de eixo e de dia. */
  caption: t(12, 500, { lineHeight: 16 }),
  captionStrong: t(12, 600, { lineHeight: 16 }),
  /** Era maiúsculas espaçadas; no refinamento de 2026-12-21 vira legenda em frase. O nome fica. */
  overline: t(15, 500, { lineHeight: 20 }),
} as const;
export type TypeName = keyof typeof type;

/** Escala de espaço: 4 · 8 · 12 · 16 · 24 · 32 (+ 40 entre blocos da tela inicial). */
export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

/** Onde cada espaço entra. */
export const layout = {
  /** Margem lateral das telas. */
  screenMargin: 20,
  /** Entre seções da tela (cada uma com título). */
  sectionGap: 36,
  /** Entre cards do mesmo grupo e entre o título da seção e o conteúdo. */
  groupGap: 12,
  /** Espaço interno da placa padrão. */
  cardPadding: 18,
  /** Espaço interno do card de destaque e da Cápsula aberta. */
  heroPadding: 20,
  /** Linha de lista: vertical × horizontal. */
  rowPaddingV: 14,
  rowPaddingH: 18,
} as const;

/**
 * Tela larga (web em computador, design "Versão web" do canvas). `breakpoint` é a largura mínima da janela; abaixo dela
 * vale o layout do celular. `content` é a largura das telas já desenhadas para computador; `reading`, a coluna central
 * das que ainda usam o layout do celular.
 */
export const wide = { breakpoint: 1024, content: 1280, reading: 720, margin: 48, cardPadding: 28 } as const;

/** Raios concêntricos (Instrumento): interno = externo − recuo. */
export const radius = {
  /** Controles: campos, segmentados, botões quadrados. */
  control: 14,
  card: 20,
  /** Cápsula aberta e blocos de destaque. */
  hero: 28,
  sheet: 28,
  pill: 999,
} as const;

/** Lâmina: o corte de 26° das barras da marca, usado em tudo que mede progresso. */
export const blade = { skew: '-26deg', skewMirror: '26deg', radius: 3 } as const;

/** Área de toque mínima e estados. */
export const touch = { min: 44 } as const;
export const state = { pressedScale: 0.98, disabledOpacity: 0.4 } as const;

/** Cor `#RRGGBB` com transparência (0 a 1), para o fundo dos ícones de categoria. */
export function alpha(hex: string, opacity: number): string {
  return `${hex}${Math.round(opacity * 255)
    .toString(16)
    .padStart(2, '0')}`;
}
