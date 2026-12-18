import { durationParts, estimatedDuration, formatVolume, weekLine, weekPercent, weekProgress } from './home-summary';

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
