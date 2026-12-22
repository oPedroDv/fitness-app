import { categoryLabel, groupInitials, groupMeta, parseRules } from './groups';

describe('grupos', () => {
  it('descreve squad e grupo oficial como no mock', () => {
    expect(groupMeta({ privacy: 'private', membersCount: 5 })).toBe('Squad privado · 5 pessoas');
    expect(groupMeta({ privacy: 'private', membersCount: 1 })).toBe('Squad privado · 1 pessoa');
    expect(groupMeta({ privacy: 'public', official: true, membersCount: 2418 })).toBe('Grupo oficial · 2.418 membros');
  });

  it('tira a sigla das duas primeiras palavras', () => {
    expect(groupInitials('Squad Madrugada')).toBe('SM');
    expect(groupInitials('Hipertrofia')).toBe('H');
    expect(groupInitials('Saúde e bem-estar')).toBe('SE');
    expect(groupInitials('')).toBe('?');
  });

  it('separa as regras por linha, sem a numeração', () => {
    expect(parseRules('1. Respeito acima de tudo.\n2) Sem propaganda.\n\nDenuncie.')).toEqual(['Respeito acima de tudo.', 'Sem propaganda.', 'Denuncie.']);
    expect(parseRules(null)).toEqual([]);
  });

  it('traduz a categoria', () => {
    expect(categoryLabel('BEGINNERS')).toBe('Iniciantes');
    expect(categoryLabel(null)).toBeNull();
    expect(categoryLabel('OUTRA')).toBeNull();
  });
});
