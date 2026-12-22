import { doneThisWeek, muscleSummary, workoutSubline } from './plan-row';

describe('linha do treino no plano', () => {
  it('resume os grupos musculares em frase', () => {
    expect(muscleSummary(['CHEST', 'SHOULDERS', 'CHEST', 'TRICEPS'])).toBe('peito, ombros e tríceps');
    expect(muscleSummary(['QUADRICEPS'])).toBe('quadríceps');
    expect(muscleSummary(['BACK', 'BICEPS'])).toBe('costas e bíceps');
    expect(muscleSummary(['FULL_BODY', undefined])).toBeNull();
  });

  it('diz quando o treino foi feito nesta semana', () => {
    const now = new Date(2026, 11, 19, 10); // sábado
    const s = (d: number, w = 'Inferior A') => ({ startedAt: new Date(2026, 11, d, 8).toISOString(), planName: 'Semana ABCD', workoutName: w });
    expect(doneThisWeek([s(17)], 'Semana ABCD', 'Inferior A', now)).toBe('feito na quinta');
    expect(doneThisWeek([s(19)], 'Semana ABCD', 'Inferior A', now)).toBe('feito hoje');
    expect(doneThisWeek([s(13)], 'Semana ABCD', 'Inferior A', now)).toBeNull(); // semana passada
    expect(doneThisWeek([s(17, 'Superior B')], 'Semana ABCD', 'Inferior A', now)).toBeNull();
  });

  it('monta a linha de apoio', () => {
    expect(workoutSubline(6, 'peito, ombros e tríceps')).toBe('6 exercícios · peito, ombros e tríceps');
    expect(workoutSubline(1, null)).toBe('1 exercício');
  });
});
