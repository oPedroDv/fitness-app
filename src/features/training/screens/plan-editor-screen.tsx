import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { bannerMessage, fieldError } from '@/api/errors';
import type { Plan, PlanInput, RecordingType } from '@/api/types';
import { Button, Card, confirm, FieldError, Loading, Muted, Screen, StackHeader, T, TextButton, TextField, useToast } from '@/ui';

import { useArchivePlan, useDeletePlan, usePlan, useSavePlan } from '../api';
import { CatalogSheet, type PickedExercise } from '../components/catalog-sheet';
import { readFieldValues, toFieldValues, type FieldValues } from '../model/fields';
import { plannedFields, RECORDING_TYPE } from '../model/recording';

type Item = { key: number; exerciseId: string; exerciseName: string; recordingType: RecordingType; values: FieldValues; notes?: string };
type WorkoutDraft = { key: number; name: string; items: Item[] };

let nextKey = 1;
const key = () => nextKey++;

function fromPlan(p: Plan): WorkoutDraft[] {
  return (p.workouts ?? []).map((w) => ({
    key: key(),
    name: w.name ?? '',
    items: (w.exercises ?? []).map((item) => ({
      key: key(),
      exerciseId: item.exerciseId!,
      exerciseName: item.exerciseName!,
      recordingType: item.recordingType!,
      values: toFieldValues(plannedFields(item.recordingType), item.planned),
      notes: item.notes,
    })),
  }));
}

const workoutName = (index: number) => `Treino ${String.fromCharCode(65 + (index % 26))}`;

/** UC-TR-03/04/05: criar, editar, arquivar ou excluir um plano (o servidor recebe o plano completo — T-11). */
export function PlanEditorScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const existing = usePlan(id);
  if (id && existing.isPending) return <Loading />;
  return <Editor id={id} plan={existing.data} />;
}

function Editor({ id, plan }: { id?: string; plan?: Plan }) {
  const toast = useToast();
  const save = useSavePlan(id);
  const archive = useArchivePlan();
  const remove = useDeletePlan();
  const [name, setName] = useState(plan?.name ?? '');
  const [workouts, setWorkouts] = useState<WorkoutDraft[]>(() =>
    plan ? fromPlan(plan) : [{ key: key(), name: workoutName(0), items: [] }],
  );
  const [pickingFor, setPickingFor] = useState<number | null>(null);
  const [localErrors, setLocalErrors] = useState<Record<string, string>>({});

  const updateWorkout = (wk: number, change: (w: WorkoutDraft) => WorkoutDraft) =>
    setWorkouts((list) => list.map((w) => (w.key === wk ? change(w) : w)));
  const updateItem = (wk: number, ik: number, change: (i: Item) => Item) =>
    updateWorkout(wk, (w) => ({ ...w, items: w.items.map((i) => (i.key === ik ? change(i) : i)) }));

  const addExercise = (exercise: PickedExercise) => {
    if (pickingFor === null) return;
    updateWorkout(pickingFor, (w) => ({
      ...w,
      items: [...w.items, { key: key(), exerciseId: exercise.id, exerciseName: exercise.name, recordingType: exercise.recordingType, values: {} }],
    }));
    setPickingFor(null);
  };

  const submit = () => {
    const errors: Record<string, string> = {};
    const body: PlanInput = {
      name: name.trim(),
      // Descrição e objetivo vinculado não aparecem no editor; os valores existentes são preservados.
      description: plan?.description,
      goalId: plan?.goalId,
      workouts: workouts.map((w, wi) => ({
        name: w.name.trim(),
        exercises: w.items.map((item, ii) => ({
          exerciseId: item.exerciseId,
          notes: item.notes,
          ...readFieldValues(plannedFields(item.recordingType), item.values, `workouts[${wi}].exercises[${ii}].`, errors),
        })),
      })),
    };
    setLocalErrors(errors);
    if (Object.keys(errors).length) return;
    save.mutate(body, {
      onSuccess: () => {
        toast('Plano salvo');
        router.back();
      },
    });
  };

  const onRemove = async () => {
    if (!id) return;
    if (plan?.usedInSession) {
      if (await confirm('Arquivar plano', 'O plano sai da lista; as sessões feitas com ele continuam no histórico.', 'Arquivar')) {
        archive.mutate(id, { onSuccess: () => { toast('Plano arquivado'); router.back(); } });
      }
    } else if (await confirm('Excluir plano', 'O plano será apagado.', 'Excluir')) {
      remove.mutate(id, { onSuccess: () => { toast('Plano excluído'); router.back(); } });
    }
  };

  const error = (path: string) => localErrors[path] ?? fieldError(save.error, path);

  return (
    <Screen
      padding={16}
      gap={14}
      header={<StackHeader title="Editor de plano" back="‹ Cancelar" onBack={() => router.back()} action="Salvar" onAction={submit} actionDisabled={save.isPending} />}>
      <TextField label="Nome do plano" look="strong" value={name} onChangeText={setName} placeholder="Ex.: Hipertrofia 3x" error={error('name')} />

      {workouts.map((workout, wi) => (
        <View key={workout.key} style={{ gap: 10 }}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8 }}>
            <View style={{ flex: 1 }}>
              <TextField
                label="Nome do treino"
                look="strong"
                value={workout.name}
                onChangeText={(text) => updateWorkout(workout.key, (w) => ({ ...w, name: text }))}
                error={error(`workouts[${wi}].name`)}
              />
            </View>
            {workouts.length > 1 ? (
              <TextButton
                title="Remover"
                tone="muted"
                accessibilityLabel={`Remover ${workout.name}`}
                onPress={() => setWorkouts((list) => list.filter((w) => w.key !== workout.key))}
                style={{ height: 50 }}
              />
            ) : null}
          </View>

          {workout.items.map((item, ii) => {
            const prefix = `workouts[${wi}].exercises[${ii}].`;
            const specs = plannedFields(item.recordingType);
            const itemError = specs.map((s) => error(`${prefix}${s.key}`)).find(Boolean) ?? error(`${prefix}exerciseId`);
            return (
              <Card key={item.key} padding={14} gap={10}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                  <View style={{ flex: 1, gap: 2, paddingTop: 4 }}>
                    <T weight="bold">{ii + 1}. {item.exerciseName}</T>
                    <T variant="small" color="muted">{RECORDING_TYPE[item.recordingType]}</T>
                  </View>
                  <TextButton
                    title="Remover"
                    tone="muted"
                    accessibilityLabel={`Remover ${item.exerciseName}`}
                    onPress={() => updateWorkout(workout.key, (w) => ({ ...w, items: w.items.filter((i) => i.key !== item.key) }))}
                  />
                </View>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  {specs.map((spec) => (
                    <View key={spec.key} style={{ flex: 1, minWidth: 0 }}>
                      <TextField
                        label={spec.label}
                        smallLabel
                        look="cell"
                        background="bg"
                        value={item.values[spec.key] ?? ''}
                        onChangeText={(text) => updateItem(workout.key, item.key, (i) => ({ ...i, values: { ...i.values, [spec.key]: text } }))}
                        keyboardType={spec.integer ? 'number-pad' : 'decimal-pad'}
                        accessibilityLabel={`${spec.label}, ${item.exerciseName}`}
                      />
                    </View>
                  ))}
                </View>
                <FieldError message={itemError} />
              </Card>
            );
          })}
          {workout.items.length === 0 ? <Muted style={{ margin: 4 }}>Este treino ainda não tem exercícios.</Muted> : null}
          <Button title="+ Adicionar exercício" variant="dashed" onPress={() => setPickingFor(workout.key)} />
        </View>
      ))}

      <TextButton
        title="+ Adicionar outro treino"
        onPress={() => setWorkouts((list) => [...list, { key: key(), name: workoutName(list.length), items: [] }])}
        style={{ alignSelf: 'flex-start' }}
      />
      <FieldError message={Object.keys(localErrors).length ? 'Corrija os campos destacados.' : bannerMessage(save.error, [])} />
      <FieldError message={archive.error?.message ?? remove.error?.message} />
      <Button title="Salvar plano" onPress={submit} loading={save.isPending} />
      {id ? (
        <Button
          title={plan?.usedInSession ? 'Arquivar plano' : 'Excluir plano'}
          variant="danger"
          onPress={onRemove}
          loading={archive.isPending || remove.isPending}
        />
      ) : null}
      <CatalogSheet visible={pickingFor !== null} onClose={() => setPickingFor(null)} onPick={addExercise} />
    </Screen>
  );
}
