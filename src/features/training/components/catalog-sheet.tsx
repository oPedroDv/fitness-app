import { useState } from 'react';
import { ActivityIndicator, ScrollView, TextInput, View } from 'react-native';

import { bannerMessage, fieldError } from '@/api/errors';
import type { RecordingType } from '@/api/types';
import { BottomSheet, ChipGroup, DSText, ds, EmptyState, Icon, Press, PrimaryButton, SecondaryButton, TextButton, TextField, useDS } from '@/ui/inoveo';

import { type MuscleGroup, useCreateCustomExercise, useExerciseSearch } from '../api';
import { MUSCLE_GROUP } from '../model/catalog';
import { RECORDING_TYPE } from '../model/recording';

export type PickedExercise = { id: string; name: string; recordingType: RecordingType };

const TYPES = (Object.keys(RECORDING_TYPE) as RecordingType[]).map((value) => ({ value, label: RECORDING_TYPE[value] }));
const ALL = 'ALL';
const GROUPS = [{ value: ALL, label: 'Todos' }, ...Object.entries(MUSCLE_GROUP).map(([value, label]) => ({ value, label }))];

/** Busca, grupo muscular e modo de criação do catálogo. Fica fora da lista para sobreviver ao fechar da folha. */
function useCatalogState() {
  const [q, setQ] = useState('');
  const [group, setGroup] = useState<string>(ALL);
  const [creating, setCreating] = useState(false);
  return { q, setQ, group, setGroup, creating, setCreating };
}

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
  const state = useCatalogState();
  const close = () => {
    state.setCreating(false);
    onClose();
  };
  return (
    <BottomSheet visible={visible} onClose={close} title={state.creating ? 'Novo exercício' : 'Exercícios'}>
      <Catalog
        state={state}
        onPick={(exercise) => {
          state.setQ('');
          onPick(exercise);
        }}
      />
    </BottomSheet>
  );
}

/** Catálogo sempre à vista ao lado do plano, em tela larga (web). A busca fica depois de adicionar. */
export function CatalogPanel({ onPick }: { onPick: (exercise: PickedExercise) => void }) {
  const { c } = useDS();
  const state = useCatalogState();
  return (
    <View role="complementary" aria-label="Catálogo de exercícios" style={{ borderRadius: ds.radius.hero, borderWidth: 1, borderColor: c.border.subtle, padding: ds.spacing.xl, gap: ds.spacing.lg }}>
      <DSText variant="sectionTitle" accessibilityRole="header">
        {state.creating ? 'Novo exercício' : 'Catálogo'}
      </DSText>
      <Catalog state={state} onPick={onPick} panel />
    </View>
  );
}

function Catalog({ state, onPick, panel }: { state: ReturnType<typeof useCatalogState>; onPick: (exercise: PickedExercise) => void; panel?: boolean }) {
  const { c } = useDS();
  const { q, setQ, group, setGroup, creating, setCreating } = state;
  const search = useExerciseSearch(q.trim(), group === ALL ? undefined : (group as MuscleGroup));
  const pick = (exercise: PickedExercise) => {
    setCreating(false);
    onPick(exercise);
  };
  const items = search.data?.items ?? [];

  if (creating) return <CreateCustom initialName={q} onCreated={pick} onCancel={() => setCreating(false)} />;
  return (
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
            ...ds.type.text,
            lineHeight: undefined,
            height: 50,
            borderRadius: ds.radius.control,
            backgroundColor: c.layer.raised,
            paddingLeft: 44,
            paddingRight: 14,
            color: c.text.primary,
          }}
        />
      </View>
      <ChipGroup options={GROUPS} value={group} onChange={setGroup} scroll={!panel} />
      <ScrollView keyboardShouldPersistTaps="handled" style={panel ? { height: 420 } : { flexGrow: 0 }}>
        <SecondaryButton title="Criar exercício personalizado" icon="add" onPress={() => setCreating(true)} style={{ marginBottom: 6 }} />
        {search.isPending ? <ActivityIndicator color={c.text.secondary} style={{ paddingVertical: 20 }} /> : null}
        {search.error ? (
          <DSText variant="meta" tone="error">
            {search.error.message}
          </DSText>
        ) : null}
        {!search.isPending && items.length === 0 ? (
          <EmptyState inline icon="search" message="Nada encontrado com essa busca. Crie um exercício personalizado." />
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
              <View style={{ width: 40, height: 40, borderRadius: ds.radius.control, backgroundColor: ds.alpha(c.data.training, 0.16), alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="fitness-center" size={20} color={c.data.training} />
              </View>
              <View style={{ flex: 1, minWidth: 0 }}>
                <DSText variant="text">{exercise.name}</DSText>
                <DSText variant="meta" style={{ marginTop: 2 }}>
                  {meta}
                </DSText>
              </View>
              <Icon name="add-circle-outline" size={24} color={c.text.secondary} />
            </Press>
          );
        })}
      </ScrollView>
    </View>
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
      <DSText variant="meta">Visível só para você. O tipo de registro não pode ser alterado depois.</DSText>
      <TextField label="Nome do exercício" value={name} onChangeText={setName} error={fieldError(create.error, 'name')} />
      <View style={{ gap: 6 }}>
        <DSText variant="meta">Como registrar</DSText>
        <ChipGroup options={TYPES} value={recordingType} onChange={setType} />
        {fieldError(create.error, 'recordingType') ? (
          <DSText variant="meta" tone="error">
            {fieldError(create.error, 'recordingType')}
          </DSText>
        ) : null}
      </View>
      {banner ? (
        <DSText variant="meta" tone="error">
          {banner}
        </DSText>
      ) : null}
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
