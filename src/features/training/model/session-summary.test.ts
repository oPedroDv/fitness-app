import { formatLongDay, signedChange } from '@/lib/format';

import { bestSetIndex, oneRmSeries, sessionTotals, setLabel, summaryCells } from './session-summary';

describe('resumo da sessão concluída', () => {
  it('soma exercícios, séries e volume', () => {
    const t = sessionTotals({
      exercises: [
        { sets: [{ loadKg: 60, reps: 10 }, { loadKg: 60, reps: 8 }] },
        { sets: [{ reps: 15 }] },
      ],
    });
    expect(t).toEqual({ exercises: 2, sets: 3, volumeKg: 1080 });
    expect(sessionTotals(undefined)).toEqual({ exercises: 0, sets: 0, volumeKg: 0 });
  });

  it('escreve a série curta', () => {
    expect(setLabel({ loadKg: 57.5, reps: 8 })).toBe('57,5 kg × 8');
    expect(setLabel({ reps: 1 })).toBe('1 repetição');
    expect(setLabel({ distanceKm: 5, durationSeconds: 1500 })).toBe('5 km · 25 min');
    expect(setLabel({ durationSeconds: 90 })).toBe('1 min 30 s');
  });

  it('acha a melhor série', () => {
    expect(bestSetIndex([{ loadKg: 60, reps: 8 }, { loadKg: 62.5, reps: 6 }, { loadKg: 62.5, reps: 8 }])).toBe(2);
    expect(bestSetIndex([{ reps: 10 }, { reps: 12 }])).toBe(1);
    expect(bestSetIndex([])).toBe(-1);
  });
});

describe('evolução do exercício', () => {
  it('calcula o 1RM por sessão e ignora pontos sem repetições', () => {
    expect(oneRmSeries([{ loadKg: 60, reps: 10, startedAt: 'a' }, { value: 70, reps: 1 }, { loadKg: 50 }])).toEqual([
      { startedAt: 'a', value: 80 },
      { startedAt: undefined, value: 70 },
    ]);
  });

  it('escreve a variação com sinal', () => {
    expect(signedChange(4.5, 'kg')).toBe('+4,5 kg');
    expect(signedChange(-1.04, 'cm')).toBe('−1 cm');
    expect(signedChange(0.02, 'kg')).toBe('igual');
    expect(signedChange(undefined)).toBeNull();
  });

  it('escreve o dia por extenso', () => {
    expect(formatLongDay(new Date(2026, 11, 14, 9))).toBe('Segunda-feira, 14 de dezembro');
    expect(formatLongDay(undefined)).toBe('');
  });
});

describe('números do topo da sessão', () => {
  it('troca a unidade nos valores grandes', () => {
    expect(summaryCells(52 * 60, { sets: 18, volumeKg: 7900 })).toEqual([
      { value: '52', unit: 'min', label: 'Duração' },
      { value: '7,9', unit: 't', label: 'Volume' },
      { value: '18', unit: '', label: 'Séries' },
    ]);
    expect(summaryCells(72 * 60, { sets: 1, volumeKg: 950 }).map((c) => c.value + c.unit)).toEqual(['1h12', '950kg', '1']);
  });
});
