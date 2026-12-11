import { useState } from 'react';
import { ActivityIndicator, ScrollView, TextInput, View } from 'react-native';

import { bannerMessage, fieldError } from '@/api/errors';
import type { RecordingType } from '@/api/types';
import { BottomSheet, ChipGroup, DSText, Icon, Press, PrimaryButton, TextButton, TextField, useDS } from '@/ui/inoveo';
import { fontFamily } from '@/ui/inoveo/tokens';

import { type MuscleGroup, useCreateCustomExercise, useExerciseSearch } from '../api';
import { MUSCLE_GROUP } from '../model/catalog';
import { RECORDING_TYPE } from '../model/recording';

export type PickedExercise = { id: string; name: string; recordingType: RecordingType };

const TYPES = (Object.keys(RECORDING_TYPE) as RecordingType[]).map((value) => ({ value, label: RECORDING_TYPE[value] }));
const ALL = 'ALL';
const GROUPS = [{ value: ALL, label: 'Todos' }, ...Object.entries(MUSCLE_GROUP).map(([value, label]) => ({ value, label }))];

/**
 * Folha "Exercícios" (protótipo): busca, filtro por grupo muscular, lista com "+" e criação de exercício
 * personalizado (UC-TR-01/02/12).
 */
export function CatalogSheet({
  visible,
  onClose,
  onPick,
}: {
  visible: boolean;
  onClose: () => void;
  onPick: (exercise: PickedExercise) => void;
}) {
  const { c } = useDS();
  const [q, setQ] = useState('');
  const [group, setGroup] = useState<string>(ALL);
  const [creating, setCreating] = useState(false);
  const search = useExerciseSearch(q.trim(), group === ALL ? undefined : (group as MuscleGroup));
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
    <BottomSheet visible={visible} onClose={close} title={creating ? 'Novo exercício' : 'Exercícios'}>
      {creating ? (
        <CreateCustom initialName={q} onCreated={pick} onCancel={() => setCreating(false)} />
      ) : (
        <View style={{ gap: 12, flexShrink: 1 }}>
          <View style={{ justifyContent: 'center' }}>
            <View pointerEvents="none" style={{ position: 'absolute', left: 14, zIndex: 1 }}>
              <Icon name="search" size={22} color={c.text.tertiary} />
            </View>
            <TextInput
              value={q}
              onChangeText={setQ}
              placeholder="Buscar exercício"
              placeholderTextColor={c.text.tertiary}
              accessibilityLabel="Buscar exercício"
              autoCorrect={false}
              style={{
                height: 50,
                borderRadius: 14,
                borderWidth: 1,
                borderColor: c.border.subtle,
                backgroundColor: c.background.input,
                paddingLeft: 44,
                paddingRight: 14,
                color: c.text.primary,
                fontFamily: fontFamily[500],
                fontSize: 15,
              }}
            />
          </View>
          <ChipGroup options={GROUPS} value={group} onChange={setGroup} scroll />
          <ScrollView keyboardShouldPersistTaps="handled" style={{ flexGrow: 0 }}>
            <Press
              onPress={() => setCreating(true)}
              accessibilityRole="button"
              accessibilityLabel="Criar exercício personalizado"
              style={{
                height: 50,
                borderRadius: 14,
                borderWidth: 1.5,
                borderStyle: 'dashed',
                borderColor: c.border.subtle,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                marginBottom: 6,
              }}>
              <Icon name="add" size={20} color={c.brand.primary} />
              <DSText style={{ fontFamily: fontFamily[800], fontSize: 14, color: c.brand.primary }}>Criar exercício personalizado</DSText>
            </Press>
            {search.isPending ? <ActivityIndicator color={c.brand.primary} style={{ paddingVertical: 20 }} /> : null}
            {search.error ? <DSText variant="caption" tone="error">{search.error.message}</DSText> : null}
            {!search.isPending && items.length === 0 ? (
              <DSText tone="secondary" style={{ textAlign: 'center', padding: 20, fontSize: 14 }}>
                Nada encontrado. Crie um exercício personalizado.
              </DSText>
            ) : null}
            {items.map((exercise) => {
              const meta = [
                exercise.custom ? 'Personalizado' : MUSCLE_GROUP[exercise.muscleGroup ?? ''],
                exercise.recordingType ? RECORDING_TYPE[exercise.recordingType] : undefined,
              ]
                .filter(Boolean)
                .join(' · ');
              return (
                <Press
                  key={exercise.id}
                  onPress={() => pick({ id: exercise.id!, name: exercise.name!, recordingType: exercise.recordingType! })}
                  accessibilityRole="button"
                  accessibilityLabel={`Adicionar ${exercise.name}`}
                  pressedScale={1}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: c.border.subtle }}>
                  <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: c.surface.elevated, alignItems: 'center', justifyContent: 'center' }}>
                    <Icon name="fitness-center" size={20} color={c.brand.primary} />
                  </View>
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <DSText style={{ fontFamily: fontFamily[700], fontSize: 15 }}>{exercise.name}</DSText>
                    <DSText variant="caption" tone="secondary" style={{ marginTop: 1 }}>
                      {meta}
                    </DSText>
                  </View>
                  <Icon name="add-circle" size={24} color={c.brand.primary} />
                </Press>
              );
            })}
          </ScrollView>
        </View>
      )}
    </BottomSheet>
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
  const banner = bannerMessage(create.error, ['name', 'recordingType']);
  return (
    <ScrollView keyboardShouldPersistTaps="handled" style={{ flexGrow: 0 }} contentContainerStyle={{ gap: 14 }}>
      <DSText tone="secondary" style={{ fontSize: 13, lineHeight: 19 }}>
        Visível só para você. O tipo de registro não pode ser alterado depois.
      </DSText>
      <TextField label="Nome do exercício" value={name} onChangeText={setName} error={fieldError(create.error, 'name')} />
      <View style={{ gap: 6 }}>
        <DSText variant="label" tone="secondary">Como registrar</DSText>
        <ChipGroup options={TYPES} value={recordingType} onChange={setType} />
        {fieldError(create.error, 'recordingType') ? (
          <DSText variant="caption" tone="error">{fieldError(create.error, 'recordingType')}</DSText>
        ) : null}
      </View>
      {banner ? <DSText variant="caption" tone="error">{banner}</DSText> : null}
      <PrimaryButton
        size="md"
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
