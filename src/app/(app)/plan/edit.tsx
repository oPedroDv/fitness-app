import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';

import { bannerMessage, fieldError } from '@/api/errors';
import type { PlanInput, RecordingType } from '@/api/types';
import { useGoals } from '@/features/goals/api';
import { usePlan, useSavePlan } from '@/features/training/api';
import { ExercisePicker, type PickedExercise } from '@/features/training/exercise-picker';
import { ParamFields, readFieldValues, toFieldValues, type FieldValues } from '@/features/training/param-fields';
import { plannedFields } from '@/lib/recording';
import { Body, Button, Card, Choice, ErrorBanner, Loading, Muted, Row, Screen, Section, TextField } from '@/ui/components';
import { space } from '@/ui/theme';

type Item = { key: number; exerciseId: string; exerciseName: string; recordingType: RecordingType; values: FieldValues; notes: string };
type WorkoutDraft = { key: number; name: string; items: Item[] };

let nextKey = 1;
const key = () => nextKey++;

function move<T>(list: T[], index: number, delta: number): T[] {
  const target = index + delta;
  if (target < 0 || target >= list.length) return list;
  const copy = [...list];
  [copy[index], copy[target]] = [copy[target], copy[index]];
  return copy;
}

/** UC-TR-03/04: criar ou reorganizar um plano (o servidor recebe o plano completo — ADR 0013, T-11). */
export default function PlanEditor() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const existing = usePlan(id);
  const goals = useGoals(['ACTIVE']);
  const save = useSavePlan(id);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [goalId, setGoalId] = useState<string>('');
  const [workouts, setWorkouts] = useState<WorkoutDraft[]>([{ key: key(), name: 'Treino A', items: [] }]);
  const [pickingFor, setPickingFor] = useState<number | null>(null);
  const [localErrors, setLocalErrors] = useState<Record<string, string>>({});
  const loaded = useRef(false);

  useEffect(() => {
    const p = existing.data;
    if (!p || loaded.current) return;
    loaded.current = true;
    setName(p.name ?? '');
    setDescription(p.description ?? '');
    setGoalId(p.goalId ?? '');
    setWorkouts(
      (p.workouts ?? []).map((w) => ({
        key: key(),
        name: w.name ?? '',
        items: (w.exercises ?? []).map((item) => ({
          key: key(),
          exerciseId: item.exerciseId!,
          exerciseName: item.exerciseName!,
          recordingType: item.recordingType!,
          values: toFieldValues(plannedFields(item.recordingType), item.planned),
          notes: item.notes ?? '',
        })),
      })),
    );
  }, [existing.data]);

  if (id && existing.isPending) return <Loading />;

  const updateWorkout = (wk: number, change: (w: WorkoutDraft) => WorkoutDraft) =>
    setWorkouts((list) => list.map((w) => (w.key === wk ? change(w) : w)));

  const addExercise = (exercise: PickedExercise) => {
    if (pickingFor === null) return;
    updateWorkout(pickingFor, (w) => ({
      ...w,
      items: [
        ...w.items,
        { key: key(), exerciseId: exercise.id, exerciseName: exercise.name, recordingType: exercise.recordingType, values: {}, notes: '' },
      ],
    }));
    setPickingFor(null);
  };

  const submit = () => {
    const errors: Record<string, string> = {};
    const body: PlanInput = {
      name: name.trim(),
      description: description.trim() || undefined,
      goalId: goalId || undefined,
      workouts: workouts.map((w, wi) => ({
        name: w.name.trim(),
        exercises: w.items.map((item, ii) => ({
          exerciseId: item.exerciseId,
          notes: item.notes.trim() || undefined,
          ...readFieldValues(plannedFields(item.recordingType), item.values, `workouts[${wi}].exercises[${ii}].`, errors),
        })),
      })),
    };
    setLocalErrors(errors);
    if (Object.keys(errors).length) return;
    save.mutate(body, { onSuccess: (plan) => router.replace(`/plan/${plan.id}`) });
  };
  const error = (path: string) => localErrors[path] ?? fieldError(save.error, path);
  const goalOptions = [
    { value: '', label: 'Nenhum' },
    ...(goals.data?.items ?? []).map((g) => ({ value: g.id!, label: g.title! })),
  ];

  return (
    <Screen>
      <TextField label="Nome do plano" value={name} onChangeText={setName} error={error('name')} />
      <TextField label="Descrição (opcional)" value={description} onChangeText={setDescription} multiline error={error('description')} />
      {goalOptions.length > 1 ? (
        <Choice label="Objetivo vinculado (opcional)" options={goalOptions} value={goalId} onChange={setGoalId} error={error('goalId')} />
      ) : null}

      {workouts.map((workout, wi) => (
        <Section key={workout.key} title={`Treino ${wi + 1}`}>
          <Card>
            <TextField
              label="Nome do treino"
              value={workout.name}
              onChangeText={(text) => updateWorkout(workout.key, (w) => ({ ...w, name: text }))}
              error={error(`workouts[${wi}].name`)}
            />
            {workout.items.map((item, ii) => {
              const prefix = `workouts[${wi}].exercises[${ii}].`;
              return (
                <View key={item.key} style={{ gap: space.sm, paddingTop: space.sm }}>
                  <Body style={{ fontWeight: '600' }}>
                    {ii + 1}. {item.exerciseName}
                  </Body>
                  <ParamFields
                    specs={plannedFields(item.recordingType)}
                    values={item.values}
                    onChange={(values) =>
                      updateWorkout(workout.key, (w) => ({
                        ...w,
                        items: w.items.map((it) => (it.key === item.key ? { ...it, values } : it)),
                      }))
                    }
                    errorOf={(field) => error(`${prefix}${field}`)}
                  />
                  <ErrorBanner message={error(`${prefix}exerciseId`)} />
                  <Row>
                    <Button title="Subir" variant="link" onPress={() => updateWorkout(workout.key, (w) => ({ ...w, items: move(w.items, ii, -1) }))} />
                    <Button title="Descer" variant="link" onPress={() => updateWorkout(workout.key, (w) => ({ ...w, items: move(w.items, ii, 1) }))} />
                    <Button
                      title="Remover"
                      variant="link"
                      onPress={() => updateWorkout(workout.key, (w) => ({ ...w, items: w.items.filter((it) => it.key !== item.key) }))}
                    />
                  </Row>
                </View>
              );
            })}
            {workout.items.length === 0 ? <Muted>Sem exercícios.</Muted> : null}
            <Button title="Adicionar exercício" variant="secondary" onPress={() => setPickingFor(workout.key)} />
            <Row>
              <Button title="Mover treino para cima" variant="link" onPress={() => setWorkouts((list) => move(list, wi, -1))} />
              <Button title="Remover treino" variant="link" onPress={() => setWorkouts((list) => list.filter((w) => w.key !== workout.key))} />
            </Row>
          </Card>
        </Section>
      ))}

      <Button
        title="Adicionar treino"
        variant="secondary"
        onPress={() => setWorkouts((list) => [...list, { key: key(), name: `Treino ${String.fromCharCode(65 + list.length)}`, items: [] }])}
      />
      <ErrorBanner message={Object.keys(localErrors).length ? 'Corrija os campos destacados.' : bannerMessage(save.error, [])} />
      <Button title="Salvar plano" onPress={submit} loading={save.isPending} />
      <ExercisePicker visible={pickingFor !== null} onClose={() => setPickingFor(null)} onPick={addExercise} />
    </Screen>
  );
}
