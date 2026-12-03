import {
  formatChange,
  formatDuration,
  formatPace,
  localDate,
  localDateTimeToIso,
  parseBrDate,
  parseDecimal,
  parseInteger,
  splitLocal,
  toBrDate,
  toInput,
} from '@/lib/format';

describe('leitura de números', () => {
  it('aceita vírgula ou ponto e distingue vazio de inválido', () => {
    expect(parseDecimal('72,5')).toEqual({ value: 72.5, invalid: false });
    expect(parseDecimal(' 80.25 ')).toEqual({ value: 80.25, invalid: false });
    expect(parseDecimal('')).toEqual({ invalid: false });
    expect(parseDecimal('abc').invalid).toBe(true);
    expect(parseDecimal('1,2,3').invalid).toBe(true);
  });

  it('exige inteiro quando o campo é inteiro', () => {
    expect(parseInteger('10')).toEqual({ value: 10, invalid: false });
    expect(parseInteger('10,5').invalid).toBe(true);
  });

  it('volta para o campo com vírgula', () => {
    expect(toInput(72.5)).toBe('72,5');
    expect(toInput(undefined)).toBe('');
  });
});

describe('datas', () => {
  it('converte data brasileira e rejeita datas impossíveis', () => {
    expect(parseBrDate('20/05/1990')).toEqual({ value: '1990-05-20', invalid: false });
    expect(parseBrDate('31/02/2024').invalid).toBe(true);
    expect(parseBrDate('2024-01-01').invalid).toBe(true);
    expect(parseBrDate('')).toEqual({ invalid: false });
    expect(toBrDate('1990-05-20')).toBe('20/05/1990');
  });

  it('calcula a data local com deslocamento, inclusive na virada do mês', () => {
    const base = new Date(2026, 2, 1, 10, 0);
    expect(localDate(0, base)).toBe('2026-03-01');
    expect(localDate(-1, base)).toBe('2026-02-28');
  });

  it('combina data e horário locais e faz o caminho inverso', () => {
    const iso = localDateTimeToIso('2026-12-03', '12:30')!;
    expect(splitLocal(iso)).toEqual({ date: '2026-12-03', time: '12:30' });
    expect(localDateTimeToIso('2026-12-03', '25:00')).toBeUndefined();
    expect(localDateTimeToIso('2026-12-03', 'meio-dia')).toBeUndefined();
  });
});

describe('formatação', () => {
  it('mostra duração, ritmo e variação', () => {
    expect(formatDuration(45)).toBe('45 s');
    expect(formatDuration(1800)).toBe('30 min');
    expect(formatDuration(3720)).toBe('1 h 02 min');
    expect(formatPace(330)).toBe('5:30 /km');
    expect(formatChange(-2, 'kg')).toBe('−2 kg');
    expect(formatChange(1.5, 'kg')).toBe('+1,5 kg');
  });
});
