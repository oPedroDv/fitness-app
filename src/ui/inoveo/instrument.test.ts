import { bladeHeights, clampRatio } from './instrument';
import { colors, fixed } from './tokens';

describe('Lâmina (ADR 0005)', () => {
  it('a fração fica entre 0 e 1 e ignora valores inválidos', () => {
    expect(clampRatio(3, 4)).toBe(0.75);
    expect(clampRatio(9, 4)).toBe(1);
    expect(clampRatio(-1, 4)).toBe(0);
    expect(clampRatio(2, 0)).toBe(0);
    expect(clampRatio(Number.NaN, 4)).toBe(0);
  });

  it('a semana é proporcional à maior barra e o dia vazio ainda aparece como toco', () => {
    expect(bladeHeights([0, 30, 60])).toEqual([0.08, 0.5, 1]);
  });

  it('a semana sem treino fica toda no toco', () => {
    expect(bladeHeights([0, 0, 0])).toEqual([0.08, 0.08, 0.08]);
  });
});

describe('cores Instrumento', () => {
  it('o texto sobre o verde de preenchimento é sempre a tinta escura', () => {
    expect(fixed.pulse).toEqual({ fill: '#62E08A', onFill: '#0A0B0A' });
    expect(colors.light.text.onBrand).toBe(fixed.pulse.onFill);
    expect(colors.dark.text.onBrand).toBe(fixed.pulse.onFill);
  });

  it('a Cápsula é preta nos dois temas', () => {
    expect(fixed.capsule.fill).toBe('#0A0B0A');
  });
});
