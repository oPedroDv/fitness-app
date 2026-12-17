import { offersCompletion, sessionEnd } from './completion';

const completedAt = '2026-12-17T13:00:00Z';
const sameDay = new Date('2026-12-17T20:00:00');
const nextDay = new Date('2026-12-18T09:00:00');
const base = { pendingBlocks: ['YOU', 'ROUTINE'], completedAt };

describe('cartão "Complete seu perfil" (ADR 0025, OE-05)', () => {
  it('espera a primeira sessão concluída ou o dia seguinte à etapa 1', () => {
    expect(offersCompletion({ ...base, now: sameDay })).toBe(false);
    expect(offersCompletion({ ...base, lastSessionEndedAt: '2026-12-17T14:00:00Z', now: sameDay })).toBe(true);
    expect(offersCompletion({ ...base, now: nextDay })).toBe(true);
  });

  it('some sem bloco pendente ou sem a etapa 1', () => {
    expect(offersCompletion({ ...base, pendingBlocks: [], now: nextDay })).toBe(false);
    expect(offersCompletion({ ...base, completedAt: undefined, now: nextDay })).toBe(false);
  });

  it('"Agora não" esconde até a próxima sessão concluída ou o dia seguinte', () => {
    const snoozedAt = new Date('2026-12-18T08:00:00').toISOString();
    expect(offersCompletion({ ...base, snoozedAt, now: nextDay })).toBe(false);
    expect(offersCompletion({ ...base, snoozedAt, lastSessionEndedAt: '2026-12-17T14:00:00Z', now: nextDay })).toBe(false);
    const trainedAfter = new Date('2026-12-18T08:45:00').toISOString();
    expect(offersCompletion({ ...base, snoozedAt, lastSessionEndedAt: trainedAfter, now: nextDay })).toBe(true);
    expect(offersCompletion({ ...base, snoozedAt, now: new Date('2026-12-19T07:00:00') })).toBe(true);
  });

  it('calcula o fim da sessão pelo início e a duração', () => {
    expect(sessionEnd({ startedAt: '2026-12-17T13:00:00Z', durationSeconds: 1800 })).toBe('2026-12-17T13:30:00.000Z');
    expect(sessionEnd(undefined)).toBeUndefined();
  });
});
