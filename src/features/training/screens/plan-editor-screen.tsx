import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, TextInput, View } from 'react-native';

import { bannerMessage, fieldError } from '@/api/errors';
import type { Plan, PlanInput, RecordingType } from '@/api/types';
import { useToast } from '@/ui';
import { DSScreen, DSStackHeader, DSText, Icon, Press, PrimaryButton, SecondaryButton, TextField, useConfirm, useDS } from '@/ui/inoveo';
import { fontFamily } from '@/ui/inoveo/tokens';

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
  const { c } = useDS();
  if (id && existing.isPending) {
    return (
      <View style={{ flex: 1, backgroundColor: c.background.primary, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={c.brand.primary} />
      </View>
    );
  }
  return <Editor id={id} plan={existing.data} />;
}

function Editor({ id, plan }: { id?: string; plan?: Plan }) {
  const { c } = useDS();
  const toast = useToast();
  const confirm = useConfirm();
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

  const onArchive = async () => {
    if (!id) return;
    if (await confirm('Arquivar plano?', 'O plano sai da lista; as sessões feitas com ele continuam no histórico.', 'Arquivar')) {
      archive.mutate(id, { onSuccess: () => { toast('Plano arquivado'); router.back(); } });
    }
  };
  const onDelete = async () => {
    if (!id) return;
    if (await confirm('Excluir plano?', 'O plano será apagado. Não dá para desfazer.', 'Excluir', { danger: true })) {
      remove.mutate(id, { onSuccess: () => { toast('Plano excluído'); router.back(); } });
    }
  };

  const error = (path: string) => localErrors[path] ?? fieldError(save.error, path);
  const banner = Object.keys(localErrors).length ? 'Corrija os campos destacados.' : bannerMessage(save.error, []);
  const failure = archive.error?.message ?? remove.error?.message;

  return (
    <DSScreen
      padding={20}
      gap={16}
      bottomInset={40}
      header={
        <DSStackHeader
          icon="close"
          backLabel="Cancelar"
          onBack={() => router.back()}
          title={id ? 'Editar plano' : 'Novo plano'}
          right={<PrimaryButton size="md" title="Salvar" loading={save.isPending} onPress={submit} style={{ paddingHorizontal: 18 }} />}
        />
      }>
      <TextField label="Nome do plano" value={name} onChangeText={setName} placeholder="Ex.: Hipertrofia 4x" error={error('name')} />

      {workouts.map((workout, wi) => (
        <View
          key={workout.key}
          style={{ backgroundColor: c.surface.primary, borderWidth: 1, borderColor: c.border.subtle, borderRadius: 22, paddingTop: 12, paddingHorizontal: 12, paddingBottom: 8, gap: 6 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <TextInput
              value={workout.name}
              onChangeText={(text) => updateWorkout(workout.key, (w) => ({ ...w, name: text }))}
              accessibilityLabel="Nome do treino"
              style={{
                flex: 1,
                minWidth: 0,
                height: 44,
                paddingHorizontal: 4,
                borderBottomWidth: 1,
                borderBottomColor: error(`workouts[${wi}].name`) ? c.feedback.error : c.border.subtle,
                color: c.text.primary,
                fontFamily: fontFamily[800],
                fontSize: 17,
              }}
            />
            {workouts.length > 1 ? (
              <Press
                onPress={() => setWorkouts((list) => list.filter((w) => w.key !== workout.key))}
                accessibilityRole="button"
                accessibilityLabel={`Remover ${workout.name}`}
                style={{ width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="delete" size={20} color={c.text.tertiary} />
              </Press>
            ) : null}
          </View>
          {error(`workouts[${wi}].name`) ? (
            <DSText variant="caption" tone="error" style={{ paddingHorizontal: 4 }}>{error(`workouts[${wi}].name`)}</DSText>
          ) : null}
          {workout.items.length === 0 ? (
            <DSText tone="secondary" style={{ fontSize: 13, paddingVertical: 8, paddingHorizontal: 4 }}>
              Nenhum exercício ainda.
            </DSText>
          ) : null}

          {workout.items.map((item, ii) => {
            const prefix = `workouts[${wi}].exercises[${ii}].`;
            const specs = plannedFields(item.recordingType);
            const itemError = specs.map((sp) => error(`${prefix}${sp.key}`)).find(Boolean) ?? error(`${prefix}exerciseId`);
            return (
              <View key={item.key} style={{ paddingHorizontal: 4, paddingVertical: 2, gap: 6 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <DSText numeric style={{ width: 22, fontFamily: fontFamily[800], fontSize: 13, color: c.text.tertiary }}>
                    {ii + 1}
                  </DSText>
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <DSText style={{ fontFamily: fontFamily[600], fontSize: 14 }}>{item.exerciseName}</DSText>
                    <DSText variant="captionSm" tone="tertiary">{RECORDING_TYPE[item.recordingType]}</DSText>
                  </View>
                  <Press
                    onPress={() => updateWorkout(workout.key, (w) => ({ ...w, items: w.items.filter((i) => i.key !== item.key) }))}
                    accessibilityRole="button"
                    accessibilityLabel={`Remover ${item.exerciseName}`}
                    style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}>
                    <Icon name="close" size={18} color={c.text.tertiary} />
                  </Press>
                </View>
                <View style={{ flexDirection: 'row', gap: 6, paddingLeft: 32 }}>
                  {specs.map((spec) => (
                    <View key={spec.key} style={{ flex: 1, minWidth: 0, gap: 3 }}>
                      <DSText numberOfLines={1} style={{ fontFamily: fontFamily[700], fontSize: 10.5, color: c.text.tertiary }}>
                        {spec.label}
                      </DSText>
                      <TextInput
                        value={item.values[spec.key] ?? ''}
                        onChangeText={(text) => updateItem(workout.key, item.key, (i) => ({ ...i, values: { ...i.values, [spec.key]: text } }))}
                        keyboardType={spec.integer ? 'number-pad' : 'decimal-pad'}
                        accessibilityLabel={`${spec.label}, ${item.exerciseName}`}
                        selectTextOnFocus
                        style={{
                          height: 40,
                          borderRadius: 10,
                          borderWidth: 1,
                          borderColor: error(`${prefix}${spec.key}`) ? c.feedback.error : c.border.subtle,
                          backgroundColor: c.background.input,
                          color: c.text.primary,
                          textAlign: 'center',
                          fontFamily: fontFamily[700],
                          fontSize: 15,
                          fontVariant: ['tabular-nums'],
                        }}
                      />
                    </View>
                  ))}
                </View>
                {itemError ? <DSText variant="caption" tone="error" style={{ paddingLeft: 32 }}>{itemError}</DSText> : null}
              </View>
            );
          })}
          <Press
            onPress={() => setPickingFor(workout.key)}
            accessibilityRole="button"
            accessibilityLabel={`Adicionar exercício em ${workout.name}`}
            pressedScale={1}
            style={{ height: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
            <Icon name="add" size={18} color={c.brand.primary} />
            <DSText style={{ fontFamily: fontFamily[700], fontSize: 14, color: c.brand.primary }}>Exercício</DSText>
          </Press>
        </View>
      ))}

      <Press
        onPress={() => setWorkouts((list) => [...list, { key: key(), name: workoutName(list.length), items: [] }])}
        accessibilityRole="button"
        accessibilityLabel="Adicionar treino ao plano"
        style={{ height: 52, borderRadius: 18, borderWidth: 1.5, borderStyle: 'dashed', borderColor: c.border.subtle, alignItems: 'center', justifyContent: 'center' }}>
        <DSText style={{ fontFamily: fontFamily[700], fontSize: 15 }}>Adicionar treino ao plano</DSText>
      </Press>
      {banner ? <DSText variant="caption" tone="error">{banner}</DSText> : null}
      {failure ? <DSText variant="caption" tone="error">{failure}</DSText> : null}
      {id ? (
        <View style={{ gap: 8, marginTop: 8 }}>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <SecondaryButton title="Arquivar" loading={archive.isPending} onPress={onArchive} style={{ flex: 1 }} />
            {plan?.usedInSession ? null : (
              <SecondaryButton title="Excluir" danger loading={remove.isPending} onPress={onDelete} style={{ flex: 1 }} />
            )}
          </View>
          {plan?.usedInSession ? (
            <DSText variant="caption" tone="tertiary">
              Este plano já foi usado em sessões, por isso só pode ser arquivado.
            </DSText>
          ) : null}
        </View>
      ) : null}
      <CatalogSheet visible={pickingFor !== null} onClose={() => setPickingFor(null)} onPick={addExercise} />
    </DSScreen>
  );
}
