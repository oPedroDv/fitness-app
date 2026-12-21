import type { Interest, InterestKind, InterestSuggestions } from './c1-contract';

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
