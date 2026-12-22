import { challengeState, challengeWeeks, daysUntil, metricUnit, openChallengeMeta, shortDate, splitChallengeTitle } from './challenges';

const now = new Date('2026-12-21T12:00:00');
const at = (s: string) => new Date(s).toISOString();

describe('desafios', () => {
  it('sabe se está agendado, ativo ou encerrado', () => {
    expect(challengeState({ startsAt: at('2027-01-01T00:00:00'), endsAt: at('2027-01-15T00:00:00') }, now)).toBe('scheduled');
    expect(challengeState({ startsAt: at('2026-12-01T00:00:00'), endsAt: at('2026-12-31T00:00:00') }, now)).toBe('active');
    expect(challengeState({ startsAt: at('2026-11-01T00:00:00'), endsAt: at('2026-11-30T00:00:00') }, now)).toBe('finished');
  });

  it('formata datas e prazos como nos mocks', () => {
    expect(shortDate(at('2026-12-31T10:00:00'))).toBe('31 de dez');
    expect(daysUntil(at('2026-12-31T12:00:00'), now)).toBe(10);
    expect(daysUntil(at('2026-12-01T12:00:00'), now)).toBe(0);
    expect(challengeWeeks({ startsAt: at('2026-12-01T00:00:00'), endsAt: at('2026-12-29T00:00:00') })).toBe(4);
  });

  it('usa a unidade da métrica', () => {
    expect(metricUnit({ rule: { metric: 'sessions_completed' } }, 4)).toBe('treinos');
    expect(metricUnit({ rule: { metric: 'training_days' } }, 1)).toBe('dia treinado');
  });

  it('descreve um desafio aberto', () => {
    expect(
      openChallengeMeta({ startsAt: at('2026-12-14T00:00:00'), endsAt: at('2027-01-10T00:00:00'), participantsCount: 318, rule: { metric: 'sessions_completed' } }, now),
    ).toBe('Global · treinos · termina em 10 de jan · 318 pessoas');
    expect(
      openChallengeMeta(
        { startsAt: at('2026-12-28T00:00:00'), endsAt: at('2027-01-11T00:00:00'), participantsCount: 1, rule: { metric: 'training_days' }, group: { name: 'Corrida' } },
        now,
      ),
    ).toBe('Grupo Corrida · dias treinados · 2 semanas · começa em 28 de dez · 1 pessoa');
  });

  it('quebra o título em duas linhas no " em "', () => {
    expect(splitChallengeTitle('16 treinos em dezembro')).toEqual(['16 treinos', 'em dezembro']);
    expect(splitChallengeTitle('Treinar em 5 dias')).toEqual(['Treinar em 5 dias', null]);
    expect(splitChallengeTitle('Sem quebra')).toEqual(['Sem quebra', null]);
  });
});
