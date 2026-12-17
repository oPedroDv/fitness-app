import { qualityLabel, sessionsIn, sleepSummary } from './summary';

const LABELS = ['Muito ruim', 'Ruim', 'Regular', 'Boa', 'Muito boa'];

describe('Corpo', () => {
  it('resume o sono: noites com dado e médias só de quem tem o valor', () => {
    expect(
      sleepSummary([
        { date: '2026-12-15', sleepHours: 7, sleepQuality: 4 },
        { date: '2026-12-16', sleepHours: 8 },
        { date: '2026-12-17', recoveryPerception: 3 },
      ]),
    ).toEqual({ nights: 2, averageHours: 7.5, averageQuality: 4 });
    expect(sleepSummary([])).toEqual({ nights: 0, averageHours: undefined, averageQuality: undefined });
  });

  it('dá o rótulo da qualidade média arredondada', () => {
    expect(qualityLabel(3.6, LABELS)).toBe('Boa');
    expect(qualityLabel(1, LABELS)).toBe('Muito ruim');
    expect(qualityLabel(undefined, LABELS)).toBeUndefined();
  });

  it('soma as sessões das semanas', () => {
    expect(sessionsIn([{ sessions: 2 }, { sessions: 0 }, {}, { sessions: 3 }])).toBe(5);
    expect(sessionsIn(undefined)).toBe(0);
  });
});
