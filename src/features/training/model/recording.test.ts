import { epley } from './evolution';
import { describeSetShort, volumeOf } from './recording';

describe('séries na sessão', () => {
  it('descreve a última vez em forma curta', () => {
    expect(describeSetShort({ loadKg: 60, reps: 10 })).toBe('60 × 10');
    expect(describeSetShort({ reps: 12 })).toBe('12');
    expect(describeSetShort({ distanceKm: 5, durationSeconds: 1800 })).toBe('5 km · 30 min');
    expect(describeSetShort(undefined)).toBe('—');
  });

  it('soma o volume só das séries com carga e repetições', () => {
    expect(volumeOf([{ loadKg: 40, reps: 10 }, { loadKg: 50, reps: 8 }, { reps: 15 }, { durationSeconds: 60 }])).toBe(800);
  });
});

describe('1RM estimado', () => {
  it('usa a fórmula de Epley', () => {
    expect(epley(60, 10)).toBe(80);
    expect(epley(100, 1)).toBe(100);
    expect(epley(undefined, 5)).toBeNull();
  });
});
