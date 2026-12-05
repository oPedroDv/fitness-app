import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { bannerMessage, fieldError } from '@/api/errors';
import type { RecordingType } from '@/api/types';
import { Button, ChipGroup, FieldError, Loading, Muted, Sheet, SheetTitle, T, TextButton, TextField, useColors } from '@/ui';

import { useCreateCustomExercise, useExerciseSearch } from '../api';
import { MUSCLE_GROUP } from '../model/catalog';
import { RECORDING_TYPE } from '../model/recording';

export type PickedExercise = { id: string; name: string; recordingType: RecordingType };

const TYPES = (Object.keys(RECORDING_TYPE) as RecordingType[]).map((value) => ({ value, label: RECORDING_TYPE[value] }));

/** Folha do catálogo: busca por nome ou grupo (UC-TR-01/02) e criação de exercício personalizado (UC-TR-12). */
export function CatalogSheet({
  visible,
  onClose,
  onPick,
}: {
  visible: boolean;
  onClose: () => void;
  onPick: (exercise: PickedExercise) => void;
}) {
  const c = useColors();
  const [q, setQ] = useState('');
  const [creating, setCreating] = useState(false);
  const search = useExerciseSearch(q.trim());
  const close = () => {
    setCreating(false);
    onClose();
  };
  const pick = (exercise: PickedExercise) => {
    setQ('');
    setCreating(false);
    onPick(exercise);
  };
  const items = search.data?.items ?? [];

  return (
    <Sheet visible={visible} onClose={close} title="Catálogo de exercícios">
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <SheetTitle>{creating ? 'Novo exercício' : 'Catálogo de exercícios'}</SheetTitle>
        <TextButton title="Fechar" onPress={close} />
      </View>
      {creating ? (
        <CreateCustom initialName={q} onCreated={pick} onCancel={() => setCreating(false)} />
      ) : (
        <>
          <TextField
            value={q}
            onChangeText={setQ}
            placeholder="Buscar por nome ou grupo"
            accessibilityLabel="Buscar exercício"
            height={48}
            autoCorrect={false}
          />
          <ScrollView keyboardShouldPersistTaps="handled" style={{ flexGrow: 0 }}>
            {search.isPending ? <Loading /> : null}
            <FieldError message={search.error?.message} />
            {items.map((exercise) => (
              <Pressable
                key={exercise.id}
                onPress={() => pick({ id: exercise.id!, name: exercise.name!, recordingType: exercise.recordingType! })}
                accessibilityRole="button"
                accessibilityLabel={`Adicionar ${exercise.name}`}
                style={({ pressed }) => ({
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 12,
                  minHeight: 56,
                  paddingVertical: 6,
                  borderBottomWidth: 1,
                  borderBottomColor: c.line,
                  opacity: pressed ? 0.7 : 1,
                })}>
                <View style={{ flex: 1, gap: 2 }}>
                  <T weight="semibold">{exercise.name}</T>
                  <T variant="small" color="muted">
                    {[
                      exercise.custom ? 'Personalizado' : MUSCLE_GROUP[exercise.muscleGroup ?? ''],
                      exercise.recordingType ? RECORDING_TYPE[exercise.recordingType] : undefined,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </T>
                </View>
                <T variant="h2" size={22} color="accentInk" accessibilityElementsHidden importantForAccessibility="no">
                  +
                </T>
              </Pressable>
            ))}
            {!search.isPending && items.length === 0 ? <Muted style={{ paddingVertical: 12 }}>Nenhum exercício encontrado.</Muted> : null}
            <TextButton title="+ Criar exercício personalizado" onPress={() => setCreating(true)} />
          </ScrollView>
        </>
      )}
    </Sheet>
  );
}

function CreateCustom({
  initialName,
  onCreated,
  onCancel,
}: {
  initialName: string;
  onCreated: (exercise: PickedExercise) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState(initialName);
  const [recordingType, setType] = useState<RecordingType | undefined>();
  const create = useCreateCustomExercise();
  return (
    <ScrollView keyboardShouldPersistTaps="handled" style={{ flexGrow: 0 }} contentContainerStyle={{ gap: 14 }}>
      <Muted>Visível só para você. O tipo de registro não pode ser alterado depois.</Muted>
      <TextField label="Nome" value={name} onChangeText={setName} error={fieldError(create.error, 'name')} />
      <View style={{ gap: 6 }}>
        <T variant="label" color="muted">Como registrar</T>
        <ChipGroup options={TYPES} value={recordingType} onChange={setType} />
        <FieldError message={fieldError(create.error, 'recordingType')} />
      </View>
      <FieldError message={bannerMessage(create.error, ['name', 'recordingType'])} />
      <Button
        title="Criar e adicionar"
        loading={create.isPending}
        disabled={!recordingType || !name.trim()}
        onPress={() =>
          create.mutate(
            { name: name.trim(), recordingType: recordingType! },
            { onSuccess: (e) => onCreated({ id: e.id!, name: e.name!, recordingType: e.recordingType! }) },
          )
        }
      />
      <TextButton title="Voltar à busca" onPress={onCancel} style={{ alignSelf: 'center' }} />
    </ScrollView>
  );
}
