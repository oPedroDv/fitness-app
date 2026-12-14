import { challengeDescription, count, endsIn, initialsOf, postAge, statValue, compactCount } from './format';

describe('community format', () => {
  const now = new Date(2026, 11, 12, 15, 0, 0);

  it('formats the post age like the prototype', () => {
    expect(postAge(new Date(2026, 11, 12, 14, 59, 40).toISOString(), now)).toBe('agora');
    expect(postAge(new Date(2026, 11, 12, 14, 20).toISOString(), now)).toBe('40 min');
    expect(postAge(new Date(2026, 11, 12, 13, 0).toISOString(), now)).toBe('há 2 h');
    expect(postAge(new Date(2026, 11, 11, 10, 0).toISOString(), now)).toBe('ontem');
    expect(postAge(new Date(2026, 11, 3, 10, 0).toISOString(), now)).toBe('3 dez');
    expect(postAge(new Date(2025, 0, 3, 10, 0).toISOString(), now)).toBe('3 jan 2025');
  });

  it('counts down the challenge', () => {
    expect(endsIn(new Date(2026, 11, 15, 16, 0).toISOString(), now)).toBe('Termina em 3 dias');
    expect(endsIn(new Date(2026, 11, 13, 14, 0).toISOString(), now)).toBe('Termina em 23 horas');
    expect(endsIn(new Date(2026, 11, 12, 15, 30).toISOString(), now)).toBe('Termina em menos de 1 hora');
    expect(endsIn(new Date(2026, 11, 12, 14, 0).toISOString(), now)).toBe('Encerrado');
  });

  it('adds the points phrase only with points', () => {
    expect(challengeDescription('Complete 4 treinos', null)).toBe('Complete 4 treinos');
    expect(challengeDescription('Complete 4 treinos', 100)).toBe('Complete 4 treinos\ne ganhe 100 pontos!');
  });

  it('formats stats, counts and initials', () => {
    expect(statValue({ value: '-3.0', unit: 'kg' })).toBe('-3.0 kg');
    expect(statValue({ value: '92', unit: '%' })).toBe('92%');
    expect(statValue({ value: '5/5', unit: null })).toBe('5/5');
    expect(statValue({ value: '3', unit: 'treinos' })).toBe('3 treinos');
    expect(count(2847)).toBe('2.847');
    expect(initialsOf('Lucas Ferreira')).toBe('LF');
    expect(initialsOf('')).toBe('?');
  });
});

describe('compactCount', () => {
  it('mostra o número até 999 e milhares com k', () => {
    expect(compactCount(0)).toBe('0');
    expect(compactCount(999)).toBe('999');
    expect(compactCount(1000)).toBe('1k');
    expect(compactCount(1240)).toBe('1,2k');
    expect(compactCount(12_900)).toBe('12k');
  });
});
