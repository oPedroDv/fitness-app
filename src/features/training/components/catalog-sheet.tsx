import { useState } from 'react';
import { ActivityIndicator, ScrollView, TextInput, View } from 'react-native';

import { bannerMessage, fieldError } from '@/api/errors';
import type { RecordingType } from '@/api/types';
import { BottomSheet, DSText, ds, Icon, Press, PrimaryButton, TextButton, useDS } from '@/ui/inoveo';

import { type MuscleGroup, useCreateCustomExercise, useExerciseSearch } from '../api';
import { MUSCLE_GROUP } from '../model/catalog';
import { plannedFields, RECORDING_TYPE } from '../model/recording';

export type PickedExercise = { id: string; name: string; recordingType: RecordingType };

const TYPES = (Object.keys(RECORDING_TYPE) as RecordingType[]).map((value) => ({ value, label: RECORDING_TYPE[value] }));
const ALL = 'ALL';
/** Padding lateral do conteúdo da `BottomSheet`: os chips rolam até a borda da folha. */
const SHEET_PADDING = 20;
const GROUPS = [{ value: ALL, label: 'Todos' }, ...Object.entries(MUSCLE_GROUP).map(([value, label]) => ({ value, label }))];

/** Busca, grupo muscular e modo de criação do catálogo. Fica fora da lista para sobreviver ao fechar da folha. */
function useCatalogState() {
  const [q, setQ] = useState('');
  const [group, setGroup] = useState<string>(ALL);
  const [creating, setCreating] = useState(false);
  return { q, setQ, group, setGroup, creating, setCreating };
}

/**
 * Folha "Exercícios": busca, filtro por grupo muscular, lista com "+" e criação de exercício personalizado
 * (UC-TR-01/02/12).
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

/** Pílula clara de ação secundária, como "Criar squad" (mock "ComGrupos") e "Adicionar exercício" (mock "Sessao"). */
function Pill({ label, onPress }: { label: string; onPress: () => void }) {
  const { c } = useDS();
  return (
    <Press
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      pressedScale={0.96}
      style={{ alignSelf: 'flex-start', height: 40, paddingHorizontal: 16, borderRadius: 20, backgroundColor: c.layer.raised, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <Icon name="add" size={16} color={c.text.primary} />
      <DSText variant="labelStrong">{label}</DSText>
    </Press>
  );
}

/**
 * Busca e lista do catálogo no visual da nova direção (sem tela própria no protótipo): campo em pílula e chips de grupo
 * muscular como no Explorar e em Grupos; exercícios em linhas com divisória (na folha uma placa some no fundo), nome e
 * "grupo · tipo de registro", "+" à direita.
 */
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
  const chips = GROUPS.map((g) => {
    const on = g.value === group;
    return (
      <Press
        key={g.value}
        onPress={() => setGroup(g.value)}
        accessibilityRole="button"
        accessibilityState={{ selected: on }}
        pressedScale={0.96}
        style={{ height: 36, paddingHorizontal: 14, borderRadius: 18, backgroundColor: on ? c.text.primary : c.layer.raised, justifyContent: 'center' }}>
        <DSText variant="labelStrong" style={{ color: on ? c.background.primary : c.text.primary }}>
          {g.label}
        </DSText>
      </Press>
    );
  });
  return (
    <View style={{ gap: 14, flexShrink: 1 }}>
      <View style={{ justifyContent: 'center' }}>
        <View pointerEvents="none" style={{ position: 'absolute', left: 16, zIndex: 1 }}>
          <Icon name="search" size={18} color={c.text.secondary} />
        </View>
        <TextInput
          value={q}
          onChangeText={setQ}
          placeholder="Buscar exercício"
          placeholderTextColor={c.text.secondary}
          accessibilityLabel="Buscar exercício"
          autoCorrect={false}
          returnKeyType="search"
          style={{ ...ds.type.text, height: 48, borderRadius: 24, backgroundColor: c.layer.raised, paddingLeft: 44, paddingRight: 16, color: c.text.primary }}
        />
      </View>
      {panel ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{chips}</View>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          style={{ marginHorizontal: -SHEET_PADDING, flexGrow: 0 }}
          contentContainerStyle={{ paddingHorizontal: SHEET_PADDING, gap: 8 }}>
          {chips}
        </ScrollView>
      )}
      <ScrollView keyboardShouldPersistTaps="handled" style={panel ? { height: 420 } : { flexGrow: 0 }} contentContainerStyle={{ gap: 12, paddingBottom: 4 }}>
        <Pill label="Criar exercício personalizado" onPress={() => setCreating(true)} />
        {search.isPending ? <ActivityIndicator color={c.text.secondary} style={{ paddingVertical: 20 }} /> : null}
        {search.error ? (
          <DSText variant="meta" tone="error">
            {search.error.message}
          </DSText>
        ) : null}
        {search.isSuccess && items.length === 0 ? (
          <DSText variant="meta" style={{ lineHeight: 19 }}>
            Nada encontrado com essa busca. Crie um exercício personalizado.
          </DSText>
        ) : null}
        {items.length ? (
          <View>
            {items.map((exercise, i) => {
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
                  accessibilityLabel={`Adicionar ${exercise.name}, ${meta}`}
                  pressedScale={1}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 14,
                    paddingVertical: 14,
                    borderTopWidth: i ? 1 : 0,
                    borderTopColor: c.border.subtle,
                  }}>
                  <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                    <DSText variant="value" numberOfLines={1}>
                      {exercise.name}
                    </DSText>
                    <DSText variant="meta" numberOfLines={1}>
                      {meta}
                    </DSText>
                  </View>
                  <Icon name="add" size={22} color={c.text.primary} />
                </Press>
              );
            })}
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

/** Novo exercício personalizado: campo do nome e o tipo de registro em lista de opções, como "Quem vê" na publicação. */
function CreateCustom({
  initialName,
  onCreated,
  onCancel,
}: {
  initialName: string;
  onCreated: (exercise: PickedExercise) => void;
  onCancel: () => void;
}) {
  const { c } = useDS();
  const [name, setName] = useState(initialName);
  const [recordingType, setType] = useState<RecordingType | undefined>();
  const create = useCreateCustomExercise();
  const banner = bannerMessage(create.error, ['name', 'recordingType']);
  const nameError = fieldError(create.error, 'name');
  const typeError = fieldError(create.error, 'recordingType');
  return (
    <ScrollView keyboardShouldPersistTaps="handled" style={{ flexGrow: 0 }} contentContainerStyle={{ gap: 20, paddingBottom: 4 }}>
      <DSText variant="textSmall" tone="secondary">
        Visível só para você. O tipo de registro não pode ser alterado depois.
      </DSText>
      <View style={{ gap: 8 }}>
        <DSText variant="label" tone="secondary">
          Nome do exercício
        </DSText>
        <TextInput
          value={name}
          onChangeText={setName}
          accessibilityLabel="Nome do exercício"
          autoCorrect={false}
          style={{
            ...ds.type.text,
            height: 52,
            borderRadius: 16,
            backgroundColor: c.layer.raised,
            paddingHorizontal: 16,
            color: c.text.primary,
            borderWidth: nameError ? 1 : 0,
            borderColor: c.feedback.error,
          }}
        />
        {nameError ? (
          <DSText variant="meta" tone="error">
            {nameError}
          </DSText>
        ) : null}
      </View>
      <View style={{ gap: 10 }}>
        <DSText variant="sectionLabel">Como registrar</DSText>
        <View accessibilityRole="radiogroup" accessibilityLabel="Como registrar">
          {TYPES.map((t, i) => {
            const on = recordingType === t.value;
            const detail = plannedFields(t.value)
              .map((f) => f.label)
              .join(' · ');
            return (
              <Press
                key={t.value}
                onPress={() => setType(t.value)}
                accessibilityRole="radio"
                accessibilityState={{ checked: on }}
                accessibilityLabel={`${t.label}: ${detail}`}
                pressedScale={1}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 14,
                  paddingVertical: 14,
                  borderTopWidth: i ? 1 : 0,
                  borderTopColor: c.border.subtle,
                }}>
                <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                  <DSText variant="value">{t.label}</DSText>
                  <DSText variant="meta" numberOfLines={1}>
                    {detail}
                  </DSText>
                </View>
                <View
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: 11,
                    borderWidth: on ? 2 : 1.5,
                    borderColor: on ? c.text.primary : c.border.strong,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}>
                  {on ? <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: c.text.primary }} /> : null}
                </View>
              </Press>
            );
          })}
        </View>
        {typeError ? (
          <DSText variant="meta" tone="error">
            {typeError}
          </DSText>
        ) : null}
      </View>
      {banner ? (
        <DSText variant="meta" tone="error">
          {banner}
        </DSText>
      ) : null}
      <View style={{ gap: 6 }}>
        <PrimaryButton
          size="sheet"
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
      </View>
    </ScrollView>
  );
}
