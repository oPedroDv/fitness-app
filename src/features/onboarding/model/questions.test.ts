import {
  BLOCK_ORDER,
  BLOCKS,
  blockSteps,
  canContinue,
  EMPTY_ANSWERS,
  equipmentOptions,
  firstSteps,
  healthScreening,
  isBlock,
  maskBrDate,
  OBJECTIVES,
  STEPS,
  stepError,
  toggle,
  visibleSteps,
  type Answers,
  type StepId,
} from './questions';

const today = '2026-12-17';
const step = (id: StepId) => STEPS.find((s) => s.id === id)!;
const answers = (patch: Partial<Answers>): Answers => ({ ...EMPTY_ANSWERS, ...patch });

describe('onboarding questions', () => {
  it('starts with the 8 objectives', () => {
    expect(STEPS[0].id).toBe('objective');
    expect(OBJECTIVES).toHaveLength(8);
  });

  it('asks the 8 required questions of step 1 before the first workout, in order (ADR 0025, OE-02)', () => {
    expect(firstSteps(EMPTY_ANSWERS).map((s) => s.id)).toEqual([
      'objective',
      'birthDate',
      'sessionTime',
      'location',
      'injury',
      'pain',
      'healthConditions',
      'medicalRestriction',
    ]);
    expect(STEPS.filter((s) => s.required).map((s) => s.id).sort()).toEqual(firstSteps(EMPTY_ANSWERS).map((s) => s.id).sort());
  });

  it('splits the other 16 questions into 4 optional blocks (OE-04)', () => {
    const inBlocks = BLOCK_ORDER.flatMap((b) => BLOCKS[b].ids);
    expect(inBlocks).toHaveLength(16);
    expect(new Set([...inBlocks, ...firstSteps(EMPTY_ANSWERS).map((s) => s.id)])).toEqual(new Set(STEPS.map((s) => s.id)));
    expect(STEPS.filter((s) => inBlocks.includes(s.id)).every((s) => !s.required)).toBe(true);
    expect(blockSteps('YOU', EMPTY_ANSWERS).map((s) => s.id)).toEqual(['height', 'weight', 'sex']);
    // Na academia completa, o bloco de rotina não pergunta equipamentos.
    expect(blockSteps('ROUTINE', answers({ location: 'FULL_GYM' })).map((s) => s.id)).not.toContain('equipment');
    expect(blockSteps('ROUTINE', answers({ location: 'HOME' })).map((s) => s.id)).toContain('equipment');
    expect(isBlock('PREFERENCES')).toBe(true);
    expect(isBlock('BODY')).toBe(false);
    expect(isBlock(undefined)).toBe(false);
  });

  it('does not promise that step 2 answers adjust the workout (OE-06)', () => {
    const whys = BLOCK_ORDER.flatMap((b) => blockSteps(b, answers({ location: 'HOME' }))).map((s) => s.why.toLowerCase());
    for (const why of whys) expect(why).not.toMatch(/define|volume|ritmo|ajust|adapt/);
  });

  it('asks for equipment only outside a full gym', () => {
    expect(visibleSteps(answers({ location: 'FULL_GYM' })).some((s) => s.id === 'equipment')).toBe(false);
    expect(visibleSteps(answers({ location: 'HOME' })).some((s) => s.id === 'equipment')).toBe(true);
    expect(visibleSteps(EMPTY_ANSWERS)).toHaveLength(STEPS.length);
    expect(equipmentOptions('HOME').map((o) => o.label)).toContain('Peso corporal');
    expect(equipmentOptions('OUTDOORS').map((o) => o.value)).toContain('PARALLEL_BARS');
    expect(equipmentOptions(undefined)).toEqual([]);
  });

  it('blocks a required question until answered, and lets an optional one be skipped', () => {
    expect(canContinue(step('objective'), EMPTY_ANSWERS, today)).toBe(false);
    expect(canContinue(step('objective'), answers({ objective: 'HEALTH' }), today)).toBe(true);
    expect(canContinue(step('secondaryObjectives'), EMPTY_ANSWERS, today)).toBe(true);
    expect(canContinue(step('modalities'), EMPTY_ANSWERS, today)).toBe(true);
    expect(canContinue(step('location'), EMPTY_ANSWERS, today)).toBe(false);
  });

  it('validates birth date, height and weight', () => {
    expect(stepError('birthDate', answers({ birthDate: '20/05/1990' }), today)).toBeUndefined();
    expect(stepError('birthDate', answers({ birthDate: '31/02/1990' }), today)).toBeDefined();
    expect(stepError('birthDate', answers({ birthDate: '01/01/2030' }), today)).toBeDefined();
    expect(stepError('height', answers({ height: '1,75' }), today)).toBeUndefined();
    expect(stepError('height', answers({ height: '175' }), today)).toBeDefined();
    expect(stepError('weight', answers({ weight: '' }), today)).toBeUndefined();
    expect(stepError('weight', answers({ weight: '72,5' }), today)).toBeUndefined();
    expect(stepError('weight', answers({ weight: '5' }), today)).toBeDefined();
    expect(canContinue(step('weight'), answers({ weight: 'abc' }), today)).toBe(false);
  });

  it('masks the typed birth date', () => {
    expect(maskBrDate('2')).toBe('2');
    expect(maskBrDate('2005')).toBe('20/05');
    expect(maskBrDate('20051990')).toBe('20/05/1990');
    expect(maskBrDate('20/05/19901')).toBe('20/05/1990');
  });

  it('toggles multiple choices with an exclusive option and a maximum', () => {
    expect(toggle(['HYPERTENSION'], 'NONE', 'NONE')).toEqual(['NONE']);
    expect(toggle(['NONE'], 'DIABETES', 'NONE')).toEqual(['DIABETES']);
    expect(toggle(['DIABETES'], 'DIABETES', 'NONE')).toEqual([]);
    expect(toggle(['A', 'B', 'C'], 'D', undefined, 3)).toEqual(['A', 'B', 'C']);
  });

  it('screens health answers (OB-08)', () => {
    const safe = answers({ injury: 'NO', pain: 'OCCASIONALLY', healthConditions: ['NONE'], medicalRestriction: 'NO' });
    expect(healthScreening(safe)).toEqual({ orientation: false, clearanceRequired: false });
    expect(healthScreening({ ...safe, medicalRestriction: 'YES' })).toEqual({ orientation: true, clearanceRequired: true });
    expect(healthScreening({ ...safe, medicalRestriction: 'UNKNOWN' })).toEqual({ orientation: true, clearanceRequired: false });
    expect(healthScreening({ ...safe, injury: 'SPINE' }).orientation).toBe(true);
    expect(healthScreening({ ...safe, pain: 'FREQUENTLY' }).orientation).toBe(true);
    expect(healthScreening({ ...safe, healthConditions: ['HYPERTENSION'] }).orientation).toBe(true);
  });
});
