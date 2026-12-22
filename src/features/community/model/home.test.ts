import { capsuleHead, commentLabel, daysLeft, postMeta, reasonLine, statParts } from './home';

const now = new Date('2026-12-22T12:00:00Z');

describe('início da comunidade', () => {
  it('explica por que o post aparece', () => {
    expect(reasonLine({ reason: { type: 'following' }, author: { name: 'Marina Costa' } })).toEqual({ text: 'Você segue Marina', tone: 'following' });
    expect(reasonLine({ reason: { type: 'group' }, group: { name: 'Iniciantes na musculação' } })).toEqual({ text: 'No grupo Iniciantes na musculação', tone: 'group' });
    expect(reasonLine({ reason: { type: 'public' }, author: { name: 'Joana' } })).toBeNull();
    expect(reasonLine({ reason: { type: 'own' }, author: { name: 'Ana' } })).toBeNull();
    expect(reasonLine({})).toBeNull();
  });

  it('mostra quando e para quem', () => {
    expect(postMeta({ createdAt: '2026-12-22T11:40:00Z', audience: 'FOLLOWERS' }, now)).toBe('20 min · Seguidores');
    expect(postMeta({ createdAt: '2026-12-22T09:00:00Z', audience: 'PUBLIC' }, now)).toBe('há 3 h · Público');
    expect(postMeta({ createdAt: '2026-12-22T09:00:00Z', audience: 'GROUP' }, now)).toBe('há 3 h · Grupo');
    expect(postMeta({ createdAt: '2026-12-22T09:00:00Z' }, now)).toBe('há 3 h');
  });

  it('rotula comentários e respostas', () => {
    expect(commentLabel({ kind: 'text', commentsCount: 2 })).toBe('Comentar · 2');
    expect(commentLabel({ kind: 'question', commentsCount: 5 })).toBe('5 respostas');
    expect(commentLabel({ kind: 'question', commentsCount: 1 })).toBe('1 resposta');
    expect(commentLabel({ kind: 'workout' })).toBe('Comentar · 0');
  });

  it('conta os dias do desafio', () => {
    expect(daysLeft('2027-01-01T12:00:00Z', now)).toBe('faltam 10 dias');
    expect(daysLeft('2026-12-23T06:00:00Z', now)).toBe('falta 1 dia');
    expect(daysLeft('2026-12-21T12:00:00Z', now)).toBe('encerrado');
    expect(capsuleHead({ group: { name: 'Squad Madrugada' }, endsAt: '2027-01-01T12:00:00Z' }, now)).toBe('Squad Madrugada · faltam 10 dias');
    expect(capsuleHead({ endsAt: undefined }, now)).toBe('Desafio da semana');
  });

  it('separa valor e unidade dos números', () => {
    expect(statParts({ value: '-3.0', unit: 'kg' })).toEqual({ value: '-3.0', unit: 'kg' });
    expect(statParts({ value: '4/4', unit: null })).toEqual({ value: '4/4', unit: undefined });
  });
});
