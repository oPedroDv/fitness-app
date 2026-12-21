import { currentSetIndex, focusIndex, isExerciseDone, nextPendingIndex, stepValue } from './focus';
import type { DraftExercise } from './session-draft';

const ex = (key: number, done: boolean[]): DraftExercise => ({
  key,
  exerciseId: `e${key}`,
  exerciseName: `Exercício ${key}`,
  recordingType: 'STRENGTH',
  sets: done.map((d, i) => ({ key: key * 100 + i, values: {}, done: d })),
});

describe('modo foco da sessão', () => {
  it('os botões − / + andam no passo do campo, com vírgula e sem ficar negativo', () => {
    expect(stepValue('60', 'loadKg', 1)).toBe('62,5');
    expect(stepValue('62,5', 'loadKg', -1)).toBe('60');
    expect(stepValue('8', 'reps', 1)).toBe('9');
    expect(stepValue('0', 'reps', -1)).toBe('0');
    expect(stepValue('', 'loadKg', 1)).toBe('2,5');
    expect(stepValue('abc', 'reps', 1)).toBe('1');
    expect(stepValue('0,1', 'distanceKm', 1)).toBe('0,6');
  });

  it('a série atual é a primeira não marcada', () => {
    expect(currentSetIndex(ex(1, [true, false, false]))).toBe(1);
    expect(currentSetIndex(ex(1, [true, true]))).toBe(-1);
  });

  it('o foco vai para o exercício escolhido ou para o primeiro com série pendente', () => {
    const draft = [ex(1, [true, true]), ex(2, [true, false]), ex(3, [false])];
    expect(focusIndex(draft, undefined)).toBe(1);
    expect(focusIndex(draft, 3)).toBe(2);
    expect(focusIndex(draft, 99)).toBe(1);
    expect(focusIndex([ex(1, [true])], undefined)).toBe(0);
    expect(focusIndex([], undefined)).toBe(-1);
  });

  it('o próximo exercício pendente dá a volta e ignora os feitos', () => {
    const draft = [ex(1, [false]), ex(2, [true]), ex(3, [false])];
    expect(nextPendingIndex(draft, 0)).toBe(2);
    expect(nextPendingIndex(draft, 2)).toBe(0);
    expect(nextPendingIndex([ex(1, [false]), ex(2, [true])], 0)).toBe(-1);
  });

  it('exercício sem séries não conta como feito', () => {
    expect(isExerciseDone(ex(1, []))).toBe(false);
  });
});
