import { count } from './format';

/** Categorias dos grupos oficiais (backend `GroupService.CATEGORIES`), com os rótulos do mock "ComGrupos". */
export const GROUP_CATEGORIES: { value: string | null; label: string }[] = [
  { value: null, label: 'Todos' },
  { value: 'BEGINNERS', label: 'Iniciantes' },
  { value: 'HYPERTROPHY', label: 'Hipertrofia' },
  { value: 'WEIGHT_LOSS', label: 'Emagrecimento' },
  { value: 'RUNNING', label: 'Corrida' },
  { value: 'CYCLING', label: 'Ciclismo' },
  { value: 'FUNCTIONAL', label: 'Funcional' },
  { value: 'SPORTS_NUTRITION', label: 'Nutrição esportiva' },
  { value: 'HEALTH_WELLBEING', label: 'Saúde e bem-estar' },
];

export function categoryLabel(value: string | null | undefined) {
  return GROUP_CATEGORIES.find((c) => c.value === value && value)?.label ?? null;
}

/** "Squad privado · 5 pessoas" ou "Grupo oficial · 2.418 membros" (mock "ComGrupos", Seus grupos). */
export function groupMeta(group: { privacy?: string; official?: boolean; membersCount?: number }) {
  const n = group.membersCount ?? 0;
  if (group.privacy === 'private') return `Squad privado · ${count(n)} ${n === 1 ? 'pessoa' : 'pessoas'}`;
  return `${group.official ? 'Grupo oficial' : 'Grupo público'} · ${count(n)} ${n === 1 ? 'membro' : 'membros'}`;
}

/** Sigla do ícone: as iniciais das duas primeiras palavras ("Squad Madrugada" → "SM", "Hipertrofia" → "H"). */
export function groupInitials(name: string | undefined) {
  const parts = (name ?? '').trim().split(/\s+/).filter(Boolean).slice(0, 2);
  return parts.map((p) => p[0]).join('').toUpperCase() || '?';
}

/** Regras em texto livre, uma por linha; tira a numeração ("1. ", "2) ") para a folha numerar. */
export function parseRules(rules: string | null | undefined) {
  return (rules ?? '')
    .split('\n')
    .map((line) => line.trim().replace(/^\d+\s*[.)-]\s*/, ''))
    .filter(Boolean);
}
