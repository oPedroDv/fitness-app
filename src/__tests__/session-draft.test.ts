import type { Session } from '@/api/types';
import { canComplete, draftFrom, draftProgress, nextSet, toRequest } from '@/features/training/model/session-draft';
import { describePlanned, performedFields, plannedFields } from '@/features/training/model/recording';

const session: Session = {
  id: 's1',
  status: 'IN_PROGRESS',
  exercises: [
    {
      exerciseId: 'bench',
      exerciseName: 'Supino reto',
      recordingType: 'STRENGTH',
      planned: { sets: 3, reps: 10, loadKg: 60, restSeconds: 90 },
      sets: [],
    },
    {
      exerciseId: 'run',
      exerciseName: 'Corrida',
      recordingType: 'DISTANCE_DURATION',
      sets: [{ distanceKm: 5, durationSeconds: 1650 }],
    },
  ],
};

describe('campos por tipo de registro (ADR 0013, T-06)', () => {
  it('espelha o backend', () => {
    expect(plannedFields('STRENGTH').map((f) => f.key)).toEqual(['sets', 'reps', 'loadKg', 'restSeconds']);
    expect(plannedFields('REPETITIONS').map((f) => f.key)).toEqual(['sets', 'reps']);
    expect(plannedFields('DURATION').map((f) => f.key)).toEqual(['durationSeconds']);
    expect(plannedFields('DISTANCE_DURATION').map((f) => f.key)).toEqual(['distanceKm', 'durationSeconds']);
    expect(performedFields('STRENGTH').map((f) => f.key)).toEqual(['reps', 'loadKg']);
    expect(performedFields('REPETITIONS').map((f) => f.key)).toEqual(['reps']);
    expect(performedFields('DURATION').map((f) => f.key)).toEqual(['durationSeconds']);
    expect(describePlanned({ sets: 4, reps: 10, loadKg: 60, restSeconds: 90 })).toBe('4 × 10 · 60 kg');
  });
});

describe('rascunho da sessão', () => {
  it('sessão de plano abre com as séries planejadas, a fazer; as gravadas chegam marcadas', () => {
    const [bench, run] = draftFrom(session);
    expect(bench.sets).toHaveLength(3);
    expect(bench.sets.every((s) => !s.done)).toBe(true);
    expect(bench.sets[0].values).toEqual({ reps: '10', loadKg: '60' });
    expect(run.sets).toHaveLength(1);
    expect(run.sets[0]).toMatchObject({ done: true, values: { distanceKm: '5', durationSeconds: '27,5' } });
  });

  it('só as séries marcadas vão para o servidor, em segundos', () => {
    const [bench, run] = draftFrom(session);
    const marked = { ...bench, sets: bench.sets.map((s, i) => ({ ...s, done: i === 0 })) };
    const { body, errors } = toRequest([marked, run]);
    expect(errors).toEqual({});
    expect(body).toEqual([
      { exerciseId: 'bench', sets: [{ reps: 10, loadKg: 60 }] },
      { exerciseId: 'run', sets: [{ distanceKm: 5, durationSeconds: 1650 }] },
    ]);
  });

  it('nova série repete a anterior', () => {
    const [bench] = draftFrom(session);
    const edited = { ...bench, sets: [{ ...bench.sets[0], values: { reps: '8', loadKg: '62,5' } }] };
    expect(nextSet(edited)).toMatchObject({ done: false, values: { reps: '8', loadKg: '62,5' } });
  });

  it('série só pode ser marcada com os valores obrigatórios do tipo', () => {
    const [bench] = draftFrom(session);
    expect(canComplete(bench, bench.sets[0])).toBe(true);
    expect(canComplete(bench, { ...bench.sets[0], values: { reps: '10', loadKg: '' } })).toBe(false);
    expect(canComplete(bench, { ...bench.sets[0], values: { reps: '8,5', loadKg: '60' } })).toBe(false);
  });

  it('aponta erros de digitação no caminho do servidor, contando só as séries enviadas', () => {
    const [bench] = draftFrom(session);
    const sets = [
      { ...bench.sets[0], done: false },
      { ...bench.sets[1], done: true, values: { reps: '8,5', loadKg: 'x' } },
    ];
    const { errors } = toRequest([{ ...bench, sets }]);
    expect(Object.keys(errors).sort()).toEqual(['exercises[0].sets[0].loadKg', 'exercises[0].sets[0].reps']);
  });

  it('exercício conta como feito quando todas as séries estão marcadas', () => {
    const [bench, run] = draftFrom(session);
    expect(draftProgress([bench, run])).toEqual({ done: 1, total: 2 });
  });
});
