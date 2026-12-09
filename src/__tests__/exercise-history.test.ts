import type { LastPerformance, Session } from '@/api/types';
import { formatEvolutionChange, formatEvolutionValue, pointDetail } from '@/features/training/model/evolution';
import { applyLast, draftFrom, nextSet, recordNames, type DraftExercise } from '@/features/training/model/session-draft';

const planned: Session = {
  id: 's1',
  status: 'IN_PROGRESS',
  exercises: [
    {
      exerciseId: 'bench',
      exerciseName: 'Supino reto',
      recordingType: 'STRENGTH',
      planned: { sets: 2, reps: 10, loadKg: 60 },
      sets: [],
    },
  ],
};

const lastBench: LastPerformance = {
  exerciseId: 'bench',
  sessionId: 'old',
  startedAt: '2026-12-01T10:00:00Z',
  sets: [
    { reps: 8, loadKg: 70 },
    { reps: 6, loadKg: 72.5 },
  ],
};

describe('última vez (UC-TR-15)', () => {
  it('as séries intocadas passam a partir da primeira série da última vez', () => {
    const [bench] = draftFrom(planned);
    const applied = applyLast(bench, lastBench);
    expect(applied.sets.map((s) => s.values)).toEqual([
      { reps: '8', loadKg: '70' },
      { reps: '8', loadKg: '70' },
    ]);
    expect(applied.last).toBe(lastBench);
    expect(applied.lastApplied).toBe(true);
  });

  it('não sobrescreve o que o usuário já digitou ou marcou', () => {
    const [bench] = draftFrom(planned);
    const typed: DraftExercise = {
      ...bench,
      sets: [
        { ...bench.sets[0], values: { reps: '12', loadKg: '50' } },
        { ...bench.sets[1], done: true },
      ],
    };
    const applied = applyLast(typed, lastBench);
    expect(applied.sets[0].values).toEqual({ reps: '12', loadKg: '50' });
    expect(applied.sets[1]).toEqual(typed.sets[1]);
  });

  it('aplica uma vez só; sem última vez, mantém o planejado', () => {
    const [bench] = draftFrom(planned);
    const once = applyLast(bench, undefined);
    expect(once.sets.map((s) => s.values)).toEqual(bench.sets.map((s) => s.values));
    expect(applyLast(once, lastBench)).toBe(once);
  });

  it('a primeira série de um exercício novo parte da última vez; as seguintes repetem a anterior', () => {
    const fresh: DraftExercise = { key: 1, exerciseId: 'bench', exerciseName: 'Supino reto', recordingType: 'STRENGTH', sets: [], last: lastBench };
    const first = nextSet(fresh);
    expect(first.values).toEqual({ reps: '8', loadKg: '70' });
    expect(nextSet({ ...fresh, sets: [{ ...first, values: { reps: '9', loadKg: '70' } }] }).values).toEqual({ reps: '9', loadKg: '70' });
  });
});

describe('recorde e evolução (UC-TR-16)', () => {
  it('lista os exercícios com recorde da sessão concluída, sem repetir', () => {
    const done: Session = {
      status: 'COMPLETED',
      exercises: [
        { exerciseId: 'a', exerciseName: 'Supino reto', personalRecord: true },
        { exerciseId: 'b', exerciseName: 'Remada', personalRecord: false },
        { exerciseId: 'a', exerciseName: 'Supino reto', personalRecord: true },
      ],
    };
    expect(recordNames(done)).toEqual(['Supino reto']);
    expect(recordNames({ status: 'COMPLETED', exercises: [] })).toEqual([]);
  });

  it('formata o valor e a variação na unidade do tipo de registro', () => {
    expect(formatEvolutionValue(72.5, 'kg')).toBe('72,5 kg');
    expect(formatEvolutionValue(1, 'reps')).toBe('1 repetição');
    expect(formatEvolutionValue(90, 's')).toBe('1 min 30 s');
    expect(formatEvolutionValue(5, 'km')).toBe('5 km');
    expect(formatEvolutionValue(undefined, 'kg')).toBe('—');
    expect(formatEvolutionChange(2.5, 'kg')).toBe('+2,5 kg');
    expect(formatEvolutionChange(-3, 'reps')).toBe('−3 repetições');
    expect(formatEvolutionChange(30, 's')).toBe('+30 s');
    expect(formatEvolutionChange(0, 'kg')).toBe('Sem variação');
  });

  it('mostra repetições na carga máxima e duração com ritmo na distância', () => {
    expect(pointDetail({ value: 70, reps: 8 }, 'kg')).toBe('8 repetições');
    expect(pointDetail({ value: 5, durationSeconds: 1650, paceSecondsPerKm: 330 }, 'km')).toBe('27 min 30 s · 5:30 /km');
    expect(pointDetail({ value: 12 }, 'reps')).toBe('');
  });
});
