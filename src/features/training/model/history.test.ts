import { sessionDay } from './history';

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
