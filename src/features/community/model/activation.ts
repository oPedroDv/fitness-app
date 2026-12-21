import type { components } from '@/api/schema';

type Schemas = components['schemas'];

/** Meu perfil da Comunidade (UC-CM-23) e o corpo de ativar, desativar e editar (UC-CM-24). */
export type CommunityMe = Schemas['CommunityMeView'];
export type CommunityMeInput = Schemas['UpdateCommunityMe'];
/** O que o questionário sugere para os interesses (UC-CM-25). */
export type InterestSuggestions = Schemas['CommunityInterestsSource.Suggestions'];
export type InterestKind = NonNullable<Schemas['CommunityMeView.InterestView']['kind']>;
export type Visibility = NonNullable<CommunityMe['visibility']>;
export type Interest = { kind: InterestKind; value: string; visible: boolean };

/** Interesses do perfil, sem os campos que o OpenAPI deixa opcionais. */
export function interestsOf(me: CommunityMe | null | undefined): Interest[] {
  return (me?.interests ?? []).flatMap((i) => (i.kind && i.value ? [{ kind: i.kind, value: i.value, visible: !!i.visible }] : []));
}

/**
 * Rótulos dos valores, os mesmos das listas do questionário (`OBJECTIVES`, `MODALITIES`, `LEVELS` do onboarding; o
 * teste confere). Ficam copiados aqui porque importar o onboarding na Comunidade fecha um ciclo onboarding → Conta →
 * Comunidade que quebra o carregamento.
 */
export const INTEREST_LABELS: Record<InterestKind, Record<string, string>> = {
  OBJECTIVE: {
    HYPERTROPHY: 'Hipertrofia',
    WEIGHT_LOSS: 'Emagrecimento',
    BODY_RECOMPOSITION: 'Recomposição corporal',
    CONDITIONING: 'Condicionamento físico',
    MUSCULAR_ENDURANCE: 'Resistência muscular',
    SPORTS_PERFORMANCE: 'Performance esportiva',
    HEALTH: 'Saúde e qualidade de vida',
    MOBILITY: 'Mobilidade e flexibilidade',
  },
  MODALITY: {
    STRENGTH_TRAINING: 'Musculação',
    FUNCTIONAL_TRAINING: 'Funcional',
    RUNNING: 'Corrida',
    CYCLING: 'Ciclismo',
    CROSS_TRAINING: 'Cross training',
    CALISTHENICS: 'Calistenia',
    SWIMMING: 'Natação',
    OTHER: 'Outras',
  },
  LEVEL: { BEGINNER: 'Iniciante', INTERMEDIATE: 'Intermediário', ADVANCED: 'Avançado' },
};

/** Rótulo de um valor de interesse; o próprio valor se for novo. */
export const interestLabel = (kind: InterestKind, value: string) => INTEREST_LABELS[kind][value] ?? value;

/** Rótulo de cada tipo de interesse, como no protótipo. */
export const INTEREST_KIND: Record<InterestKind, string> = { OBJECTIVE: 'Objetivo', MODALITY: 'Modalidades', LEVEL: 'Nível' };

/** RN-CM-33: no máximo 1 objetivo, 3 modalidades e 1 nível. */
export const INTEREST_LIMIT: Record<InterestKind, number> = { OBJECTIVE: 1, MODALITY: 3, LEVEL: 1 };

/**
 * Interesses iniciais da ativação a partir das sugestões do questionário: objetivo e modalidades à mostra, nível
 * escondido (o padrão do plano). Respeita os limites e ignora o que veio vazio.
 */
export function interestsFromSuggestions(s: InterestSuggestions | undefined): Interest[] {
  const list: Interest[] = [];
  if (s?.objective) list.push({ kind: 'OBJECTIVE', value: s.objective, visible: true });
  for (const m of (s?.modalities ?? []).slice(0, INTEREST_LIMIT.MODALITY)) list.push({ kind: 'MODALITY', value: m, visible: true });
  if (s?.experienceLevel) list.push({ kind: 'LEVEL', value: s.experienceLevel, visible: false });
  return list;
}

/** Uma linha por tipo de interesse, com os valores juntos ("Musculação, corrida") e se está à mostra. */
export function interestRows(interests: Interest[], label: (kind: InterestKind, value: string) => string) {
  const kinds: InterestKind[] = ['OBJECTIVE', 'MODALITY', 'LEVEL'];
  return kinds.flatMap((kind) => {
    const items = interests.filter((i) => i.kind === kind);
    if (!items.length) return [];
    const text = items.map((i, n) => (n === 0 ? label(kind, i.value) : label(kind, i.value).toLowerCase())).join(', ');
    return [{ kind, title: INTEREST_KIND[kind], text, visible: items.every((i) => i.visible) }];
  });
}

/** Liga ou desliga todos os interesses de um tipo. */
export function setKindVisible(interests: Interest[], kind: InterestKind, visible: boolean): Interest[] {
  return interests.map((i) => (i.kind === kind ? { ...i, visible } : i));
}

/** Frase opcional do perfil (RN-CM-26): até 160 caracteres, sem espaços sobrando; vazia vira nulo. */
export function cleanBio(text: string): string | null {
  const t = text.replace(/\s+/g, ' ').trim();
  return t ? t.slice(0, 160) : null;
}
