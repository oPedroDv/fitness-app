import type { Onboarding } from '@/api/types';

import { answerLabel, fromProfile, fromResponse, stepOfField, toRequest } from './mapping';
import { EMPTY_ANSWERS, STEPS, type Answers } from './questions';

const complete: Answers = {
  ...EMPTY_ANSWERS,
  objective: 'HYPERTROPHY',
  secondaryObjectives: ['HEALTH'],
  target: '  chegar aos 80 kg ',
  birthDate: '20/05/1990',
  sex: 'FEMALE',
  height: '1,785',
  weight: '72,5',
  level: 'BEGINNER',
  modalities: ['STRENGTH_TRAINING', 'CALISTHENICS'],
  daysPerWeek: '3',
  sessionTime: 'FROM_45_TO_60',
  location: 'HOME',
  equipment: ['DUMBBELLS'],
  injury: 'NO',
  injuryDescription: 'sobrou de antes',
  pain: 'FREQUENTLY',
  painDescription: 'ombro',
  healthConditions: ['NONE'],
  healthConditionDescription: 'sobrou de antes',
  medicalRestriction: 'NO',
  avoidExercises: '   ',
};

describe('onboarding ↔ API', () => {
  it('monta o corpo do PUT: datas, altura em cm, dias como número, textos aparados', () => {
    const body = toRequest(complete);
    expect(body).toMatchObject({
      objective: 'HYPERTROPHY',
      target: 'chegar aos 80 kg',
      birthDate: '1990-05-20',
      heightCm: 178.5,
      daysPerWeek: 3,
      experienceLevel: 'BEGINNER',
      painDescription: 'ombro',
      medicalClearanceConfirmed: false,
    });
    expect(body.avoidExercises).toBeUndefined();
    expect(body).not.toHaveProperty('weight');
  });

  it('só manda a descrição quando a resposta indica o problema', () => {
    const body = toRequest(complete);
    expect(body.injuryDescription).toBeUndefined();
    expect(body.healthConditionDescription).toBeUndefined();
  });

  it('só confirma a liberação com restrição médica declarada (OB-08)', () => {
    expect(toRequest({ ...complete, medicalRestriction: 'YES' }, true).medicalClearanceConfirmed).toBe(true);
    expect(toRequest({ ...complete, medicalRestriction: 'UNKNOWN' }, true).medicalClearanceConfirmed).toBe(false);
  });

  it('marca só os blocos da etapa 2 terminados neste envio (ADR 0025)', () => {
    expect(toRequest(complete).concludedBlocks).toEqual([]);
    expect(toRequest(complete, false, ['YOU']).concludedBlocks).toEqual(['YOU']);
  });

  it('lê as respostas gravadas de volta para edição', () => {
    const saved: Onboarding = {
      completed: true,
      objective: 'WEIGHT_LOSS',
      birthDate: '1990-05-20',
      heightCm: 178,
      daysPerWeek: 4,
      modalities: ['RUNNING'],
      healthConditions: ['HYPERTENSION'],
      healthConditionDescription: 'controlada',
    };
    expect(fromResponse(saved)).toMatchObject({
      objective: 'WEIGHT_LOSS',
      birthDate: '20/05/1990',
      height: '1,78',
      daysPerWeek: '4',
      modalities: ['RUNNING'],
      healthConditions: ['HYPERTENSION'],
      healthConditionDescription: 'controlada',
      secondaryObjectives: [],
      target: '',
      weight: '',
    });
  });

  it('trata o null da API como não respondido', () => {
    const saved = { completed: true, objective: 'HEALTH', deadline: null, sex: null, target: null, equipment: null } as unknown as Onboarding;
    const answers = fromResponse(saved);
    expect(answers.deadline).toBeUndefined();
    expect(answers.sex).toBeUndefined();
    expect(answers.target).toBe('');
    expect(answers.equipment).toEqual([]);
    expect(answerLabel('deadline', answers)).toBeUndefined();
  });

  it('preenche "Você" e a experiência com o perfil que a conta já tinha', () => {
    expect(fromProfile({ configured: false })).toEqual(EMPTY_ANSWERS);
    expect(
      fromProfile({ configured: true, birthDate: '1990-05-20', heightCm: 165, sex: 'MALE', experienceLevel: 'ADVANCED', modalities: ['CYCLING'] }),
    ).toMatchObject({ birthDate: '20/05/1990', height: '1,65', sex: 'MALE', level: 'ADVANCED', modalities: ['CYCLING'] });
  });

  it('leva o campo recusado pela API à pergunta dele', () => {
    expect(stepOfField('heightCm', STEPS)).toBe('height');
    expect(stepOfField('modalities[0]', STEPS)).toBe('modalities');
    expect(stepOfField('painDescription', STEPS)).toBe('pain');
    expect(stepOfField('objective', STEPS)).toBe('objective');
    expect(stepOfField('desconhecido', STEPS)).toBeUndefined();
  });

  it('escreve cada resposta para a revisão em Conta', () => {
    expect(answerLabel('objective', complete)).toBe('Hipertrofia');
    expect(answerLabel('modalities', complete)).toBe('Musculação, Calistenia');
    expect(answerLabel('equipment', complete)).toBe('Halteres');
    expect(answerLabel('height', complete)).toBe('1,785 m');
    expect(answerLabel('daysPerWeek', complete)).toBe('3 dias');
    expect(answerLabel('deadline', complete)).toBeUndefined();
    expect(answerLabel('avoidExercises', complete)).toBeUndefined();
  });
});
