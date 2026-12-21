import { dayHeading, macrosLine, sleepParts } from './day';

describe('Diário', () => {
  it('escreve o título do dia', () => {
    expect(dayHeading(0, '2026-12-21')).toEqual({ title: 'Hoje', subtitle: 'Segunda-feira, 21 de dezembro' });
    expect(dayHeading(-1, '2026-12-20')).toEqual({ title: 'Ontem', subtitle: 'Domingo, 20 de dezembro' });
    expect(dayHeading(-2, '2026-12-19')).toEqual({ title: 'Sábado', subtitle: '19 de dezembro' });
  });

  it('junta só os macros informados', () => {
    expect(macrosLine({ proteinGrams: 32, carbohydrateGrams: 48, fatGrams: 14 })).toBe('Proteína 32 g · Carbo. 48 g · Gord. 14 g');
    expect(macrosLine({ proteinGrams: 20.5 })).toBe('Proteína 20,5 g');
    expect(macrosLine({})).toBeNull();
  });

  it('divide o sono em horas e minutos', () => {
    expect(sleepParts(7.5)).toEqual([
      ['7', 'h'],
      ['30', 'min'],
    ]);
    expect(sleepParts(8)).toEqual([['8', 'h']]);
    expect(sleepParts(undefined)).toEqual([]);
  });
});
