import { View } from 'react-native';

import { ChipGroup, TextField } from '@/ui/inoveo';

import {
  CURRENTLY_TRAINING,
  DAYS_PER_WEEK,
  DEADLINES,
  equipmentOptions,
  HEALTH_CONDITIONS,
  INJURIES,
  LEVELS,
  LOCATIONS,
  maskBrDate,
  MAX_FREE_TEXT_LENGTH,
  MAX_SECONDARY_OBJECTIVES,
  MAX_TARGET_LENGTH,
  MEDICAL_RESTRICTIONS,
  MODALITIES,
  MUSCLE_GROUPS,
  OBJECTIVES,
  PAINS,
  PRACTICE_TIMES,
  SESSION_TIMES,
  SEXES,
  SPLITS,
  toggle,
  TRAINING_TYPES,
  type Answers,
  type StepId,
} from '../model/questions';
import { OptionList, type OptionItem } from './option-list';

/**
 * Corpo de uma pergunta. `choose` grava uma escolha única e pode avançar sozinho (`advance`); `set` só grava.
 * `error` é a mensagem do passo (validação local ou recusa da API).
 */
export function StepBody({
  id,
  answers: a,
  set,
  choose,
  error,
}: {
  id: StepId;
  answers: Answers;
  set: (patch: Partial<Answers>) => void;
  choose: (patch: Partial<Answers>, advance?: boolean) => void;
  error?: string;
}) {
  const single = <V extends string>(options: OptionItem<V>[], value: V | undefined, key: keyof Answers, advance?: (v: V) => boolean) => (
    <OptionList options={options} selected={value ? [value] : []} onSelect={(v) => choose({ [key]: v } as Partial<Answers>, advance ? advance(v) : true)} />
  );
  const description = (value: string, key: keyof Answers, label: string, placeholder: string) => (
    <TextField
      label={label}
      value={value}
      onChangeText={(t) => set({ [key]: t } as Partial<Answers>)}
      placeholder={placeholder}
      multiline
      maxLength={MAX_FREE_TEXT_LENGTH}
      style={{ minHeight: 96 }}
      hint="Opcional."
    />
  );

  switch (id) {
    case 'objective':
      return single(OBJECTIVES, a.objective, 'objective');
    case 'secondaryObjectives':
      return (
        <OptionList
          multiple
          options={OBJECTIVES.filter((o) => o.value !== a.objective)}
          selected={a.secondaryObjectives}
          onSelect={(v) => set({ secondaryObjectives: toggle(a.secondaryObjectives, v, undefined, MAX_SECONDARY_OBJECTIVES) })}
        />
      );
    case 'target':
      return (
        <TextField
          value={a.target}
          onChangeText={(t) => set({ target: t })}
          placeholder="Ex.: chegar aos 80 kg, correr 5 km"
          maxLength={MAX_TARGET_LENGTH}
          hint={`${a.target.length}/${MAX_TARGET_LENGTH}`}
          error={error}
        />
      );
    case 'deadline':
      return single(DEADLINES, a.deadline, 'deadline');
    case 'birthDate':
      return (
        <TextField
          label="Data de nascimento"
          value={a.birthDate}
          onChangeText={(t) => set({ birthDate: maskBrDate(t) })}
          placeholder="DD/MM/AAAA"
          keyboardType="number-pad"
          maxLength={10}
          autoFocus
          error={a.birthDate.length === 10 ? error : undefined}
        />
      );
    case 'sex':
      return single(SEXES, a.sex, 'sex');
    case 'height':
      return (
        <TextField label="Altura (m)" value={a.height} onChangeText={(t) => set({ height: t })} placeholder="1,75" keyboardType="decimal-pad" autoFocus error={error} />
      );
    case 'weight':
      return (
        <TextField label="Peso (kg)" value={a.weight} onChangeText={(t) => set({ weight: t })} placeholder="72,5" keyboardType="decimal-pad" autoFocus error={error} />
      );
    case 'practiceTime':
      return single(PRACTICE_TIMES, a.practiceTime, 'practiceTime');
    case 'level':
      return single(LEVELS, a.level, 'level');
    case 'currentlyTraining':
      return single(CURRENTLY_TRAINING, a.currentlyTraining, 'currentlyTraining');
    case 'modalities':
      return <OptionList multiple options={MODALITIES} selected={a.modalities} onSelect={(v) => set({ modalities: toggle(a.modalities, v) })} />;
    case 'daysPerWeek':
      return single(DAYS_PER_WEEK, a.daysPerWeek, 'daysPerWeek');
    case 'sessionTime':
      return single(SESSION_TIMES, a.sessionTime, 'sessionTime');
    case 'location':
      // Trocar o local limpa os equipamentos da lista anterior.
      return (
        <OptionList
          options={LOCATIONS}
          selected={a.location ? [a.location] : []}
          onSelect={(v) => choose({ location: v, equipment: v === a.location ? a.equipment : [] })}
        />
      );
    case 'equipment':
      return <ChipGroup options={equipmentOptions(a.location)} values={a.equipment} onChange={(v) => set({ equipment: toggle(a.equipment, v) })} />;
    case 'injury':
      return (
        <View style={{ gap: 16 }}>
          {single(INJURIES, a.injury, 'injury', (v) => v === 'NO')}
          {a.injury && a.injury !== 'NO' ? description(a.injuryDescription, 'injuryDescription', 'Quer descrever?', 'Ex.: dor no joelho direito ao agachar') : null}
        </View>
      );
    case 'pain':
      return (
        <View style={{ gap: 16 }}>
          {single(PAINS, a.pain, 'pain', (v) => v === 'NO')}
          {a.pain && a.pain !== 'NO'
            ? description(a.painDescription, 'painDescription', 'Onde dói e em quais movimentos?', 'Ex.: ombro, ao levantar o braço acima da cabeça')
            : null}
        </View>
      );
    case 'healthConditions':
      return (
        <View style={{ gap: 16 }}>
          <OptionList
            multiple
            options={HEALTH_CONDITIONS}
            selected={a.healthConditions}
            onSelect={(v) => set({ healthConditions: toggle(a.healthConditions, v, 'NONE') })}
          />
          {a.healthConditions.some((h) => h !== 'NONE')
            ? description(a.healthConditionDescription, 'healthConditionDescription', 'Quer descrever?', 'Conte o que for importante saber')
            : null}
        </View>
      );
    case 'medicalRestriction':
      return single(MEDICAL_RESTRICTIONS, a.medicalRestriction, 'medicalRestriction');
    case 'trainingTypes':
      return (
        <OptionList multiple options={TRAINING_TYPES} selected={a.trainingTypes} onSelect={(v) => set({ trainingTypes: toggle(a.trainingTypes, v, 'NO_PREFERENCE') })} />
      );
    case 'muscleGroups':
      return <ChipGroup options={MUSCLE_GROUPS} values={a.muscleGroups} onChange={(v) => set({ muscleGroups: toggle(a.muscleGroups, v, 'BALANCED') })} />;
    case 'avoidExercises':
      return (
        <TextField
          value={a.avoidExercises}
          onChangeText={(t) => set({ avoidExercises: t })}
          placeholder="Ex.: burpee, corrida na esteira"
          multiline
          maxLength={MAX_FREE_TEXT_LENGTH}
          style={{ minHeight: 96 }}
          error={error}
        />
      );
    case 'split':
      return single(SPLITS, a.split, 'split');
  }
}
