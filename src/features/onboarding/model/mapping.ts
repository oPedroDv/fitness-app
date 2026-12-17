/**
 * Conversão entre as respostas em edição e o contrato da API (`GET`/`PUT /api/v1/onboarding`), mais o texto de cada
 * resposta na revisão em Conta (OB-01).
 */
import type { Onboarding, OnboardingInput, Profile } from '@/api/types';
import { parseBrDate, parseDecimal, toBrDate } from '@/lib/format';

import {
  CURRENTLY_TRAINING,
  DAYS_PER_WEEK,
  DEADLINES,
  EMPTY_ANSWERS,
  EQUIPMENT_LABEL,
  HEALTH_CONDITIONS,
  INJURIES,
  LEVELS,
  LOCATIONS,
  MEDICAL_RESTRICTIONS,
  MODALITIES,
  MUSCLE_GROUPS,
  OBJECTIVES,
  PAINS,
  PRACTICE_TIMES,
  SESSION_TIMES,
  SEXES,
  SPLITS,
  TRAINING_TYPES,
  type Answers,
  type Block,
  type DaysPerWeek,
  type StepId,
} from './questions';

const text = (value: string) => (value.trim() === '' ? undefined : value.trim());

/** Altura digitada em metros ("1,75") → centímetros com uma casa, como a API guarda. */
function heightCm(meters: string): number | undefined {
  const parsed = parseDecimal(meters).value;
  return parsed === undefined ? undefined : Math.round(parsed * 1000) / 10;
}

const toMeters = (cm: number | undefined) => (cm === undefined ? '' : (cm / 100).toFixed(2).replace('.', ','));

/**
 * Corpo do `PUT`, que substitui todas as respostas. As descrições só vão quando a resposta indica o problema.
 * `medicalClearanceConfirmed` só vale com restrição médica (OB-08). O peso não vai aqui: é uma medição (PD-18).
 * `concludedBlocks`: blocos da etapa 2 terminados neste envio (ADR 0025); os já concluídos continuam.
 */
export function toRequest(a: Answers, medicalClearanceConfirmed = false, concludedBlocks: Block[] = []): OnboardingInput {
  const hasCondition = a.healthConditions.some((h) => h !== 'NONE');
  return {
    objective: a.objective,
    secondaryObjectives: a.secondaryObjectives,
    target: text(a.target),
    deadline: a.deadline,
    birthDate: parseBrDate(a.birthDate).value,
    sex: a.sex,
    heightCm: heightCm(a.height),
    practiceTime: a.practiceTime,
    experienceLevel: a.level,
    currentlyTraining: a.currentlyTraining,
    modalities: a.modalities,
    daysPerWeek: a.daysPerWeek ? Number(a.daysPerWeek) : undefined,
    sessionTime: a.sessionTime,
    location: a.location,
    equipment: a.equipment,
    injury: a.injury,
    injuryDescription: a.injury && a.injury !== 'NO' ? text(a.injuryDescription) : undefined,
    pain: a.pain,
    painDescription: a.pain && a.pain !== 'NO' ? text(a.painDescription) : undefined,
    healthConditions: a.healthConditions,
    healthConditionDescription: hasCondition ? text(a.healthConditionDescription) : undefined,
    medicalRestriction: a.medicalRestriction,
    medicalClearanceConfirmed: a.medicalRestriction === 'YES' && medicalClearanceConfirmed,
    trainingTypes: a.trainingTypes,
    muscleGroups: a.muscleGroups,
    avoidExercises: text(a.avoidExercises),
    split: a.split,
    concludedBlocks,
  };
}

/** A API devolve `null` no que não foi respondido; em edição, não respondido é `undefined`. */
const opt = <T,>(value: T | null | undefined): T | undefined => value ?? undefined;
const list = <T,>(value: T[] | null | undefined): T[] => value ?? [];
const str = (value: string | null | undefined) => value ?? '';

/** Respostas gravadas → respostas em edição (revisão em Conta). */
export function fromResponse(o: Onboarding): Answers {
  return {
    ...EMPTY_ANSWERS,
    objective: opt(o.objective),
    secondaryObjectives: list(o.secondaryObjectives),
    target: str(o.target),
    deadline: opt(o.deadline),
    birthDate: toBrDate(opt(o.birthDate)),
    sex: opt(o.sex),
    height: toMeters(opt(o.heightCm)),
    practiceTime: opt(o.practiceTime),
    level: opt(o.experienceLevel),
    currentlyTraining: opt(o.currentlyTraining),
    modalities: list(o.modalities),
    daysPerWeek: o.daysPerWeek ? (String(o.daysPerWeek) as DaysPerWeek) : undefined,
    sessionTime: opt(o.sessionTime),
    location: opt(o.location),
    equipment: list(o.equipment),
    injury: opt(o.injury),
    injuryDescription: str(o.injuryDescription),
    pain: opt(o.pain),
    painDescription: str(o.painDescription),
    healthConditions: list(o.healthConditions),
    healthConditionDescription: str(o.healthConditionDescription),
    medicalRestriction: opt(o.medicalRestriction),
    trainingTypes: list(o.trainingTypes),
    muscleGroups: list(o.muscleGroups),
    avoidExercises: str(o.avoidExercises),
    split: opt(o.split),
  };
}

/** Conta que já tinha perfil (antes do onboarding): as perguntas de "Você" e da experiência já vêm preenchidas. */
export function fromProfile(p: Profile | undefined): Answers {
  if (!p?.configured) return EMPTY_ANSWERS;
  return {
    ...EMPTY_ANSWERS,
    birthDate: toBrDate(opt(p.birthDate)),
    sex: opt(p.sex),
    height: toMeters(opt(p.heightCm)),
    level: opt(p.experienceLevel),
    modalities: list(p.modalities),
  };
}

/** Q5 e Q7 como texto: em Corpo, a frequência anterior vem do onboarding, sem perguntar de novo (OB-10). */
export function trainingBackground(saved: Onboarding | undefined): { practiceTime?: string; currentlyTraining?: string } {
  if (!saved?.completed) return {};
  const a = fromResponse(saved);
  return { practiceTime: answerLabel('practiceTime', a), currentlyTraining: answerLabel('currentlyTraining', a) };
}

const FIELD_STEP: Partial<Record<string, StepId>> = {
  heightCm: 'height',
  experienceLevel: 'level',
  injuryDescription: 'injury',
  painDescription: 'pain',
  healthConditionDescription: 'healthConditions',
  medicalClearanceConfirmed: 'medicalRestriction',
};

/** Pergunta do campo recusado pela API ("modalities[0]" → `modalities`), para voltar a ela. */
export function stepOfField(field: string, steps: readonly { id: StepId }[]): StepId | undefined {
  const name = field.replace(/\[\d+\]$/, '');
  const id = FIELD_STEP[name] ?? (name as StepId);
  return steps.some((s) => s.id === id) ? id : undefined;
}

type Labeled = { value: string; label: string }[];
const OPTIONS: Partial<Record<StepId, Labeled>> = {
  objective: OBJECTIVES,
  secondaryObjectives: OBJECTIVES,
  deadline: DEADLINES,
  sex: SEXES,
  practiceTime: PRACTICE_TIMES,
  level: LEVELS,
  currentlyTraining: CURRENTLY_TRAINING,
  modalities: MODALITIES,
  daysPerWeek: DAYS_PER_WEEK,
  sessionTime: SESSION_TIMES,
  location: LOCATIONS,
  equipment: Object.entries(EQUIPMENT_LABEL).map(([value, label]) => ({ value, label })),
  injury: INJURIES,
  pain: PAINS,
  healthConditions: HEALTH_CONDITIONS,
  medicalRestriction: MEDICAL_RESTRICTIONS,
  trainingTypes: TRAINING_TYPES,
  muscleGroups: MUSCLE_GROUPS,
  split: SPLITS,
};

/** A resposta como texto, para a lista de revisão; `undefined` = não respondida. */
export function answerLabel(id: StepId, a: Answers): string | undefined {
  const value = a[id as keyof Answers];
  const options = OPTIONS[id];
  if (options) {
    const values = Array.isArray(value) ? value : value == null ? [] : [value];
    const labels = values.map((v) => options.find((o) => o.value === v)?.label ?? String(v));
    return labels.length > 0 ? labels.join(', ') : undefined;
  }
  if (typeof value !== 'string' || value.trim() === '') return undefined;
  if (id === 'height') return `${value} m`;
  if (id === 'weight') return `${value} kg`;
  return value.trim();
}
