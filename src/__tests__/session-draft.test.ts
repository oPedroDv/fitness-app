import type { Session } from '@/api/types';
import { draftFrom, nextSet, toRequest } from '@/features/training/session-draft';
import { describePlanned, performedFields, plannedFields } from '@/lib/recording';

const session: Session = {
  id: 's1',
  status: 'IN_PROGRESS',
  exercises: [
    {
      exerciseId: 'bench',
      exerciseName: 'Supino reto',
      recordingType: 'STRENGTH',
      planned: { sets: 4, reps: 10, loadKg: 60 },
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
    expect(performedFields('STRENGTH').map((f) => f.key)).toEqual(['reps', 'loadKg']);
    expect(performedFields('DURATION').map((f) => f.key)).toEqual(['durationSeconds']);
    expect(describePlanned({ sets: 4, reps: 10, loadKg: 60 })).toContain('4 × 10');
  });
});

describe('rascunho da sessão', () => {
  it('mostra duração em minutos e devolve segundos à API', () => {
    const draft = draftFrom(session);
    expect(draft[1].sets[0].values).toEqual({ distanceKm: '5', durationSeconds: '27,5' });
    const { body, errors } = toRequest(draft);
    expect(errors).toEqual({});
    expect(body[1]).toEqual({ exerciseId: 'run', sets: [{ distanceKm: 5, durationSeconds: 1650 }] });
  });

  it('primeira série parte do planejado; as seguintes repetem a anterior', () => {
    const [bench] = draftFrom(session);
    const first = nextSet(bench);
    expect(first.values).toEqual({ reps: '10', loadKg: '60' });
    const second = nextSet({ ...bench, sets: [{ key: 1, values: { reps: '8', loadKg: '62,5' } }] });
    expect(second.values).toEqual({ reps: '8', loadKg: '62,5' });
  });

  it('aponta erros de digitação no mesmo caminho usado pelo servidor', () => {
    const [bench] = draftFrom(session);
    const { errors } = toRequest([{ ...bench, sets: [{ key: 1, values: { reps: '8,5', loadKg: 'x' } }] }]);
    expect(Object.keys(errors).sort()).toEqual(['exercises[0].sets[0].loadKg', 'exercises[0].sets[0].reps']);
  });
});
