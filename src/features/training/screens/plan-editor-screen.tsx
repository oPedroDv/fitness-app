import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, TextInput, View } from 'react-native';

import { bannerMessage, fieldError } from '@/api/errors';
import type { Plan, PlanInput } from '@/api/types';
import { useToast } from '@/ui';
import { cardSurface, DSScreen, DSStackHeader, DSText, ds, Icon, Press, PrimaryButton, SecondaryButton, TextField, useConfirm, useDS, useWideLayout } from '@/ui/inoveo';

import { useArchivePlan, useDeletePlan, usePlan, useSavePlan } from '../api';
import { CatalogSheet, type PickedExercise } from '../components/catalog-sheet';
import { PlanEditorWide } from '../components/plan-editor-wide';
import type { PlanItemDraft, WorkoutDraft } from '../model/draft';
import { readFieldValues, toFieldValues } from '../model/fields';
import { plannedFields, RECORDING_TYPE } from '../model/recording';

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
        <ActivityIndicator color={c.text.secondary} />
      </View>
    );
  }
  return <Editor id={id} plan={existing.data} />;
}

function Editor({ id, plan }: { id?: string; plan?: Plan }) {
  const { c } = useDS();
  const wide = useWideLayout();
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
  const updateItem = (wk: number, ik: number, change: (i: PlanItemDraft) => PlanItemDraft) =>
    updateWorkout(wk, (w) => ({ ...w, items: w.items.map((i) => (i.key === ik ? change(i) : i)) }));

  const addExercise = (wk: number, exercise: PickedExercise) =>
    updateWorkout(wk, (w) => ({
      ...w,
      items: [...w.items, { key: key(), exerciseId: exercise.id, exerciseName: exercise.name, recordingType: exercise.recordingType, values: {} }],
    }));
  const removeItem = (wk: number, ik: number) => updateWorkout(wk, (w) => ({ ...w, items: w.items.filter((i) => i.key !== ik) }));
  const addWorkout = () => {
    const added: WorkoutDraft = { key: key(), name: workoutName(workouts.length), items: [] };
    setWorkouts((list) => [...list, added]);
    return added.key;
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

  if (wide) {
    return (
      <PlanEditorWide
        name={name}
        onName={setName}
        workouts={workouts}
        error={error}
        banner={banner}
        failure={failure}
        saving={save.isPending}
        onCancel={() => router.back()}
        onSave={submit}
        onRenameWorkout={(wk, text) => updateWorkout(wk, (w) => ({ ...w, name: text }))}
        onRemoveWorkout={(wk) => setWorkouts((list) => list.filter((w) => w.key !== wk))}
        onAddWorkout={addWorkout}
        onAddExercise={addExercise}
        onRemoveItem={removeItem}
        onChangeValue={(wk, ik, field, text) => updateItem(wk, ik, (i) => ({ ...i, values: { ...i.values, [field]: text } }))}
        existing={id ? { usedInSession: !!plan?.usedInSession, archiving: archive.isPending, deleting: remove.isPending, onArchive, onDelete } : undefined}
      />
    );
  }

  return (
    <DSScreen
      padding={ds.layout.screenMargin}
      gap={ds.layout.groupGap}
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
          style={{ ...cardSurface(c), paddingTop: ds.spacing.md, paddingHorizontal: ds.spacing.md, paddingBottom: ds.spacing.sm, gap: 6 }}>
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
                ...ds.type.cardTitle,
                lineHeight: undefined,
              }}
            />
            {workouts.length > 1 ? (
              <Press
                onPress={() => setWorkouts((list) => list.filter((w) => w.key !== workout.key))}
                accessibilityRole="button"
                accessibilityLabel={`Remover ${workout.name}`}
                style={{ width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="delete" size={20} color={c.text.secondary} />
              </Press>
            ) : null}
          </View>
          {error(`workouts[${wi}].name`) ? (
            <DSText variant="meta" tone="error" style={{ paddingHorizontal: ds.spacing.xs }}>
              {error(`workouts[${wi}].name`)}
            </DSText>
          ) : null}
          {workout.items.length === 0 ? (
            <DSText variant="meta" style={{ paddingVertical: ds.spacing.sm, paddingHorizontal: ds.spacing.xs }}>
              Nenhum exercício ainda. Toque em “Exercício” para escolher do catálogo.
            </DSText>
          ) : null}

          {workout.items.map((item, ii) => {
            const prefix = `workouts[${wi}].exercises[${ii}].`;
            const specs = plannedFields(item.recordingType);
            const itemError = specs.map((sp) => error(`${prefix}${sp.key}`)).find(Boolean) ?? error(`${prefix}exerciseId`);
            return (
              <View key={item.key} style={{ paddingHorizontal: 4, paddingVertical: 2, gap: 6 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <DSText variant="meta" numeric style={{ width: 22 }}>
                    {ii + 1}
                  </DSText>
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <DSText variant="text">{item.exerciseName}</DSText>
                    <DSText variant="meta">{RECORDING_TYPE[item.recordingType]}</DSText>
                  </View>
                  <Press
                    onPress={() => removeItem(workout.key, item.key)}
                    accessibilityRole="button"
                    accessibilityLabel={`Remover ${item.exerciseName}`}
                    style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}>
                    <Icon name="close" size={18} color={c.text.secondary} />
                  </Press>
                </View>
                <View style={{ flexDirection: 'row', gap: 6, paddingLeft: 32 }}>
                  {specs.map((spec) => (
                    <View key={spec.key} style={{ flex: 1, minWidth: 0, gap: 3, justifyContent: 'flex-end' }}>
                      <DSText variant="meta" numberOfLines={2}>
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
                          ...ds.type.cardTitle,
                          lineHeight: undefined,
                          borderRadius: 10,
                          borderWidth: 1,
                          borderColor: error(`${prefix}${spec.key}`) ? c.feedback.error : 'transparent',
                          backgroundColor: c.layer.raised,
                          color: c.text.primary,
                          textAlign: 'center',
                          fontVariant: ['tabular-nums'],
                        }}
                      />
                    </View>
                  ))}
                </View>
                {itemError ? (
                  <DSText variant="meta" tone="error" style={{ paddingLeft: 32 }}>
                    {itemError}
                  </DSText>
                ) : null}
              </View>
            );
          })}
          <Press
            onPress={() => setPickingFor(workout.key)}
            accessibilityRole="button"
            accessibilityLabel={`Adicionar exercício em ${workout.name}`}
            pressedScale={1}
            style={{ height: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
            <Icon name="add" size={18} color={c.text.secondary} />
            <DSText variant="meta">Exercício</DSText>
          </Press>
        </View>
      ))}

      <SecondaryButton
        title="Adicionar treino ao plano"
        icon="add"
        onPress={addWorkout}
      />
      {banner ? (
        <DSText variant="meta" tone="error">
          {banner}
        </DSText>
      ) : null}
      {failure ? (
        <DSText variant="meta" tone="error">
          {failure}
        </DSText>
      ) : null}
      {id ? (
        <View style={{ gap: ds.spacing.sm, marginTop: ds.spacing.xl }}>
          <View style={{ flexDirection: 'row', gap: ds.spacing.md }}>
            <SecondaryButton title="Arquivar" loading={archive.isPending} onPress={onArchive} style={{ flex: 1 }} />
            {plan?.usedInSession ? null : (
              <SecondaryButton title="Excluir" danger loading={remove.isPending} onPress={onDelete} style={{ flex: 1 }} />
            )}
          </View>
          {plan?.usedInSession ? (
            <DSText variant="meta">
              Este plano já foi usado em sessões, por isso só pode ser arquivado.
            </DSText>
          ) : null}
        </View>
      ) : null}
      <CatalogSheet visible={pickingFor !== null} onClose={() => setPickingFor(null)} onPick={(exercise) => {
        if (pickingFor !== null) addExercise(pickingFor, exercise);
        setPickingFor(null);
      }} />
    </DSScreen>
  );
}
