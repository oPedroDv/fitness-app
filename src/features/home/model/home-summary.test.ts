import { estimatedDuration, formatMinutes, formatVolume, weekPercent, weekProgress } from './home-summary';

describe('resumo do Início', () => {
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
    expect(formatMinutes(72 * 60)).toBe('1h 12min');
    expect(formatMinutes(45 * 60 + 30)).toBe('45 min');
    expect(estimatedDuration(2650)).toBe('~ 45 min');
    expect(estimatedDuration(undefined)).toBeNull();
  });
});
