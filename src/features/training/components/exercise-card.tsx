import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, TextInput, View } from 'react-native';

import { formatDate } from '@/lib/format';

import { Card, FieldError, font, radius, size, T, TextButton, useColors } from '@/ui';

import type { DraftExercise, DraftSet } from '../model/session-draft';
import { describePlanned, describeSet, performedFields } from '../model/recording';

const COLUMNS = { n: 36, check: size.setCheck };

/**
 * Exercício na sessão: grade Série | valor A | valor B | check. Valores editáveis; o check marca a série como
 * feita (só as marcadas vão para o servidor).
 */
export function ExerciseCard({
  exercise,
  onChange,
  onToggle,
  onRemove,
  onAddSet,
  errorOf,
}: {
  exercise: DraftExercise;
  onChange: (set: DraftSet) => void;
  onToggle: (set: DraftSet) => void;
  onRemove: () => void;
  onAddSet: () => void;
  errorOf: (setIndex: number) => string | undefined;
}) {
  const c = useColors();
  const fields = performedFields(exercise.recordingType);
  const planned = describePlanned(exercise.planned);
  const lastSets = exercise.last?.sets ?? [];
  const lastText = lastSets.length
    ? `Última vez, ${formatDate(exercise.last?.startedAt)}: ${lastSets.slice(0, 3).map(describeSet).join(', ')}${lastSets.length > 3 ? ` e mais ${lastSets.length - 3}` : ''}`
    : '';
  const cell = { flex: 1, minWidth: 0 } as const;
  let doneIndex = -1;

  return (
    <Card padding={14} gap={0} style={{ paddingBottom: 6 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
        <View style={{ flex: 1, gap: 2, paddingTop: 4 }}>
          <T weight="bold" size={17}>{exercise.exerciseName}</T>
          {planned ? <T variant="small" color="muted">Planejado: {planned}</T> : null}
          {lastText ? (
            <T variant="small" color="accentInk" weight="semibold" accessibilityLabel={lastText}>{lastText}</T>
          ) : null}
          {lastText ? (
            <TextButton
              title="Ver evolução ›"
              onPress={() => router.push(`/exercise/${exercise.exerciseId}`)}
              accessibilityLabel={`Evolução de ${exercise.exerciseName}`}
              style={{ alignSelf: 'flex-start' }}
            />
          ) : null}
        </View>
        <TextButton title="Remover" tone="muted" onPress={onRemove} accessibilityLabel={`Remover ${exercise.exerciseName}`} />
      </View>

      <View style={{ flexDirection: 'row', gap: 8, paddingTop: 8, paddingBottom: 4 }}>
        <T variant="eyebrow" color="muted" align="center" style={{ width: COLUMNS.n }}>Série</T>
        {fields.map((f) => (
          <T key={f.key} variant="eyebrow" color="muted" align="center" style={cell}>{f.column}</T>
        ))}
        {fields.length === 1 ? <View style={cell} /> : null}
        <View style={{ width: COLUMNS.check }} />
      </View>

      {exercise.sets.map((set, i) => {
        if (set.done) doneIndex++;
        const error = set.done ? errorOf(doneIndex) : undefined;
        const inputBg = set.done ? c.surface2 : c.bg;
        return (
          <View key={set.key} style={{ paddingVertical: 4, gap: 4 }}>
            <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
              <T weight="bold" color="muted" align="center" numeric style={{ width: COLUMNS.n }}>{i + 1}</T>
              {fields.map((f) => (
                <TextInput
                  key={f.key}
                  value={set.values[f.key] ?? ''}
                  onChangeText={(text) => onChange({ ...set, values: { ...set.values, [f.key]: text } })}
                  keyboardType={f.integer ? 'number-pad' : 'decimal-pad'}
                  accessibilityLabel={`${f.column}, série ${i + 1}`}
                  selectTextOnFocus
                  style={[
                    cell,
                    {
                      height: size.setInput,
                      borderWidth: 1,
                      borderColor: error ? c.danger : c.line,
                      borderRadius: radius.control,
                      backgroundColor: inputBg,
                      color: c.text,
                      textAlign: 'center',
                      fontFamily: font.semibold,
                      fontSize: 18,
                      fontVariant: ['tabular-nums'],
                    },
                  ]}
                />
              ))}
              {fields.length === 1 ? <View style={cell} /> : null}
              <Pressable
                onPress={() => onToggle(set)}
                accessibilityRole="checkbox"
                accessibilityLabel={`Série ${i + 1} concluída`}
                accessibilityState={{ checked: set.done }}
                style={{
                  width: COLUMNS.check,
                  height: size.setInput,
                  borderRadius: radius.control,
                  borderWidth: 2,
                  borderColor: set.done ? c.accent : c.line,
                  backgroundColor: set.done ? c.accent : 'transparent',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                <Ionicons name="checkmark" size={22} color={set.done ? c.onAccent : c.muted} />
              </Pressable>
            </View>
            <FieldError message={error} />
          </View>
        );
      })}
      <TextButton title="+ Adicionar série" onPress={onAddSet} style={{ alignSelf: 'flex-start' }} />
    </Card>
  );
}
