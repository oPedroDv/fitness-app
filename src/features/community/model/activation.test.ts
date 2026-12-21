import { cleanBio, interestRows, interestsFromSuggestions, setKindVisible } from './activation';

const label = (_: string, v: string) => ({ BODY_RECOMPOSITION: 'Recomposição corporal', STRENGTH_TRAINING: 'Musculação', RUNNING: 'Corrida', INTERMEDIATE: 'Intermediário' })[v] ?? v;

describe('ativação da comunidade', () => {
  it('monta os interesses a partir do questionário', () => {
    const list = interestsFromSuggestions({ objective: 'BODY_RECOMPOSITION', modalities: ['STRENGTH_TRAINING', 'RUNNING', 'CYCLING', 'SWIMMING'], experienceLevel: 'INTERMEDIATE' });
    expect(list.filter((i) => i.kind === 'MODALITY')).toHaveLength(3);
    expect(list.find((i) => i.kind === 'LEVEL')).toEqual({ kind: 'LEVEL', value: 'INTERMEDIATE', visible: false });
    expect(interestsFromSuggestions({ objective: null, modalities: [] })).toEqual([]);
    expect(interestsFromSuggestions(undefined)).toEqual([]);
  });

  it('agrupa por tipo e liga ou desliga cada um', () => {
    const list = interestsFromSuggestions({ objective: 'BODY_RECOMPOSITION', modalities: ['STRENGTH_TRAINING', 'RUNNING'], experienceLevel: 'INTERMEDIATE' });
    expect(interestRows(list, label)).toEqual([
      { kind: 'OBJECTIVE', title: 'Objetivo', text: 'Recomposição corporal', visible: true },
      { kind: 'MODALITY', title: 'Modalidades', text: 'Musculação, corrida', visible: true },
      { kind: 'LEVEL', title: 'Nível', text: 'Intermediário', visible: false },
    ]);
    const hidden = setKindVisible(list, 'MODALITY', false);
    expect(hidden.filter((i) => i.kind === 'MODALITY').every((i) => !i.visible)).toBe(true);
    expect(hidden.find((i) => i.kind === 'OBJECTIVE')?.visible).toBe(true);
  });

  it('limpa a frase do perfil', () => {
    expect(cleanBio('  voltando   a treinar  ')).toBe('voltando a treinar');
    expect(cleanBio('   ')).toBeNull();
    expect(cleanBio('a'.repeat(200))).toHaveLength(160);
  });
});
