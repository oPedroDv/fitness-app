/**
 * Perguntas do onboarding (ADR 0024 e ADR 0025 do backend). Regras puras: as duas etapas (a 1, obrigatória, antes do
 * primeiro treino; a 2 em blocos opcionais), perguntas que dependem de outras e a triagem de saúde (OB-08). A família
 * do objetivo e a realidade (OB-05) são decididas pelo backend.
 */
import type { Onboarding } from '@/api/types';
import type { IconName } from '@/ui/inoveo';
import { parseBrDate, parseDecimal } from '@/lib/format';

export type Objective =
  | 'HYPERTROPHY'
  | 'WEIGHT_LOSS'
  | 'BODY_RECOMPOSITION'
  | 'CONDITIONING'
  | 'MUSCULAR_ENDURANCE'
  | 'SPORTS_PERFORMANCE'
  | 'HEALTH'
  | 'MOBILITY';

export const OBJECTIVES: { value: Objective; label: string; description: string; icon: IconName }[] = [
  { value: 'HYPERTROPHY', label: 'Hipertrofia', description: 'Ganhar massa muscular', icon: 'fitness-center' },
  { value: 'WEIGHT_LOSS', label: 'Emagrecimento', description: 'Reduzir gordura corporal', icon: 'local-fire-department' },
  { value: 'BODY_RECOMPOSITION', label: 'Recomposição corporal', description: 'Ganhar músculo e perder gordura', icon: 'autorenew' },
  { value: 'CONDITIONING', label: 'Condicionamento físico', description: 'Mais fôlego no dia a dia', icon: 'directions-run' },
  { value: 'MUSCULAR_ENDURANCE', label: 'Resistência muscular', description: 'Aguentar mais repetições e mais tempo', icon: 'repeat' },
  { value: 'SPORTS_PERFORMANCE', label: 'Performance esportiva', description: 'Render mais no seu esporte', icon: 'emoji-events' },
  { value: 'HEALTH', label: 'Saúde e qualidade de vida', description: 'Sentir-se bem e com energia', icon: 'favorite' },
  { value: 'MOBILITY', label: 'Mobilidade e flexibilidade', description: 'Mover-se com mais liberdade', icon: 'self-improvement' },
];

export const MAX_SECONDARY_OBJECTIVES = 3;
export const MAX_TARGET_LENGTH = 140;
export const MAX_FREE_TEXT_LENGTH = 500;

type Opt<V extends string> = { value: V; label: string };
const opts = <V extends string>(o: Record<V, string>): Opt<V>[] => (Object.keys(o) as V[]).map((value) => ({ value, label: o[value] }));

export type Deadline = 'UP_TO_30_DAYS' | 'TWO_TO_THREE_MONTHS' | 'FOUR_TO_SIX_MONTHS' | 'SIX_TO_TWELVE_MONTHS' | 'NO_DEADLINE';
export const DEADLINES = opts<Deadline>({
  UP_TO_30_DAYS: 'Até 30 dias',
  TWO_TO_THREE_MONTHS: '2 a 3 meses',
  FOUR_TO_SIX_MONTHS: '4 a 6 meses',
  SIX_TO_TWELVE_MONTHS: '6 a 12 meses',
  NO_DEADLINE: 'Sem prazo definido',
});

export type Sex = 'FEMALE' | 'MALE';
export const SEXES = opts<Sex>({ FEMALE: 'Feminino', MALE: 'Masculino' });

export type PracticeTime = 'NEVER' | 'UNDER_3_MONTHS' | 'THREE_TO_SIX_MONTHS' | 'SIX_TO_TWELVE_MONTHS' | 'ONE_TO_TWO_YEARS' | 'OVER_2_YEARS';
export const PRACTICE_TIMES = opts<PracticeTime>({
  NEVER: 'Nunca pratiquei',
  UNDER_3_MONTHS: 'Menos de 3 meses',
  THREE_TO_SIX_MONTHS: 'Entre 3 e 6 meses',
  SIX_TO_TWELVE_MONTHS: 'Entre 6 meses e 1 ano',
  ONE_TO_TWO_YEARS: 'Entre 1 e 2 anos',
  OVER_2_YEARS: 'Mais de 2 anos',
});

export type Level = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
export const LEVELS = opts<Level>({ BEGINNER: 'Iniciante', INTERMEDIATE: 'Intermediário', ADVANCED: 'Avançado' });

export type CurrentlyTraining = 'REGULARLY' | 'IRREGULARLY' | 'NOT_TRAINING';
export const CURRENTLY_TRAINING = opts<CurrentlyTraining>({
  REGULARLY: 'Sim, regularmente',
  IRREGULARLY: 'Sim, mas de forma irregular',
  NOT_TRAINING: 'Não treino atualmente',
});

/** As 5 do perfil atual mais calistenia, natação e outras (OB-07). */
export type Modality =
  | 'STRENGTH_TRAINING'
  | 'FUNCTIONAL_TRAINING'
  | 'RUNNING'
  | 'CYCLING'
  | 'CROSS_TRAINING'
  | 'CALISTHENICS'
  | 'SWIMMING'
  | 'OTHER';
export const MODALITIES = opts<Modality>({
  STRENGTH_TRAINING: 'Musculação',
  FUNCTIONAL_TRAINING: 'Funcional',
  RUNNING: 'Corrida',
  CYCLING: 'Ciclismo',
  CROSS_TRAINING: 'Cross training',
  CALISTHENICS: 'Calistenia',
  SWIMMING: 'Natação',
  OTHER: 'Outras',
});

export type DaysPerWeek = '2' | '3' | '4' | '5' | '6' | '7';
export const DAYS_PER_WEEK = opts<DaysPerWeek>({ '2': '2 dias', '3': '3 dias', '4': '4 dias', '5': '5 dias', '6': '6 dias', '7': 'Todos os dias' });

export type SessionTime = 'UP_TO_30' | 'FROM_30_TO_45' | 'FROM_45_TO_60' | 'FROM_60_TO_90' | 'OVER_90';
export const SESSION_TIMES = opts<SessionTime>({
  UP_TO_30: 'Até 30 minutos',
  FROM_30_TO_45: '30 a 45 minutos',
  FROM_45_TO_60: '45 a 60 minutos',
  FROM_60_TO_90: '60 a 90 minutos',
  OVER_90: 'Mais de 90 minutos',
});

export type Location = 'FULL_GYM' | 'CONDO_GYM' | 'HOME' | 'OUTDOORS' | 'MULTIPLE';
export const LOCATIONS = opts<Location>({
  FULL_GYM: 'Academia completa',
  CONDO_GYM: 'Academia de condomínio',
  HOME: 'Em casa',
  OUTDOORS: 'Ao ar livre',
  MULTIPLE: 'Mais de um ambiente',
});

export type Equipment =
  | 'DUMBBELLS'
  | 'BARBELL'
  | 'BENCH'
  | 'BANDS'
  | 'PULL_UP_BAR'
  | 'BODYWEIGHT'
  | 'TREADMILL'
  | 'STATIONARY_BIKE'
  | 'WEIGHT_MACHINES'
  | 'PARALLEL_BARS';
export const EQUIPMENT_LABEL: Record<Equipment, string> = {
  DUMBBELLS: 'Halteres',
  BARBELL: 'Barra e anilhas',
  BENCH: 'Banco',
  BANDS: 'Elásticos',
  PULL_UP_BAR: 'Barra fixa',
  BODYWEIGHT: 'Peso corporal',
  TREADMILL: 'Esteira',
  STATIONARY_BIKE: 'Bicicleta ergométrica',
  WEIGHT_MACHINES: 'Aparelhos de musculação',
  PARALLEL_BARS: 'Paralelas',
};
const HOME_EQUIPMENT: Equipment[] = ['DUMBBELLS', 'BARBELL', 'BENCH', 'BANDS', 'PULL_UP_BAR', 'BODYWEIGHT', 'TREADMILL', 'STATIONARY_BIKE'];
const EQUIPMENT_BY_LOCATION: Record<Exclude<Location, 'FULL_GYM'>, Equipment[]> = {
  HOME: HOME_EQUIPMENT,
  CONDO_GYM: ['DUMBBELLS', 'BENCH', 'WEIGHT_MACHINES', 'TREADMILL', 'STATIONARY_BIKE', 'BANDS', 'PULL_UP_BAR'],
  OUTDOORS: ['BODYWEIGHT', 'PULL_UP_BAR', 'PARALLEL_BARS', 'BANDS'],
  MULTIPLE: [...HOME_EQUIPMENT, 'WEIGHT_MACHINES', 'PARALLEL_BARS'],
};

/** Q12 depende de Q11: academia completa não pergunta (tem tudo); os outros locais mostram a lista do lugar. */
export function equipmentOptions(location: Location | undefined): Opt<Equipment>[] {
  if (!location || location === 'FULL_GYM') return [];
  return EQUIPMENT_BY_LOCATION[location].map((value) => ({ value, label: EQUIPMENT_LABEL[value] }));
}

export type Injury = 'NO' | 'MUSCLE' | 'JOINT' | 'SPINE' | 'OTHER';
export const INJURIES = opts<Injury>({
  NO: 'Não',
  MUSCLE: 'Sim, lesão muscular',
  JOINT: 'Sim, problema articular',
  SPINE: 'Sim, problema na coluna',
  OTHER: 'Sim, outra condição',
});

export type Pain = 'NO' | 'FREQUENTLY' | 'OCCASIONALLY';
export const PAINS = opts<Pain>({ NO: 'Não', FREQUENTLY: 'Sim, frequentemente', OCCASIONALLY: 'Sim, ocasionalmente' });

/** Q15: lista provisória, a revisar pelo profissional (OB-08). `NONE` é exclusiva. */
export type HealthCondition = 'NONE' | 'HYPERTENSION' | 'DIABETES' | 'HEART' | 'RESPIRATORY' | 'PREGNANCY' | 'OTHER';
export const HEALTH_CONDITIONS = opts<HealthCondition>({
  NONE: 'Nenhuma',
  HYPERTENSION: 'Pressão alta',
  DIABETES: 'Diabetes',
  HEART: 'Problema cardíaco',
  RESPIRATORY: 'Asma ou problema respiratório',
  PREGNANCY: 'Gestação',
  OTHER: 'Outra',
});

export type MedicalRestriction = 'NO' | 'YES' | 'UNKNOWN';
export const MEDICAL_RESTRICTIONS = opts<MedicalRestriction>({ NO: 'Não', YES: 'Sim', UNKNOWN: 'Não sei informar' });

export type TrainingType = 'STRENGTH' | 'ENDURANCE' | 'HIGH_INTENSITY' | 'FUNCTIONAL' | 'MIXED' | 'NO_PREFERENCE';
export const TRAINING_TYPES = opts<TrainingType>({
  STRENGTH: 'Força',
  ENDURANCE: 'Resistência',
  HIGH_INTENSITY: 'Alta intensidade',
  FUNCTIONAL: 'Funcionais',
  MIXED: 'Mistos',
  NO_PREFERENCE: 'Não tenho preferência',
});

export type MuscleGroup =
  | 'CHEST'
  | 'BACK'
  | 'SHOULDERS'
  | 'BICEPS'
  | 'TRICEPS'
  | 'ABS'
  | 'QUADRICEPS'
  | 'HAMSTRINGS'
  | 'GLUTES'
  | 'CALVES'
  | 'BALANCED';
export const MUSCLE_GROUPS = opts<MuscleGroup>({
  CHEST: 'Peitoral',
  BACK: 'Costas',
  SHOULDERS: 'Ombros',
  BICEPS: 'Bíceps',
  TRICEPS: 'Tríceps',
  ABS: 'Abdômen',
  QUADRICEPS: 'Quadríceps',
  HAMSTRINGS: 'Posterior de coxa',
  GLUTES: 'Glúteos',
  CALVES: 'Panturrilhas',
  BALANCED: 'Desenvolvimento equilibrado',
});

export type Split = 'FULL_BODY' | 'UPPER_LOWER' | 'PUSH_PULL_LEGS' | 'BY_MUSCLE_GROUP' | 'SYSTEM_CHOOSES';
export const SPLITS = opts<Split>({
  FULL_BODY: 'Corpo inteiro (Full Body)',
  UPPER_LOWER: 'Superior e inferior (Upper/Lower)',
  PUSH_PULL_LEGS: 'Push/Pull/Legs',
  BY_MUSCLE_GROUP: 'Divisão por grupos musculares',
  SYSTEM_CHOOSES: 'Deixe o sistema escolher',
});

/** Respostas em edição. Textos (data, altura, peso) ficam como digitados até o envio. */
export type Answers = {
  objective?: Objective;
  secondaryObjectives: Objective[];
  target: string;
  deadline?: Deadline;
  birthDate: string;
  sex?: Sex;
  height: string;
  weight: string;
  practiceTime?: PracticeTime;
  level?: Level;
  currentlyTraining?: CurrentlyTraining;
  modalities: Modality[];
  daysPerWeek?: DaysPerWeek;
  sessionTime?: SessionTime;
  location?: Location;
  equipment: Equipment[];
  injury?: Injury;
  injuryDescription: string;
  pain?: Pain;
  painDescription: string;
  healthConditions: HealthCondition[];
  healthConditionDescription: string;
  medicalRestriction?: MedicalRestriction;
  trainingTypes: TrainingType[];
  muscleGroups: MuscleGroup[];
  avoidExercises: string;
  split?: Split;
};

export const EMPTY_ANSWERS: Answers = {
  secondaryObjectives: [],
  target: '',
  birthDate: '',
  height: '',
  weight: '',
  modalities: [],
  equipment: [],
  injuryDescription: '',
  painDescription: '',
  healthConditions: [],
  healthConditionDescription: '',
  trainingTypes: [],
  muscleGroups: [],
  avoidExercises: '',
};

export type Section = 'Objetivo' | 'Você' | 'Experiência' | 'Rotina' | 'Saúde' | 'Preferências';

export type StepId =
  | 'objective'
  | 'secondaryObjectives'
  | 'target'
  | 'deadline'
  | 'birthDate'
  | 'sex'
  | 'height'
  | 'weight'
  | 'practiceTime'
  | 'level'
  | 'currentlyTraining'
  | 'modalities'
  | 'daysPerWeek'
  | 'sessionTime'
  | 'location'
  | 'equipment'
  | 'injury'
  | 'pain'
  | 'healthConditions'
  | 'medicalRestriction'
  | 'trainingTypes'
  | 'muscleGroups'
  | 'avoidExercises'
  | 'split';

export type Step = {
  id: StepId;
  section: Section;
  title: string;
  /** "Por que perguntamos" (uma linha). */
  why: string;
  required: boolean;
  /** Pergunta que só aparece conforme outra resposta. */
  visible?: (a: Answers) => boolean;
};

/**
 * Todas as perguntas, na ordem da revisão em Conta (por seção). A etapa 1 são as obrigatórias (ADR 0025, OE-02); as
 * outras são opcionais e vêm nos blocos da etapa 2. Os textos da etapa 2 dizem para que a resposta serve hoje, sem
 * sugerir ajuste do treino (OE-06, RN-X7).
 */
export const STEPS: Step[] = [
  { id: 'objective', section: 'Objetivo', title: 'Qual é o seu principal objetivo?', why: 'Usamos isso para montar sugestões de treino. Dá para mudar depois na Conta.', required: true },
  { id: 'secondaryObjectives', section: 'Objetivo', title: 'Tem algum objetivo secundário?', why: `Escolha até ${MAX_SECONDARY_OBJECTIVES}. Fica no seu perfil, junto do objetivo principal.`, required: false },
  { id: 'target', section: 'Objetivo', title: 'Existe alguma meta específica?', why: 'Fica no seu perfil, para você lembrar do que é importante.', required: false },
  { id: 'deadline', section: 'Objetivo', title: 'Em quanto tempo gostaria de chegar lá?', why: 'Fica registrado junto da sua meta. Não é uma promessa de resultado.', required: false },
  { id: 'birthDate', section: 'Você', title: 'Qual é a sua data de nascimento?', why: 'Faz parte do seu perfil. Você pode mudar depois em Conta.', required: true },
  { id: 'sex', section: 'Você', title: 'Qual é o seu sexo biológico?', why: 'Opcional. Fica só no seu perfil.', required: false },
  { id: 'height', section: 'Você', title: 'Qual é a sua altura?', why: 'Fica no seu perfil, junto das suas medidas.', required: false },
  { id: 'weight', section: 'Você', title: 'Qual é o seu peso atual?', why: 'Fica como o ponto de partida da sua evolução.', required: false },
  { id: 'practiceTime', section: 'Experiência', title: 'Há quanto tempo você pratica atividade física regularmente?', why: 'Aparece em Corpo, no seu histórico de treino.', required: false },
  { id: 'level', section: 'Experiência', title: 'Como você classifica seu nível de experiência?', why: 'Como você se vê hoje. Fica no seu perfil.', required: false },
  { id: 'currentlyTraining', section: 'Experiência', title: 'Você está treinando atualmente?', why: 'Aparece em Corpo, no seu histórico de treino.', required: false },
  { id: 'modalities', section: 'Experiência', title: 'Qual modalidade você pratica ou quer praticar?', why: 'Pode escolher mais de uma.', required: false },
  { id: 'daysPerWeek', section: 'Rotina', title: 'Quantos dias por semana você consegue treinar?', why: 'Fica no seu perfil, como referência da sua rotina.', required: false },
  { id: 'sessionTime', section: 'Rotina', title: 'Quanto tempo você tem por treino?', why: 'Para o treino caber no tempo que você tem.', required: true },
  { id: 'location', section: 'Rotina', title: 'Onde você pretende treinar?', why: 'Os exercícios dependem do lugar.', required: true },
  {
    id: 'equipment',
    section: 'Rotina',
    title: 'Quais equipamentos você tem?',
    why: 'Marque o que estiver disponível onde você treina.',
    required: false,
    // Antes de escolher o local, conta como visível para o total de perguntas não pular.
    visible: (a) => !a.location || equipmentOptions(a.location).length > 0,
  },
  { id: 'injury', section: 'Saúde', title: 'Você tem alguma lesão ou limitação física hoje?', why: 'Para evitar exercícios inadequados para você.', required: true },
  { id: 'pain', section: 'Saúde', title: 'Você sente dores durante exercícios?', why: 'Para considerar restrições e adaptações.', required: true },
  { id: 'healthConditions', section: 'Saúde', title: 'Tem alguma condição de saúde que possa afetar os exercícios?', why: 'Sua segurança vem antes de qualquer treino.', required: true },
  { id: 'medicalRestriction', section: 'Saúde', title: 'Você tem alguma restrição médica para atividade física?', why: 'Se tiver, vamos orientar você a buscar liberação antes de começar.', required: true },
  { id: 'trainingTypes', section: 'Preferências', title: 'Que tipo de treino você prefere?', why: 'Pode escolher mais de um.', required: false },
  { id: 'muscleGroups', section: 'Preferências', title: 'Quer priorizar algum grupo muscular?', why: 'Pode escolher mais de um.', required: false },
  { id: 'avoidExercises', section: 'Preferências', title: 'Tem exercícios que você prefere evitar?', why: 'Opcional. Escreva do seu jeito.', required: false },
  { id: 'split', section: 'Preferências', title: 'Como prefere dividir seus treinos?', why: 'Se não souber, pode pular.', required: false },
];

export function visibleSteps(a: Answers): Step[] {
  return STEPS.filter((s) => !s.visible || s.visible(a));
}

const stepsOf = (ids: readonly StepId[], a: Answers): Step[] =>
  ids.map((id) => STEPS.find((s) => s.id === id)!).filter((s) => !s.visible || s.visible(a));

/** Etapa 1 (ADR 0025, OE-02): o que escolhe o treino e o que a segurança exige, nesta ordem. */
const FIRST_STEP: StepId[] = ['objective', 'birthDate', 'sessionTime', 'location', 'injury', 'pain', 'healthConditions', 'medicalRestriction'];

export function firstSteps(a: Answers): Step[] {
  return stepsOf(FIRST_STEP, a);
}

/** Blocos da etapa 2 (OE-04), como a API os nomeia. */
export type Block = NonNullable<Onboarding['pendingBlocks']>[number];

export const BLOCK_ORDER: Block[] = ['YOU', 'EXPERIENCE', 'ROUTINE', 'PREFERENCES'];

export const BLOCKS: Record<Block, { title: string; ids: StepId[] }> = {
  YOU: { title: 'Você', ids: ['height', 'weight', 'sex'] },
  EXPERIENCE: { title: 'Experiência', ids: ['level', 'practiceTime', 'currentlyTraining', 'modalities'] },
  ROUTINE: { title: 'Rotina e metas', ids: ['daysPerWeek', 'equipment', 'secondaryObjectives', 'target', 'deadline'] },
  PREFERENCES: { title: 'Preferências', ids: ['trainingTypes', 'muscleGroups', 'avoidExercises', 'split'] },
};

/** Perguntas do bloco; equipamentos só aparecem fora da academia completa. */
export function blockSteps(block: Block, a: Answers): Step[] {
  return stepsOf(BLOCKS[block].ids, a);
}

export const isBlock = (value: unknown): value is Block => typeof value === 'string' && (BLOCK_ORDER as string[]).includes(value);

/** Escolha múltipla com uma opção exclusiva ("Nenhuma", "Não tenho preferência"…): ela desmarca as outras e vice-versa. */
export function toggle<V extends string>(values: V[], value: V, exclusive?: V, max?: number): V[] {
  if (values.includes(value)) return values.filter((v) => v !== value);
  if (exclusive && value === exclusive) return [value];
  const rest = values.filter((v) => v !== exclusive);
  if (max !== undefined && rest.length >= max) return rest;
  return [...rest, value];
}

/** Máscara da data digitada: só algarismos, barras inseridas ("20051990" → "20/05/1990"). */
export function maskBrDate(text: string): string {
  const d = text.replace(/\D/g, '').slice(0, 8);
  if (d.length <= 2) return d;
  if (d.length <= 4) return `${d.slice(0, 2)}/${d.slice(2)}`;
  return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
}

export const HEIGHT_M = { min: 0.5, max: 2.8 };
export const WEIGHT_KG = { min: 20, max: 400 };
const MIN_BIRTH = '1900-01-01';

/** Mensagem de erro do passo, ou `undefined` se pode avançar. Passo opcional vazio sempre avança ("Pular"). */
export function stepError(id: StepId, a: Answers, today: string): string | undefined {
  switch (id) {
    case 'birthDate': {
      const d = parseBrDate(a.birthDate);
      if (d.invalid || !d.value) return 'Use o formato DD/MM/AAAA.';
      if (d.value >= today || d.value < MIN_BIRTH) return 'Informe uma data de nascimento válida.';
      return undefined;
    }
    case 'height': {
      const h = parseDecimal(a.height);
      if (h.invalid || h.value === undefined || h.value < HEIGHT_M.min || h.value > HEIGHT_M.max) return 'Informe a altura em metros, como 1,75.';
      return undefined;
    }
    case 'weight': {
      const w = parseDecimal(a.weight);
      if (w.invalid) return 'Informe o peso em kg, como 72,5.';
      if (w.value !== undefined && (w.value < WEIGHT_KG.min || w.value > WEIGHT_KG.max)) return `O peso deve estar entre ${WEIGHT_KG.min} e ${WEIGHT_KG.max} kg.`;
      return undefined;
    }
    default:
      return undefined;
  }
}

/** O passo tem resposta? (Obrigatória sem resposta trava o Continuar.) */
export function isAnswered(id: StepId, a: Answers): boolean {
  const v = a[id as keyof Answers];
  if (Array.isArray(v)) return v.length > 0;
  if (typeof v === 'string') return v.trim() !== '';
  return v !== undefined;
}

export function canContinue(step: Step, a: Answers, today: string): boolean {
  if (!isAnswered(step.id, a)) return !step.required;
  return stepError(step.id, a, today) === undefined;
}

/**
 * Triagem de saúde (OB-08). `clearanceRequired`: restrição médica declarada, o treino só aparece depois de "Já tenho
 * liberação". `orientation`: qualquer sinal de cuidado, mostra a orientação e um aviso no treino.
 */
export function healthScreening(a: Answers): { orientation: boolean; clearanceRequired: boolean } {
  const clearanceRequired = a.medicalRestriction === 'YES';
  const orientation =
    clearanceRequired ||
    a.medicalRestriction === 'UNKNOWN' ||
    (a.injury !== undefined && a.injury !== 'NO') ||
    a.pain === 'FREQUENTLY' ||
    a.healthConditions.some((c) => c !== 'NONE');
  return { orientation, clearanceRequired };
}
