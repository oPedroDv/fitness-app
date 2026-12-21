import { goalNote } from './goal';

const progress = (initial: number, current: number, target: number) => ({
  hasData: true,
  unit: 'kg',
  targetValue: target,
  initial: { value: initial },
  current: { value: current },
});

describe('frase do objetivo', () => {
  it('diz quanto falta e de onde começou', () => {
    expect(goalNote(progress(80, 78.4, 76))).toBe('Faltam 2,4 kg. Começou em 80 kg.');
    expect(goalNote(progress(53.5, 62.5, 70))).toBe('Faltam 7,5 kg. Começou em 53,5 kg.');
  });
  it('reconhece o alvo alcançado nos dois sentidos', () => {
    expect(goalNote(progress(80, 75.5, 76))).toBe('Alvo alcançado. Começou em 80 kg.');
    expect(goalNote(progress(60, 71, 70))).toBe('Alvo alcançado. Começou em 60 kg.');
  });
  it('sem medição não diz nada', () => {
    expect(goalNote({ hasData: false })).toBeNull();
    expect(goalNote(undefined)).toBeNull();
  });
});
