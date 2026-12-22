import { interestLabel } from './activation';

export type ExploreFilter = { kind: 'OBJECTIVE' | 'MODALITY' | 'LEVEL'; value: string; label: string };

/**
 * Filtros de "Pessoas como você" (mock "ComExplorar"): os seus interesses à mostra, na ordem objetivo, modalidades,
 * nível. O servidor aceita um valor de cada tipo.
 */
export function exploreFilters(interests: { kind?: string; value?: string; visible?: boolean }[] | undefined): ExploreFilter[] {
  const order = ['OBJECTIVE', 'MODALITY', 'LEVEL'] as const;
  return order.flatMap((kind) =>
    (interests ?? [])
      .filter((i) => i.kind === kind && i.visible !== false && i.value)
      .map((i) => ({ kind, value: i.value!, label: interestLabel(kind, i.value!) })),
  );
}

/** Liga ou desliga um filtro; de cada tipo fica um só (escolher outra modalidade troca a anterior). */
export function toggleFilter(on: ExploreFilter[], f: ExploreFilter): ExploreFilter[] {
  if (on.some((x) => x.kind === f.kind && x.value === f.value)) return on.filter((x) => !(x.kind === f.kind && x.value === f.value));
  return [...on.filter((x) => x.kind !== f.kind), f];
}

/** Parâmetros da busca de pessoas a partir dos filtros ligados. */
export function filterQuery(on: ExploreFilter[]) {
  const pick = (kind: ExploreFilter['kind']) => on.find((f) => f.kind === kind)?.value;
  return { objective: pick('OBJECTIVE'), modality: pick('MODALITY'), level: pick('LEVEL') };
}

/** "Em comum: objetivo · musculação · nível" (itens do servidor: OBJECTIVE, LEVEL, MODALITY:<valor>). */
export function commonLine(items: string[] | undefined) {
  const parts = (items ?? []).map((item) => {
    if (item === 'OBJECTIVE') return 'objetivo';
    if (item === 'LEVEL') return 'nível';
    if (item.startsWith('MODALITY:')) return interestLabel('MODALITY', item.slice('MODALITY:'.length)).toLowerCase();
    return null;
  });
  const shown = parts.filter((p): p is string => !!p);
  return shown.length ? `Em comum: ${shown.join(' · ')}` : null;
}
