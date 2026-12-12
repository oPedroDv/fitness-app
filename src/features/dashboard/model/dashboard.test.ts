import { currentMonth, dailyAverage, hoursLabel, sleepAverage, weekLabels } from './dashboard';

describe('Painel', () => {
  it('média diária usa só os dias com o valor', () => {
    expect(dailyAverage([{ total: 1000, days: 2 }, { total: null, days: 0 }, { total: 500, days: 1 }])).toBe(500);
    expect(dailyAverage([{ total: null, days: 0 }])).toBeNull();
  });
  it('sono médio e rótulo', () => {
    expect(sleepAverage([{ sleepHours: 7 }, { sleepHours: 7.5 }, { sleepHours: null }])).toBe(7.25);
    expect(sleepAverage([])).toBeNull();
    expect(hoursLabel(7.25)).toBe('7h 15');
    expect(hoursLabel(7.08333)).toBe('7h 05');
    expect(hoursLabel(null)).toBe('—');
  });
  it('rótulos das semanas e mês corrente', () => {
    expect(weekLabels(3)).toEqual(['S1', 'S2', 'atual']);
    expect(currentMonth(new Date(2026, 1, 10))).toMatchObject({ from: '2026-02-01', to: '2026-02-28' });
  });
});
