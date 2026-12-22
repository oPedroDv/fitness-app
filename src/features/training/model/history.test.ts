import { lastDone, recentWeeks, sessionDay } from './history';

describe('dia da sessão no histórico', () => {
  const now = new Date(2026, 11, 10, 15, 0);
  it('marca hoje e ontem', () => {
    expect(sessionDay(new Date(2026, 11, 10, 7, 0).toISOString(), now)).toBe('Hoje · qui, 10 dez');
    expect(sessionDay(new Date(2026, 11, 9, 21, 0).toISOString(), now)).toBe('Ontem · qua, 09 dez');
  });
  it('mostra só o dia nos demais', () => {
    expect(sessionDay(new Date(2026, 11, 7, 9, 0).toISOString(), now)).toBe('seg, 07 dez');
    expect(sessionDay(undefined, now)).toBe('');
  });
});

describe('tela larga do Treino', () => {
  // Sexta-feira, 18 de dezembro de 2026.
  const now = new Date(2026, 11, 18, 15, 0);
  const at = (day: number, month = 11) => new Date(2026, month, day, 18, 0).toISOString();

  it('monta as últimas 4 semanas de segunda a domingo', () => {
    const weeks = recentWeeks([{ startedAt: at(14) }, { startedAt: at(17) }, { startedAt: at(30, 10) }], now);
    expect(weeks.map((w) => w.label)).toEqual(['23 a 29 nov', '30 nov a 6 dez', '7 a 13 dez', 'Esta semana']);
    expect(weeks.map((w) => w.count)).toEqual([0, 1, 0, 2]);
    expect(weeks[3].days).toEqual(['done', 'empty', 'empty', 'done', 'today', 'empty', 'empty']);
  });

  it('diz quando o treino foi feito pela última vez, só no mesmo plano', () => {
    const sessions = [
      { startedAt: at(17), workoutName: 'A', planName: 'P' },
      { startedAt: at(10), workoutName: 'A', planName: 'P' },
      { startedAt: at(15), workoutName: 'B', planName: 'P' },
      { startedAt: at(3), workoutName: 'C', planName: 'P' },
      { startedAt: at(18), workoutName: 'C', planName: 'Outro' },
    ];
    expect(lastDone(sessions, { name: 'A', planName: 'P' }, now)).toBe('Feito ontem');
    expect(lastDone(sessions, { name: 'B', planName: 'P' }, now)).toBe('Feito na terça');
    expect(lastDone(sessions, { name: 'C', planName: 'P' }, now)).toBe('Feito em 3 dez');
    expect(lastDone(sessions, { name: 'C', planName: 'Outro' }, now)).toBe('Feito hoje');
    expect(lastDone(sessions, { name: 'D', planName: 'P' }, now)).toBeNull();
  });
});

describe('duração no histórico', () => {
  it('arredonda para minutos, como no protótipo', () => {
    const { sessionLength } = jest.requireActual('./history') as typeof import('./history');
    expect(sessionLength(2960)).toBe('49 min');
    expect(sessionLength(20)).toBe('1 min');
    expect(sessionLength(3900)).toBe('1 h 05 min');
    expect(sessionLength(undefined)).toBe('—');
  });
});
