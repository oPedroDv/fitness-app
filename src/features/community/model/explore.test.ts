import { commonLine, exploreFilters, filterQuery, toggleFilter } from './explore';

describe('explorar', () => {
  const interests = [
    { kind: 'LEVEL', value: 'INTERMEDIATE', visible: true },
    { kind: 'OBJECTIVE', value: 'BODY_RECOMPOSITION', visible: true },
    { kind: 'MODALITY', value: 'STRENGTH_TRAINING', visible: true },
    { kind: 'MODALITY', value: 'RUNNING', visible: false },
  ];

  it('monta os filtros com os interesses à mostra, na ordem do mock', () => {
    expect(exploreFilters(interests).map((f) => f.label)).toEqual(['Recomposição corporal', 'Musculação', 'Intermediário']);
  });

  it('deixa um filtro de cada tipo', () => {
    const [objective, modality] = exploreFilters(interests);
    const running = { kind: 'MODALITY' as const, value: 'RUNNING', label: 'Corrida' };
    let on = toggleFilter([], objective);
    on = toggleFilter(on, modality);
    on = toggleFilter(on, running);
    expect(filterQuery(on)).toEqual({ objective: 'BODY_RECOMPOSITION', modality: 'RUNNING', level: undefined });
    expect(toggleFilter(on, objective)).toEqual([running]);
  });

  it('escreve o que há em comum', () => {
    expect(commonLine(['OBJECTIVE', 'MODALITY:STRENGTH_TRAINING', 'LEVEL'])).toBe('Em comum: objetivo · musculação · nível');
    expect(commonLine([])).toBeNull();
  });
});
