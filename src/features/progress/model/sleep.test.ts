import { averageHours, lastNights, shortSleep } from './sleep';

describe('sono dos últimos dias', () => {
  const nights = lastNights([{ date: '2026-12-16', sleepHours: 7 }, { date: '2026-12-18', sleepHours: 8 }, { date: '2026-12-17', sleepHours: null }], [
    '2026-12-16',
    '2026-12-17',
    '2026-12-18',
  ]);
  it('mostra um item por dia, com hoje por último', () => {
    expect(nights.map((n) => [n.label, n.hours])).toEqual([
      ['Qua', 7],
      ['Qui', undefined],
      ['Hoje', 8],
    ]);
  });
  it('faz a média só dos dias registrados', () => {
    expect(averageHours(nights)).toBe(7.5);
    expect(averageHours([])).toBeUndefined();
  });
  it('escreve as horas em forma curta', () => {
    expect(shortSleep(7.5)).toBe('7h30');
    expect(shortSleep(7 + 14 / 60)).toBe('7h14');
  });
});
