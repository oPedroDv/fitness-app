import {
  averageSeconds,
  dateLine,
  dayPosition,
  durationParts,
  estimatedDuration,
  formatVolume,
  percentDelta,
  splitWorkoutName,
  upcomingWorkout,
  weekDays,
  weekLine,
  weekPercent,
  weekProgress,
  weekStartOf,
  weekWorkouts,
  volumeParts,
  weightChange,
} from './home-summary';

describe('resumo do Início', () => {
  it('descreve a semana sob a saudação, sem emoji', () => {
    expect(weekLine(undefined)).toBe('Nenhum treino nesta semana ainda.');
    expect(weekLine({ sessions: 0 })).toBe('Nenhum treino nesta semana ainda.');
    expect(weekLine({ sessions: 1, durationSeconds: 45 * 60 })).toBe('1 treino nesta semana, 45 min no total.');
    expect(weekLine({ sessions: 3, durationSeconds: 72 * 60 })).toBe('3 treinos nesta semana, 1h12 no total.');
    expect(weekLine({ sessions: 2 })).toBe('2 treinos nesta semana.');
  });

  it('calcula a % da semana sobre as séries planejadas, até 100', () => {
    expect(weekPercent({ setsDone: 6 }, 8)).toBe(75);
    expect(weekPercent({ setsDone: 20 }, 8)).toBe(100);
    expect(weekPercent({}, 8)).toBe(0);
    expect(weekPercent({ setsDone: 6 }, undefined)).toBeNull();
  });

  it('compara a semana atual com a anterior', () => {
    const r = weekProgress([{ setsDone: 2 }, { setsDone: 4 }, { setsDone: 3 }], 8);
    expect(r.series).toEqual([25, 50, 38]);
    expect(r.current).toBe(38);
    expect(r.delta).toBe(-12);
    expect(weekProgress([{ setsDone: 2 }], 8).delta).toBeNull();
    expect(weekProgress([{ setsDone: 2 }, { setsDone: 3 }], undefined).current).toBeNull();
  });

  it('formata volume, tempo e duração estimada', () => {
    expect(formatVolume(4800)).toBe('4,8k');
    expect(formatVolume(950)).toBe('950');
    expect(durationParts(72 * 60)).toEqual({ value: '1h12' });
    expect(durationParts(45 * 60 + 30)).toEqual({ value: '45', unit: 'min' });
    expect(durationParts(0)).toEqual({ value: '0', unit: 'min' });
    expect(durationParts(10 * 3600 + 5 * 60)).toEqual({ value: '10h05' });
    expect(estimatedDuration(2650)).toBe('~ 45 min');
    expect(estimatedDuration(undefined)).toBeNull();
  });
});

describe('Início Instrumento', () => {
  const monday = new Date(2026, 11, 21, 21, 30);

  it('a semana começa na segunda, também quando hoje é domingo', () => {
    expect(weekStartOf(monday).getDate()).toBe(21);
    expect(weekStartOf(new Date(2026, 11, 27, 10)).getDate()).toBe(21);
  });

  it('distribui as sessões da semana pelos dias e ignora as de outras semanas', () => {
    const thursday = new Date(2026, 11, 24, 18);
    const sessions = [
      { startedAt: new Date(2026, 11, 21, 7).toISOString(), durationSeconds: 45 * 60 },
      { startedAt: new Date(2026, 11, 23, 19).toISOString() },
      { startedAt: new Date(2026, 11, 20, 9).toISOString(), durationSeconds: 3600 },
    ];
    expect(weekDays(sessions, thursday)).toEqual({ minutes: [45, 0, 1, 0, 0, 0, 0], today: 3 });
  });

  it('compara a semana com a anterior', () => {
    expect(percentDelta(5900, 5000)).toBe('+18% na semana');
    expect(percentDelta(4650, 5000)).toBe('−7% na semana');
    expect(percentDelta(5000, 5000)).toBe('igual à semana passada');
    expect(percentDelta(5000, 0)).toBeNull();
  });

  it('escreve a data por extenso com inicial maiúscula', () => {
    expect(dateLine(monday)).toBe('Segunda-feira, 21 de dezembro');
  });

  it('separa o nome do treino em duas partes com separador ou no padrão "Superior A Empurrar"', () => {
    expect(splitWorkoutName('Superior A — Empurrar')).toEqual(['Superior A', 'Empurrar']);
    expect(splitWorkoutName('Superior A Empurrar')).toEqual(['Superior A', 'Empurrar']);
    expect(splitWorkoutName('Inferior B Posterior de coxa')).toEqual(['Inferior B', 'Posterior de coxa']);
    expect(splitWorkoutName('Full-body')).toEqual(['Full-body', null]);
    expect(splitWorkoutName('Treino B')).toEqual(['Treino B', null]);
    expect(splitWorkoutName('Corrida leve')).toEqual(['Corrida leve', null]);
  });

  it('descreve a variação de peso', () => {
    expect(weightChange(80, 78.4)).toBe('−1,6 kg');
    expect(weightChange(78, 78.5)).toBe('+0,5 kg');
    expect(weightChange(undefined, 78)).toBeNull();
  });

  it('coloca o horário da refeição entre 6h e 24h', () => {
    expect(dayPosition(new Date(2026, 0, 1, 6))).toBe(0);
    expect(dayPosition(new Date(2026, 0, 1, 15))).toBe(0.5);
    expect(dayPosition(new Date(2026, 0, 1, 3))).toBe(0);
  });
});

it('mostra volume grande em toneladas', () => {
  expect(volumeParts(950)).toEqual({ value: '950', unit: 'kg' });
  expect(volumeParts(12400)).toEqual({ value: '12,4', unit: 't' });
});

describe('Início em tela larga', () => {
  const thursday = new Date(2026, 11, 24, 18);

  it('dá o treino feito em cada dia da semana atual', () => {
    const at = (day: number, hour = 10) => new Date(2026, 11, day, hour).toISOString();
    expect(
      weekWorkouts(
        [
          { startedAt: at(21, 8), workoutName: 'Corrida' },
          { startedAt: at(21, 19), workoutName: 'Superior A — Empurrar' },
          { startedAt: at(23) },
          { startedAt: at(20), workoutName: 'Semana passada' },
        ],
        thursday,
      ),
    ).toEqual(['Superior A', null, 'Treino livre', null, null, null, null]);
  });

  it('calcula o tempo médio só com treino na semana', () => {
    expect(averageSeconds({ sessions: 3, durationSeconds: 9000 })).toBe(3000);
    expect(averageSeconds({ sessions: 0 })).toBeNull();
    expect(averageSeconds(undefined)).toBeNull();
  });

  it('lista os exercícios do próximo treino, com a carga separada', () => {
    const plan = {
      workouts: [
        { id: 'a', exercises: [] },
        {
          id: 'b',
          exercises: [
            { exerciseName: 'Supino reto', planned: { sets: 4, reps: 8, loadKg: 62.5 } },
            { exerciseName: 'Corrida', planned: { distanceKm: 5, durationSeconds: 1800 } },
          ],
        },
      ],
    };
    expect(upcomingWorkout(plan, 'b')).toEqual({
      position: 2,
      exercises: [
        { name: 'Supino reto', effort: '4 × 8', load: '62,5 kg' },
        { name: 'Corrida', effort: '5 km · 30 min', load: null },
      ],
    });
    expect(upcomingWorkout(plan, 'x')).toBeNull();
    expect(upcomingWorkout(undefined, 'b')).toBeNull();
  });
});
