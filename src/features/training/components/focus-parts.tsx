import { router } from 'expo-router';
import { TextInput, View } from 'react-native';

import { Capsule, DSText, ds, Icon, Press, useDS } from '@/ui/inoveo';

import { currentSetIndex, FOCUS_FIELD, isExerciseDone, stepValue } from '../model/focus';
import { describePlanned, describeSetShort, performedFields } from '../model/recording';
import type { DraftExercise, DraftSet } from '../model/session-draft';

import { LiveDot, Pop, useHoldRepeat, useShake } from '@/ui/inoveo/feedback';
import * as motion from '@/ui/inoveo/motion';
import { colorTransition } from '@/ui/inoveo/press';
import Animated, { FadeInDown, FadeOut, useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';

const { fixed, blade, type } = ds;

/** Campos da série com a carga primeiro, como no mock ("Carga · Repetições"). */
export function focusColumns(exercise: DraftExercise) {
  return [...performedFields(exercise.recordingType)].sort((x, y) => (x.key === 'loadKg' ? -1 : y.key === 'loadKg' ? 1 : 0));
}

/* ---------- Barra do topo ---------- */

/** Minimizar, o cronômetro numa mini Cápsula e "Finalizar". */
export function SessionTopBar({ elapsed, onMinimize, onFinish }: { elapsed: string; onMinimize: () => void; onFinish: () => void }) {
  const { c } = useDS();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      <Press
        onPress={onMinimize}
        accessibilityRole="button"
        accessibilityLabel="Minimizar sessão"
        style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: c.layer.raised, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name="keyboard-arrow-down" size={24} color={c.text.primary} />
      </Press>
      <View
        accessibilityRole="timer"
        accessibilityLabel={`Tempo de treino ${elapsed}`}
        style={{ height: 36, paddingHorizontal: 16, borderRadius: 18, backgroundColor: fixed.capsule.fill, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <LiveDot size={7} color={fixed.pulse.fill} />
        <DSText variant="value" numeric style={{ color: fixed.capsule.text }}>
          {elapsed}
        </DSText>
      </View>
      <Press onPress={onFinish} accessibilityRole="button" accessibilityLabel="Finalizar sessão" style={{ height: 44, paddingHorizontal: 4, justifyContent: 'center' }}>
        <DSText variant="value" tone="brand">
          Finalizar
        </DSText>
      </Press>
    </View>
  );
}

/* ---------- Descanso ---------- */

/** Descanso em curso na Cápsula: contagem grande em verde, "Pular" e "+15 s". */
export function RestCapsule({ left, onSkip, onAdd }: { left: string; onSkip: () => void; onAdd: () => void }) {
  return (
    <Animated.View entering={FadeInDown.duration(motion.duration.standard)} exiting={FadeOut.duration(motion.duration.reduced)}>
      <Capsule style={{ borderRadius: 32, paddingVertical: 18, paddingLeft: 24, paddingRight: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View accessible accessibilityRole="timer" accessibilityLabel={`Descanso: ${left}`} style={{ gap: 2 }}>
          <DSText variant="label" style={{ color: fixed.capsule.sub }}>
            Descanso
          </DSText>
          <DSText variant="stat" numeric style={{ color: fixed.pulse.fill }}>
            {left}
          </DSText>
        </View>
        <View style={{ gap: 8 }}>
          <Press
            onPress={onSkip}
            accessibilityRole="button"
            accessibilityLabel="Pular descanso"
            style={{ height: 44, paddingHorizontal: 18, borderRadius: 22, backgroundColor: fixed.pulse.fill, alignItems: 'center', justifyContent: 'center' }}>
            <DSText variant="value" style={{ color: fixed.pulse.onFill }}>
              Pular
            </DSText>
          </Press>
          <Press
            onPress={onAdd}
            accessibilityRole="button"
            accessibilityLabel="Mais 15 segundos de descanso"
            style={{ height: 40, paddingHorizontal: 18, borderRadius: 20, backgroundColor: fixed.capsule.track, alignItems: 'center', justifyContent: 'center' }}>
            <DSText variant="label" style={{ color: fixed.capsule.text }}>
              +15 s
            </DSText>
          </Press>
        </View>
      </Capsule>
    </Animated.View>
  );
}

/* ---------- Progresso ---------- */

/** "Superior A · exercício 2 de 6" e uma Lâmina por exercício: feito em tinta, atual em verde, o resto neutro. */
export function SessionProgress({ name, draft, focus }: { name: string; draft: DraftExercise[]; focus: number }) {
  const { c } = useDS();
  if (!draft.length) return null;
  return (
    <View style={{ gap: 14 }}>
      <DSText variant="overline" tone="secondary">{`${name} · exercício ${focus + 1} de ${draft.length}`}</DSText>
      <View style={{ flexDirection: 'row', gap: 5, paddingLeft: 5 }} importantForAccessibility="no-hide-descendants">
        {draft.map((e, i) => (
          <Animated.View
            key={e.key}
            style={[
              {
                flex: 1,
                height: 6,
                borderRadius: 2,
                transform: [{ skewX: blade.skew }],
                backgroundColor: i === focus ? fixed.pulse.fill : isExerciseDone(e) ? c.text.primary : c.layer.raised,
              },
              colorTransition,
            ]}
          />
        ))}
      </View>
    </View>
  );
}

/* ---------- Exercício em foco ---------- */

/** Um campo da série atual: rótulo, número grande (dá para digitar) e − / + (segurar repete). O número acompanha o passo. */
function Stepper({
  label,
  unit,
  value,
  integer,
  error,
  onChange,
  onStep,
}: {
  label: string;
  unit?: string;
  value: string;
  integer: boolean;
  error?: boolean;
  onChange: (text: string) => void;
  /** Devolve `false` se o valor não mudou (já no mínimo). */
  onStep: (direction: 1 | -1) => boolean;
}) {
  const { c, scheme } = useDS();
  const reduce = motion.useReduceMotion();
  const y = useSharedValue(0);
  const nudge = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  const step = (direction: 1 | -1) => {
    const changed = onStep(direction);
    if (changed && !reduce) y.set(withSequence(withTiming(-5 * direction, { duration: 50 }), withSpring(0, motion.spring.standard)));
    return changed;
  };
  const minus = useHoldRepeat(() => step(-1));
  const plus = useHoldRepeat(() => step(1));
  const round = { width: 44, height: 44, borderRadius: 22, backgroundColor: c.layer.card, boxShadow: c.layer.shadow || undefined, alignItems: 'center', justifyContent: 'center' } as const;
  return (
    <View
      style={{
        flex: 1,
        borderRadius: 20,
        // Poço do campo: no claro, o fundo da tela dentro da placa branca; no escuro, a camada elevada (mock).
        backgroundColor: scheme === 'light' ? c.background.primary : c.layer.raised,
        borderWidth: 1,
        borderColor: error ? c.feedback.error : 'transparent',
        padding: 14,
        alignItems: 'center',
        gap: 8,
      }}>
      <DSText variant="meta" tone="secondary">
        {label}
      </DSText>
      <Animated.View style={[{ flexDirection: 'row', alignItems: 'baseline', gap: 3 }, nudge]}>
        <TextInput
          value={value}
          onChangeText={onChange}
          keyboardType={integer ? 'number-pad' : 'decimal-pad'}
          accessibilityLabel={unit ? `${label} em ${unit}` : label}
          selectTextOnFocus
          placeholder="0"
          placeholderTextColor={c.text.tertiary}
          style={{ ...type.numberLarge, color: c.text.primary, textAlign: 'center', minWidth: 48, padding: 0, fontVariant: ['tabular-nums'] }}
        />
        {unit ? (
          <DSText variant="label" tone="secondary">
            {unit}
          </DSText>
        ) : null}
      </Animated.View>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Press {...minus} pressedScale={0.9} accessibilityRole="button" accessibilityLabel={`Diminuir ${label.toLowerCase()}`} style={round}>
          <Icon name="remove" size={20} color={c.text.primary} />
        </Press>
        <Press {...plus} pressedScale={0.9} accessibilityRole="button" accessibilityLabel={`Aumentar ${label.toLowerCase()}`} style={round}>
          <Icon name="add" size={20} color={c.text.primary} />
        </Press>
      </View>
    </View>
  );
}

/**
 * Placa do exercício em foco: nome (abre a evolução), última vez, tabela das séries com a atual em tinta, os campos
 * da série atual com − / + e o botão verde. Tocar numa série a escolhe; tocar no círculo de uma série feita desmarca.
 */
export function FocusExercise({
  exercise,
  selectedSet,
  nextName,
  error,
  onSelectSet,
  onChange,
  onToggle,
  onAddSet,
  onRemove,
  onNext,
  onFinish,
}: {
  exercise: DraftExercise;
  /** Série escolhida; sem escolha, a primeira não marcada. */
  selectedSet?: number;
  /** Próximo exercício pendente, para o botão quando todas as séries estão feitas. */
  nextName?: string;
  error?: string;
  onSelectSet: (key: number) => void;
  onChange: (set: DraftSet) => void;
  onToggle: (set: DraftSet) => void;
  onAddSet: () => void;
  onRemove: () => void;
  onNext: () => void;
  onFinish: () => void;
}) {
  const { c } = useDS();
  const fields = focusColumns(exercise);
  const lastFirst = exercise.last?.sets?.[0];
  const planned = describePlanned(exercise.planned);
  const chosen = exercise.sets.findIndex((s) => s.key === selectedSet && !s.done);
  const current = chosen >= 0 ? chosen : currentSetIndex(exercise);
  const set = current >= 0 ? exercise.sets[current] : undefined;
  const grid = { width: 52 } as const;
  const shake = useShake(error);

  return (
    <View style={{ borderRadius: ds.radius.hero, backgroundColor: c.layer.card, boxShadow: c.layer.shadow || undefined, padding: 20, gap: 18 }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
        <Press
          onPress={() => router.push(`/exercise/${exercise.exerciseId}`)}
          accessibilityRole="button"
          accessibilityLabel={`${exercise.exerciseName}. Ver evolução`}
          pressedScale={1}
          style={{ flex: 1, minWidth: 0, gap: 4 }}>
          <DSText variant="greeting">{exercise.exerciseName}</DSText>
          <DSText variant="label" tone="secondary">
            {lastFirst ? 'Na última vez ' : planned ? 'Planejado ' : 'Primeira vez neste exercício'}
            {lastFirst || planned ? (
              <DSText variant="labelStrong">
                {lastFirst ? describeSetShort(lastFirst).replace(' × ', ' kg × ') : planned}
              </DSText>
            ) : null}
          </DSText>
        </Press>
        <Press
          onPress={onRemove}
          accessibilityRole="button"
          accessibilityLabel={`Remover ${exercise.exerciseName}`}
          style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: c.layer.raised, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="close" size={18} color={c.text.secondary} />
        </Press>
      </View>

      <View accessibilityLabel="Séries">
        <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingBottom: 8 }} importantForAccessibility="no-hide-descendants">
          <DSText variant="meta" tone="secondary" style={grid}>
            Série
          </DSText>
          {fields.map((f) => (
            <DSText key={f.key} variant="meta" tone="secondary" style={{ flex: 1 }}>
              {FOCUS_FIELD[f.key].label}
            </DSText>
          ))}
          <View style={{ width: 32 }} />
        </View>
        {exercise.sets.map((s, i) => {
          const isCurrent = i === current;
          const ink = isCurrent ? c.background.primary : s.done ? c.text.primary : c.text.secondary;
          return (
            <Press
              key={s.key}
              onPress={() => (s.done ? undefined : onSelectSet(s.key))}
              pressedScale={1}
              pressedOpacity={s.done ? 1 : undefined}
              animateColor
              accessibilityRole="button"
              accessibilityState={{ selected: isCurrent, checked: s.done }}
              accessibilityLabel={`Série ${i + 1}${s.done ? ', feita' : isCurrent ? ', atual' : ''}`}
              style={{ flexDirection: 'row', alignItems: 'center', height: 48, paddingHorizontal: 10, borderRadius: 14, backgroundColor: isCurrent ? c.text.primary : 'transparent' }}>
              <DSText variant="value" numeric style={[grid, { color: ink }]}>
                {i + 1}
              </DSText>
              {fields.map((f) => {
                const v = s.values[f.key];
                const unit = FOCUS_FIELD[f.key].unit;
                const shown = s.done || isCurrent ? (v ? `${v}${unit ? ` ${unit}` : ''}` : '—') : '—';
                return (
                  <DSText key={f.key} variant={isCurrent ? 'cardTitle' : 'text'} numeric style={{ flex: 1, color: ink }}>
                    {shown}
                  </DSText>
                );
              })}
              <Press
                onPress={() => onToggle(s)}
                accessibilityRole="checkbox"
                accessibilityLabel={`Série ${i + 1} concluída`}
                accessibilityState={{ checked: s.done }}
                hitSlop={10}
                pressedScale={0.85}
                animateColor
                style={{
                  width: 26,
                  height: 26,
                  marginLeft: 6,
                  borderRadius: 13,
                  borderWidth: s.done ? 0 : 1.5,
                  borderColor: isCurrent ? c.background.primary : c.border.strong,
                  backgroundColor: s.done ? fixed.pulse.fill : 'transparent',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                <Pop on={s.done}>{s.done ? <Icon name="check" size={16} color={fixed.pulse.onFill} /> : null}</Pop>
              </Press>
            </Press>
          );
        })}
        <Press
          onPress={onAddSet}
          accessibilityRole="button"
          accessibilityLabel={`Adicionar série em ${exercise.exerciseName}`}
          pressedScale={1}
          style={{ height: 44, flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10 }}>
          <Icon name="add" size={18} color={c.text.secondary} />
          <DSText variant="meta">Adicionar série</DSText>
        </Press>
      </View>

      {set ? (
        <View style={{ gap: 14 }}>
          <Animated.View style={[{ flexDirection: 'row', gap: 10 }, shake]}>
            {fields.map((f) => (
              <Stepper
                key={f.key}
                label={FOCUS_FIELD[f.key].label}
                unit={FOCUS_FIELD[f.key].unit}
                value={set.values[f.key] ?? ''}
                integer={f.integer}
                error={!!error}
                onChange={(text) => onChange({ ...set, values: { ...set.values, [f.key]: text } })}
                onStep={(dir) => {
                  const before = set.values[f.key] ?? '';
                  const after = stepValue(before, f.key, dir);
                  if (after === before) return false;
                  onChange({ ...set, values: { ...set.values, [f.key]: after } });
                  return true;
                }}
              />
            ))}
          </Animated.View>
          {error ? (
            <DSText variant="meta" tone="error">
              {error}
            </DSText>
          ) : null}
          <BigButton title={`Concluir série ${current + 1}`} onPress={() => onToggle(set)} />
        </View>
      ) : (
        <BigButton title={nextName ? `Próximo: ${nextName}` : 'Finalizar treino'} onPress={nextName ? onNext : onFinish} />
      )}
    </View>
  );
}

function BigButton({ title, onPress }: { title: string; onPress: () => void }) {
  return (
    <Press
      onPress={onPress}
      accessibilityRole="button"
      style={{ height: 60, borderRadius: 30, backgroundColor: fixed.pulse.fill, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20 }}>
      <DSText variant="cardTitle" numberOfLines={1} style={{ color: fixed.pulse.onFill }}>
        {title}
      </DSText>
    </Press>
  );
}

/* ---------- Na sequência ---------- */

/** Os outros exercícios da sessão; tocar leva o foco para ele. Feito em verde; o próximo pendente marcado. */
export function UpNext({
  draft,
  focus,
  next,
  onFocus,
}: {
  draft: DraftExercise[];
  focus: number;
  next: number;
  onFocus: (key: number) => void;
}) {
  const { c } = useDS();
  const others = draft.map((e, i) => ({ e, i })).filter(({ i }) => i !== focus);
  if (!others.length) return null;
  return (
    <View>
      {others.map(({ e, i }) => {
        const done = isExerciseDone(e);
        const doneCount = e.sets.filter((s) => s.done).length;
        const last = e.last?.sets?.[0];
        const sub = done
          ? `${doneCount} ${doneCount === 1 ? 'série feita' : 'séries feitas'}`
          : [`${e.sets.length} ${e.sets.length === 1 ? 'série' : 'séries'}`, last ? `na última vez ${describeSetShort(last).replace(' × ', ' kg × ')}` : undefined]
              .filter(Boolean)
              .join(' · ');
        const tag = done ? 'Feito' : i === next ? 'Próximo' : '';
        return (
          <Press
            key={e.key}
            onPress={() => onFocus(e.key)}
            accessibilityRole="button"
            accessibilityLabel={`${e.exerciseName}, ${sub}${tag ? `, ${tag}` : ''}. Ir para este exercício`}
            pressedScale={1}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: c.border.subtle }}>
            <View style={{ width: 8, height: 28, marginLeft: 4, borderRadius: 2, transform: [{ skewX: blade.skew }], backgroundColor: done ? c.text.primary : c.border.strong }} />
            <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
              <DSText variant="value" numberOfLines={1}>
                {e.exerciseName}
              </DSText>
              <DSText variant="meta" numberOfLines={1}>
                {sub}
              </DSText>
            </View>
            {tag ? (
              <DSText variant="metaStrong" tone={done ? 'brand' : 'primary'}>
                {tag}
              </DSText>
            ) : null}
          </Press>
        );
      })}
    </View>
  );
}
