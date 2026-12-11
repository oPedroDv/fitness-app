import { router } from 'expo-router';
import { TextInput, View } from 'react-native';

import { DSText, Icon, Press, useDS } from '@/ui/inoveo';
import { fontFamily } from '@/ui/inoveo/tokens';

import type { DraftExercise, DraftSet } from '../model/session-draft';
import { describePlanned, describeSetShort, performedFields, SHORT_COLUMN } from '../model/recording';

const COL = { n: 34, a: 62, b: 54, check: 44, gap: 6 };

/** Campos da série na ordem do protótipo: carga antes das repetições. */
function columns(exercise: DraftExercise) {
  const fields = performedFields(exercise.recordingType);
  return [...fields].sort((x, y) => (x.key === 'loadKg' ? -1 : y.key === 'loadKg' ? 1 : 0));
}

/**
 * Exercício na sessão (protótipo): nome em `brand.primary` que abre a evolução, remover; grade Série · Última vez ·
 * valores · check. A série marcada ganha fundo `brand.soft`; só as marcadas vão para o servidor. Com `readOnly`, só
 * mostra o que foi registrado.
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
  const head = { fontFamily: fontFamily[800], fontSize: 10, letterSpacing: 0.6, color: c.text.tertiary } as const;
  let doneIndex = -1;

  return (
    <View style={{ backgroundColor: c.surface.primary, borderWidth: 1, borderColor: c.border.subtle, borderRadius: 22, paddingTop: 14, paddingHorizontal: 12, paddingBottom: 8 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 4, paddingBottom: 10 }}>
        <Press
          onPress={() => router.push(`/exercise/${exercise.exerciseId}`)}
          accessibilityRole="button"
          accessibilityLabel={`${exercise.exerciseName}. Ver evolução`}
          pressedScale={1}
          style={{ flex: 1, minWidth: 0 }}>
          <DSText style={{ fontFamily: fontFamily[800], fontSize: 16, color: c.brand.primary }}>{exercise.exerciseName}</DSText>
          <DSText variant="caption" tone="secondary" style={{ marginTop: 1 }}>
            {[planned ? `Planejado: ${planned}` : undefined, 'ver evolução'].filter(Boolean).join(' · ')}
          </DSText>
          {personalRecord ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 }}>
              <Icon name="emoji-events" size={16} color={c.brand.primary} />
              <DSText style={{ fontFamily: fontFamily[700], fontSize: 12, color: c.brand.primary }}>Recorde pessoal</DSText>
            </View>
          ) : null}
        </Press>
        {onRemove && !readOnly ? (
          <Press
            onPress={onRemove}
            accessibilityRole="button"
            accessibilityLabel={`Remover ${exercise.exerciseName}`}
            style={{ width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="close" size={20} color={c.text.tertiary} />
          </Press>
        ) : null}
      </View>

      <View style={{ flexDirection: 'row', gap: COL.gap, paddingHorizontal: 4, paddingBottom: 6 }} importantForAccessibility="no-hide-descendants">
        <DSText style={[head, { width: COL.n }]}>SÉRIE</DSText>
        <DSText style={[head, { flex: 1 }]}>{readOnly ? '' : 'ÚLTIMA VEZ'}</DSText>
        <DSText style={[head, { width: COL.a, textAlign: 'center' }]}>{fields[0] ? SHORT_COLUMN[fields[0].key] : ''}</DSText>
        <DSText style={[head, { width: COL.b, textAlign: 'center' }]}>{fields[1] ? SHORT_COLUMN[fields[1].key] : ''}</DSText>
        {readOnly ? null : <View style={{ width: COL.check }} />}
      </View>

      {exercise.sets.length === 0 ? (
        <DSText variant="caption" tone="secondary" style={{ paddingHorizontal: 4, paddingVertical: 8 }}>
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
              <DSText numeric style={{ width: COL.n, textAlign: 'center', fontFamily: fontFamily[800], fontSize: 14 }}>
                {i + 1}
              </DSText>
              <DSText numeric numberOfLines={1} style={{ flex: 1, fontFamily: fontFamily[600], fontSize: 13, color: c.text.secondary }}>
                {readOnly ? '' : describeSetShort(lastSets[i])}
              </DSText>
              {[0, 1].map((col) => {
                const f = fields[col];
                const width = col === 0 ? COL.a : COL.b;
                if (!f) return <View key={col} style={{ width }} />;
                const value = set.values[f.key] ?? '';
                if (readOnly) {
                  return (
                    <DSText key={col} numeric style={{ width, textAlign: 'center', fontFamily: fontFamily[700], fontSize: 15 }}>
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
                      width,
                      height: 40,
                      borderRadius: 10,
                      borderWidth: 1,
                      borderColor: error ? c.feedback.error : c.border.subtle,
                      backgroundColor: c.background.input,
                      color: c.text.primary,
                      textAlign: 'center',
                      fontFamily: fontFamily[700],
                      fontSize: 15,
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
                  style={{
                    width: COL.check,
                    height: 44,
                    borderRadius: 12,
                    backgroundColor: set.done ? c.brand.primary : c.surface.elevated,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}>
                  <Icon name="check" size={22} color={set.done ? c.background.primary : c.text.tertiary} />
                </Press>
              )}
            </View>
            {error ? (
              <DSText variant="caption" tone="error" style={{ paddingHorizontal: 4 }}>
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
          <DSText style={{ fontFamily: fontFamily[700], fontSize: 13, color: c.text.secondary }}>Adicionar série</DSText>
        </Press>
      ) : null}
    </View>
  );
}
