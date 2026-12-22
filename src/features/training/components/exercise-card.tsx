import { router } from 'expo-router';
import { TextInput, View } from 'react-native';

import { cardSurface, DSText, ds, Icon, Pop, Press, useDS } from '@/ui/inoveo';
import { fixed } from '@/ui/inoveo/tokens';

import type { DraftExercise, DraftSet } from '../model/session-draft';
import { describePlanned, describeSetShort, performedFields, SHORT_COLUMN } from '../model/recording';

const COL = { n: 44, a: 62, b: 54, check: 44, gap: 6 };

/** Campos da série na ordem do protótipo: carga antes das repetições. */
function columns(exercise: DraftExercise) {
  const fields = performedFields(exercise.recordingType);
  return [...fields].sort((x, y) => (x.key === 'loadKg' ? -1 : y.key === 'loadKg' ? 1 : 0));
}

/**
 * Exercício na sessão (protótipo): nome que abre a evolução, remover; grade Série · Última vez · valores · check. A
 * série marcada ganha fundo `brand.soft`; só as marcadas vão para o servidor. Com `readOnly`, só mostra o que foi
 * registrado. Card sem borda, campos preenchidos em `layer.raised` (ADR 0004 do app).
 */
export function ExerciseCard({
  exercise,
  onChange,
  onToggle,
  onRemove,
  onAddSet,
  errorOf,
  readOnly,
  personalRecord,
}: {
  exercise: DraftExercise;
  onChange?: (set: DraftSet) => void;
  onToggle?: (set: DraftSet) => void;
  onRemove?: () => void;
  onAddSet?: () => void;
  errorOf?: (setIndex: number) => string | undefined;
  readOnly?: boolean;
  personalRecord?: boolean;
}) {
  const { c } = useDS();
  const fields = columns(exercise);
  const planned = describePlanned(exercise.planned);
  const lastSets = exercise.last?.sets ?? [];
  let doneIndex = -1;

  return (
    <View style={{ ...cardSurface(c), paddingTop: ds.spacing.lg, paddingHorizontal: ds.spacing.md, paddingBottom: ds.spacing.sm }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: ds.spacing.sm, paddingHorizontal: ds.spacing.xs, paddingBottom: ds.spacing.md }}>
        <Press
          onPress={() => router.push(`/exercise/${exercise.exerciseId}`)}
          accessibilityRole="button"
          accessibilityLabel={`${exercise.exerciseName}. Ver evolução`}
          pressedScale={1}
          style={{ flex: 1, minWidth: 0 }}>
          <DSText variant="cardTitle">{exercise.exerciseName}</DSText>
          <DSText variant="meta" style={{ marginTop: 2 }}>
            {[planned ? `Planejado: ${planned}` : undefined, 'ver evolução'].filter(Boolean).join(' · ')}
          </DSText>
          {personalRecord ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 }}>
              <Icon name="emoji-events" size={16} color={c.data.achievement} />
              <DSText variant="meta" tone="brand">
                Recorde pessoal
              </DSText>
            </View>
          ) : null}
        </Press>
        {onRemove && !readOnly ? (
          <Press
            onPress={onRemove}
            accessibilityRole="button"
            accessibilityLabel={`Remover ${exercise.exerciseName}`}
            style={{ width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="close" size={20} color={c.text.secondary} />
          </Press>
        ) : null}
      </View>

      <View style={{ flexDirection: 'row', gap: COL.gap, paddingHorizontal: ds.spacing.xs, paddingBottom: 6 }} importantForAccessibility="no-hide-descendants">
        <DSText variant="meta" style={{ width: COL.n, textAlign: 'center' }}>
          Série
        </DSText>
        <DSText variant="meta" style={{ flex: 1 }}>
          {readOnly ? '' : 'Última vez'}
        </DSText>
        <DSText variant="meta" style={{ width: COL.a, textAlign: 'center' }}>
          {fields[0] ? SHORT_COLUMN[fields[0].key] : ''}
        </DSText>
        <DSText variant="meta" style={{ width: COL.b, textAlign: 'center' }}>
          {fields[1] ? SHORT_COLUMN[fields[1].key] : ''}
        </DSText>
        {readOnly ? null : <View style={{ width: COL.check }} />}
      </View>

      {exercise.sets.length === 0 ? (
        <DSText variant="meta" style={{ paddingHorizontal: ds.spacing.xs, paddingVertical: ds.spacing.sm }}>
          Sem séries registradas.
        </DSText>
      ) : null}
      {exercise.sets.map((set, i) => {
        if (set.done) doneIndex++;
        const error = set.done ? errorOf?.(doneIndex) : undefined;
        return (
          <View key={set.key} style={{ gap: 2 }}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: COL.gap,
                padding: 4,
                borderRadius: 12,
                backgroundColor: set.done && !readOnly ? c.brand.soft : 'transparent',
              }}>
              <DSText variant="text" numeric style={{ width: COL.n, textAlign: 'center' }}>
                {i + 1}
              </DSText>
              <DSText variant="meta" numeric numberOfLines={1} style={{ flex: 1 }}>
                {readOnly ? '' : describeSetShort(lastSets[i])}
              </DSText>
              {[0, 1].map((col) => {
                const f = fields[col];
                const width = col === 0 ? COL.a : COL.b;
                if (!f) return <View key={col} style={{ width }} />;
                const value = set.values[f.key] ?? '';
                if (readOnly) {
                  return (
                    <DSText key={col} variant="cardTitle" numeric style={{ width, textAlign: 'center' }}>
                      {value || '—'}
                    </DSText>
                  );
                }
                return (
                  <TextInput
                    key={col}
                    value={value}
                    onChangeText={(text) => onChange?.({ ...set, values: { ...set.values, [f.key]: text } })}
                    keyboardType={f.integer ? 'number-pad' : 'decimal-pad'}
                    accessibilityLabel={`${f.column}, série ${i + 1}`}
                    placeholder={SHORT_COLUMN[f.key].toLowerCase()}
                    placeholderTextColor={c.text.tertiary}
                    selectTextOnFocus
                    style={{
                      ...ds.type.cardTitle,
                      lineHeight: undefined,
                      width,
                      height: 40,
                      borderRadius: 10,
                      borderWidth: 1,
                      borderColor: error ? c.feedback.error : 'transparent',
                      backgroundColor: c.layer.raised,
                      color: c.text.primary,
                      textAlign: 'center',
                      fontVariant: ['tabular-nums'],
                    }}
                  />
                );
              })}
              {readOnly ? null : (
                <Press
                  onPress={() => onToggle?.(set)}
                  accessibilityRole="checkbox"
                  accessibilityLabel={`Série ${i + 1} concluída`}
                  accessibilityState={{ checked: set.done }}
                  pressedScale={0.94}
                  haptic="light"
                  animateColor
                  style={{
                    width: COL.check,
                    height: 44,
                    borderRadius: 12,
                    backgroundColor: set.done ? fixed.pulse.fill : c.layer.raised,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}>
                  <Pop on={set.done}>
                    <Icon name="check" size={22} color={set.done ? fixed.pulse.onFill : c.text.secondary} />
                  </Pop>
                </Press>
              )}
            </View>
            {error ? (
              <DSText variant="meta" tone="error" style={{ paddingHorizontal: ds.spacing.xs }}>
                {error}
              </DSText>
            ) : null}
          </View>
        );
      })}
      {onAddSet && !readOnly ? (
        <Press
          onPress={onAddSet}
          accessibilityRole="button"
          accessibilityLabel={`Adicionar série em ${exercise.exerciseName}`}
          pressedScale={1}
          style={{ height: 44, marginTop: 4, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
          <Icon name="add" size={18} color={c.text.secondary} />
          <DSText variant="meta">Adicionar série</DSText>
        </Press>
      ) : null}
    </View>
  );
}
