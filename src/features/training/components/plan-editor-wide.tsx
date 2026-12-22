import { useState } from 'react';
import { TextInput, useWindowDimensions, View } from 'react-native';

import { splitWorkoutName } from '@/lib/format';
import { cardSurface, DSScreen, DSText, ds, Icon, Press, PrimaryButton, SecondaryButton, useDS } from '@/ui/inoveo';

import type { PlanItemDraft, WorkoutDraft } from '../model/draft';
import { type FieldKey, plannedFields, RECORDING_TYPE } from '../model/recording';
import { CatalogPanel, type PickedExercise } from './catalog-sheet';

/** Colunas da tabela: as do tipo mais comum (repetições e carga). Os outros tipos mostram o rótulo em cada campo. */
const COLUMNS = plannedFields('STRENGTH');
/** Largura de cada coluna: menor quando a janela aperta a tabela entre a borda e o catálogo. */
const columnWidth = (compact: boolean) => (compact ? 66 : 92);

type Props = {
  name: string;
  onName: (text: string) => void;
  workouts: WorkoutDraft[];
  error: (path: string) => string | undefined;
  banner?: string | null;
  failure?: string;
  saving: boolean;
  onCancel: () => void;
  onSave: () => void;
  onRenameWorkout: (workout: number, text: string) => void;
  onRemoveWorkout: (workout: number) => void;
  /** Cria um treino vazio e devolve a chave dele. */
  onAddWorkout: () => number;
  onAddExercise: (workout: number, exercise: PickedExercise) => void;
  onRemoveItem: (workout: number, item: number) => void;
  onChangeValue: (workout: number, item: number, field: FieldKey, text: string) => void;
  /** Só ao editar um plano salvo. */
  existing?: { usedInSession: boolean; archiving: boolean; deleting: boolean; onArchive: () => void; onDelete: () => void };
};

/**
 * Editor de plano em tela larga (web; mock "Plano" da página Versão web do canvas): um treino por vez em abas, os
 * exercícios em tabela e o catálogo sempre à vista. O estado e o envio são os de `PlanEditorScreen`.
 */
export function PlanEditorWide(p: Props) {
  const { c } = useDS();
  const compact = useWindowDimensions().width < 1240;
  const [activeKey, setActiveKey] = useState<number | null>(null);
  const found = p.workouts.findIndex((w) => w.key === activeKey);
  const wi = found < 0 ? 0 : found;
  const workout = p.workouts[wi];
  const itemError = (w: number, item: PlanItemDraft, i: number) => {
    const prefix = `workouts[${w}].exercises[${i}].`;
    return plannedFields(item.recordingType).map((f) => p.error(prefix + f.key)).find(Boolean) ?? p.error(`${prefix}exerciseId`);
  };
  const hasError = (w: WorkoutDraft, i: number) => !!p.error(`workouts[${i}].name`) || w.items.some((item, ii) => !!itemError(i, item, ii));

  return (
    <DSScreen padding={ds.wide.margin} gap={28} bottomInset={72} maxWidth={ds.wide.content}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: ds.spacing.xl, paddingTop: 28 }}>
        <View style={{ flex: 1, minWidth: 0, gap: 6 }}>
          <DSText variant="label" tone="secondary">
            {p.existing ? 'Nome do plano' : 'Nome do novo plano'}
          </DSText>
          <TextInput
            value={p.name}
            onChangeText={p.onName}
            placeholder="Ex.: Hipertrofia 4x"
            placeholderTextColor={c.text.tertiary}
            accessibilityLabel="Nome do plano"
            style={{
              ...ds.type.planWide,
              lineHeight: undefined,
              height: 64,
              paddingBottom: 10,
              borderBottomWidth: 1,
              borderBottomColor: p.error('name') ? c.feedback.error : c.border.strong,
              color: c.text.primary,
            }}
          />
          {p.error('name') ? (
            <DSText variant="meta" tone="error">
              {p.error('name')}
            </DSText>
          ) : null}
        </View>
        <SecondaryButton title="Cancelar" onPress={p.onCancel} style={{ height: 54, paddingHorizontal: 24 }} />
        <PrimaryButton title="Salvar plano" loading={p.saving} onPress={p.onSave} />
      </View>
      {p.banner || p.failure ? (
        <DSText variant="label" tone="error" accessibilityRole="alert">
          {p.banner ?? p.failure}
        </DSText>
      ) : null}

      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: ds.spacing.xl }}>
        <View style={{ flex: 1, minWidth: 0, gap: 20 }}>
          <View accessibilityRole="tablist" accessibilityLabel="Treinos do plano" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            {p.workouts.map((w, i) => {
              const on = i === wi;
              const sets = w.items.reduce((sum, item) => sum + (parseInt(item.values.sets ?? '', 10) || 0), 0);
              const count = `${w.items.length} ${w.items.length === 1 ? 'exercício' : 'exercícios'}`;
              const wrong = hasError(w, i);
              return (
                <Press
                  key={w.key}
                  onPress={() => setActiveKey(w.key)}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: on }}
                  accessibilityLabel={`${w.name || 'Treino sem nome'}, ${wrong ? 'corrigir campos' : count}`}
                  pressedScale={0.98}
                  style={{
                    flexGrow: 1,
                    flexBasis: 150,
                    maxWidth: 260,
                    height: 76,
                    paddingHorizontal: 14,
                    justifyContent: 'center',
                    gap: 3,
                    borderRadius: 20,
                    borderWidth: 1,
                    borderColor: wrong ? c.feedback.error : on ? c.text.primary : c.border.subtle,
                    backgroundColor: on ? c.text.primary : 'transparent',
                  }}>
                  <DSText variant="cardTitle" numberOfLines={1} style={{ color: on ? c.background.primary : c.text.primary }}>
                    {splitWorkoutName(w.name)[0] || 'Sem nome'}
                  </DSText>
                  <DSText variant="meta" numeric numberOfLines={1} style={{ color: on ? ds.alpha(c.background.primary, 0.72) : c.text.secondary }}>
                    {wrong ? 'Corrigir campos' : sets ? `${count} · ${sets} séries` : count}
                  </DSText>
                </Press>
              );
            })}
            <Press
              onPress={() => setActiveKey(p.onAddWorkout())}
              accessibilityRole="button"
              accessibilityLabel="Adicionar treino ao plano"
              style={{ width: 76, height: 76, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: c.layer.raised }}>
              <Icon name="add" size={22} color={c.text.primary} />
            </Press>
          </View>

          {workout ? (
            <View style={{ ...cardSurface(c), borderRadius: ds.radius.hero, padding: compact ? 20 : ds.wide.cardPadding, gap: ds.spacing.lg }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: ds.spacing.md }}>
                <TextInput
                  value={workout.name}
                  onChangeText={(text) => p.onRenameWorkout(workout.key, text)}
                  accessibilityLabel="Nome do treino"
                  placeholder="Nome do treino"
                  placeholderTextColor={c.text.tertiary}
                  style={{
                    ...ds.type.sectionTitle,
                    lineHeight: undefined,
                    flex: 1,
                    minWidth: 0,
                    height: 44,
                    borderBottomWidth: 1,
                    borderBottomColor: p.error(`workouts[${wi}].name`) ? c.feedback.error : c.border.subtle,
                    color: c.text.primary,
                  }}
                />
                {p.workouts.length > 1 ? (
                  <Press
                    onPress={() => p.onRemoveWorkout(workout.key)}
                    accessibilityRole="button"
                    accessibilityLabel={`Remover ${workout.name}`}
                    style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' }}>
                    <Icon name="delete" size={20} color={c.text.secondary} />
                  </Press>
                ) : null}
              </View>
              {p.error(`workouts[${wi}].name`) ? (
                <DSText variant="meta" tone="error">
                  {p.error(`workouts[${wi}].name`)}
                </DSText>
              ) : null}
              {workout.items.length ? (
                <View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingBottom: 10 }}>
                    <DSText variant="meta" style={{ flex: 1 }}>
                      Exercício
                    </DSText>
                    {COLUMNS.map((col) => (
                      <DSText key={col.key} variant="meta" style={{ width: columnWidth(compact), textAlign: 'center' }}>
                        {col.label}
                      </DSText>
                    ))}
                    <View style={{ width: 44 }} />
                  </View>
                  {workout.items.map((item, ii) => (
                    <ItemRow
                      key={item.key}
                      item={item}
                      compact={compact}
                      invalid={(field) => !!p.error(`workouts[${wi}].exercises[${ii}].${field}`)}
                      message={itemError(wi, item, ii)}
                      onChange={(field, text) => p.onChangeValue(workout.key, item.key, field, text)}
                      onRemove={() => p.onRemoveItem(workout.key, item.key)}
                    />
                  ))}
                </View>
              ) : (
                <DSText variant="text" tone="secondary" style={{ paddingVertical: ds.spacing.sm }}>
                  Nenhum exercício neste treino. Escolha no catálogo ao lado.
                </DSText>
              )}
            </View>
          ) : null}

          {p.existing ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: ds.spacing.md }}>
              <SecondaryButton title="Arquivar plano" loading={p.existing.archiving} onPress={p.existing.onArchive} />
              {p.existing.usedInSession ? (
                <DSText variant="meta" style={{ flex: 1 }}>
                  Este plano já foi usado em sessões, por isso só pode ser arquivado.
                </DSText>
              ) : (
                <SecondaryButton title="Excluir plano" danger loading={p.existing.deleting} onPress={p.existing.onDelete} />
              )}
            </View>
          ) : null}
        </View>

        <View style={{ width: compact ? 300 : 340 }}>
          <CatalogPanel onPick={(exercise) => workout && p.onAddExercise(workout.key, exercise)} />
        </View>
      </View>
    </DSScreen>
  );
}

function ItemRow({
  item,
  compact,
  invalid,
  message,
  onChange,
  onRemove,
}: {
  item: PlanItemDraft;
  compact: boolean;
  invalid: (field: FieldKey) => boolean;
  message?: string;
  onChange: (field: FieldKey, text: string) => void;
  onRemove: () => void;
}) {
  const { c } = useDS();
  const column = columnWidth(compact);
  const specs = plannedFields(item.recordingType);
  // Séries e repetições caem nas colunas da tabela; duração e distância levam o próprio rótulo.
  const labelled = item.recordingType === 'DURATION' || item.recordingType === 'DISTANCE_DURATION';
  return (
    <View style={{ paddingVertical: 8, gap: 6, borderTopWidth: 1, borderTopColor: c.border.subtle }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <View style={{ flex: 1, minWidth: 0 }}>
          <DSText variant="text" numberOfLines={2}>
            {item.exerciseName}
          </DSText>
          {item.recordingType === 'STRENGTH' ? null : <DSText variant="meta">{RECORDING_TYPE[item.recordingType]}</DSText>}
        </View>
        <View style={{ width: COLUMNS.length * column + (COLUMNS.length - 1) * 8, flexDirection: 'row', gap: 8 }}>
          {specs.map((spec) => (
            <View key={spec.key} style={{ width: column, alignItems: 'center', gap: 4 }}>
              {labelled ? (
                <DSText variant="caption" tone="secondary" style={{ textAlign: 'center' }}>
                  {spec.label}
                </DSText>
              ) : null}
              <TextInput
                value={item.values[spec.key] ?? ''}
                onChangeText={(text) => onChange(spec.key, text)}
                keyboardType={spec.integer ? 'number-pad' : 'decimal-pad'}
                accessibilityLabel={`${spec.label}, ${item.exerciseName}`}
                selectTextOnFocus
                style={{
                  ...ds.type.cardTitle,
                  lineHeight: undefined,
                  width: compact ? 62 : 72,
                  height: 44,
                  borderRadius: ds.radius.control,
                  borderWidth: 1,
                  borderColor: invalid(spec.key) ? c.feedback.error : 'transparent',
                  backgroundColor: c.layer.raised,
                  color: c.text.primary,
                  textAlign: 'center',
                  fontVariant: ['tabular-nums'],
                }}
              />
            </View>
          ))}
        </View>
        <Press
          onPress={onRemove}
          accessibilityRole="button"
          accessibilityLabel={`Remover ${item.exerciseName}`}
          style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="close" size={18} color={c.text.secondary} />
        </Press>
      </View>
      {message ? (
        <DSText variant="meta" tone="error">
          {message}
        </DSText>
      ) : null}
    </View>
  );
}
