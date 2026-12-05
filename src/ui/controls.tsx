import Ionicons from '@expo/vector-icons/Ionicons';
import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, ScrollView, View, type StyleProp, type ViewStyle } from 'react-native';

import { T } from './text';
import { radius, size, space, useColors } from './theme';

// ---------- Botões

export type ButtonVariant = 'primary' | 'secondary' | 'dashed' | 'danger' | 'dangerFilled';

/** Botão de bloco (52; 56 no CTA principal; 48 dentro de cards). Texto Bold 16. */
export function Button({
  title,
  onPress,
  variant = 'primary',
  height = 'md',
  loading,
  disabled,
  dimmed,
  flex,
  accessibilityLabel,
  style,
}: {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  height?: keyof typeof size.button;
  loading?: boolean;
  disabled?: boolean;
  /** Visualmente esmaecido, mas tocável (ex.: cadastro sem aceites: o toque explica o que falta). */
  dimmed?: boolean;
  flex?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const c = useColors();
  const inactive = disabled || loading;
  const bg = { primary: c.accent, secondary: c.surface2, dashed: 'transparent', danger: 'transparent', dangerFilled: c.danger }[variant];
  const fg = { primary: c.onAccent, secondary: c.text, dashed: c.text, danger: c.danger, dangerFilled: c.bg }[variant];
  return (
    <Pressable
      onPress={onPress}
      disabled={inactive}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled: !!inactive, busy: !!loading }}
      style={({ pressed }) => [
        {
          height: size.button[height],
          borderRadius: radius.control,
          backgroundColor: bg,
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: space.lg,
        },
        variant === 'dashed' && { borderWidth: 1, borderStyle: 'dashed', borderColor: c.line },
        flex && { flex: 1 },
        (dimmed || inactive) && { opacity: 0.55 },
        pressed && { opacity: 0.8 },
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <T variant="button" size={height === 'sm' ? 15 : undefined} weight="bold" style={{ color: fg }}>
          {title}
        </T>
      )}
    </Pressable>
  );
}

/** Botão de texto/link (accentInk SemiBold 15, alvo mínimo 44). */
export function TextButton({
  title,
  onPress,
  tone = 'accent',
  bold,
  disabled,
  accessibilityLabel,
  style,
}: {
  title: string;
  onPress: () => void;
  tone?: 'accent' | 'muted' | 'danger' | 'text';
  bold?: boolean;
  disabled?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const color = { accent: 'accentInk', muted: 'muted', danger: 'danger', text: 'text' } as const;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      hitSlop={4}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled: !!disabled }}
      style={({ pressed }) => [
        { minHeight: size.hitMin, justifyContent: 'center' },
        (pressed || disabled) && { opacity: 0.6 },
        style,
      ]}>
      <T variant="bodySm" weight={bold ? 'bold' : 'semibold'} color={color[tone]}>
        {title}
      </T>
    </Pressable>
  );
}

// ---------- Chips e segmentado

type Option<V> = { value: V; label: string; accessibilityLabel?: string };

function choiceColors(selected: boolean, c: ReturnType<typeof useColors>) {
  return selected
    ? { backgroundColor: c.accent, borderColor: c.accent, color: c.onAccent }
    : { backgroundColor: c.surface, borderColor: c.line, color: c.text };
}

/** Chips em pílula. Seleção única (`value`) ou múltipla (`values`); `scroll` = linha horizontal rolável. */
export function ChipGroup<V extends string>({
  options,
  value,
  values,
  onChange,
  onToggle,
  scroll,
}: {
  options: readonly Option<V>[];
  value?: V;
  values?: readonly V[];
  onChange?: (value: V) => void;
  onToggle?: (values: V[]) => void;
  scroll?: boolean;
}) {
  const c = useColors();
  const multi = values !== undefined;
  const chips = options.map((o) => {
    const selected = multi ? values!.includes(o.value) : value === o.value;
    const colors = choiceColors(selected, c);
    return (
      <Pressable
        key={o.value}
        onPress={() =>
          multi
            ? onToggle?.(selected ? values!.filter((v) => v !== o.value) : [...values!, o.value])
            : onChange?.(o.value)
        }
        accessibilityRole={multi ? 'checkbox' : 'radio'}
        accessibilityLabel={o.accessibilityLabel ?? o.label}
        accessibilityState={multi ? { checked: selected } : { selected }}
        style={{
          height: size.hitMin,
          paddingHorizontal: space.lg,
          borderRadius: radius.chip,
          borderWidth: 1,
          borderColor: colors.borderColor,
          backgroundColor: colors.backgroundColor,
          justifyContent: 'center',
        }}>
        <T variant="label" size={14} style={{ color: colors.color }}>
          {o.label}
        </T>
      </Pressable>
    );
  });
  return scroll ? (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={{ marginHorizontal: -20 }}
      contentContainerStyle={{ gap: space.sm, paddingHorizontal: 20 }}>
      {chips}
    </ScrollView>
  ) : (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>{chips}</View>
  );
}

/** Segmentado em colunas iguais. Com `allowEmpty`, tocar de novo desmarca. */
export function Segmented<V extends string | number>({
  options,
  value,
  onChange,
  allowEmpty,
  height = 44,
  large,
}: {
  options: readonly Option<V>[];
  value: V | undefined;
  onChange: (value: V | undefined) => void;
  allowEmpty?: boolean;
  height?: number;
  /** Rótulo grande em ExtraBold (escala 1–5). */
  large?: boolean;
}) {
  const c = useColors();
  return (
    <View style={{ flexDirection: 'row', gap: 6 }} accessibilityRole="radiogroup">
      {options.map((o) => {
        const selected = value === o.value;
        const colors = choiceColors(selected, c);
        return (
          <Pressable
            key={String(o.value)}
            onPress={() => onChange(selected && allowEmpty ? undefined : o.value)}
            accessibilityRole="radio"
            accessibilityLabel={o.accessibilityLabel ?? o.label}
            accessibilityState={{ selected }}
            style={{
              flex: 1,
              height,
              borderRadius: radius.control,
              borderWidth: 1,
              borderColor: colors.borderColor,
              backgroundColor: colors.backgroundColor,
              alignItems: 'center',
              justifyContent: 'center',
              paddingHorizontal: 4,
            }}>
            <T
              variant={large ? 'h2' : 'label'}
              size={large ? 18 : 13}
              numberOfLines={2}
              align="center"
              style={{ color: colors.color }}>
              {o.label}
            </T>
          </Pressable>
        );
      })}
    </View>
  );
}

// ---------- Switch, checkbox, stepper

/** Linha com rótulo e switch (52×32, knob 26). */
export function SwitchRow({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  const c = useColors();
  return (
    <Pressable
      onPress={() => onChange(!value)}
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value }}
      style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: size.hitMin }}>
      <T variant="bodySm" weight="semibold">
        {label}
      </T>
      <View style={{ width: 52, height: 32, borderRadius: 16, backgroundColor: value ? c.accent : c.track }}>
        <View
          style={{
            position: 'absolute',
            top: 3,
            left: value ? 23 : 3,
            width: 26,
            height: 26,
            borderRadius: 13,
            backgroundColor: value ? c.onAccent : c.muted,
          }}
        />
      </View>
    </Pressable>
  );
}

/** Quadradinho de check (24, raio 8). */
export function CheckMark({ checked }: { checked: boolean }) {
  const c = useColors();
  return (
    <View
      style={{
        width: 24,
        height: 24,
        borderRadius: radius.checkbox,
        borderWidth: 2,
        borderColor: checked ? c.accent : c.muted,
        backgroundColor: checked ? c.accent : 'transparent',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      {checked ? <Ionicons name="checkmark" size={16} color={c.onAccent} /> : null}
    </View>
  );
}

/** Aceite com checkbox; o texto pode ter links (passe nós em `children`). */
export function CheckboxRow({
  checked,
  onChange,
  label,
  children,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  children?: ReactNode;
}) {
  return (
    <Pressable
      onPress={() => onChange(!checked)}
      accessibilityRole="checkbox"
      accessibilityLabel={label}
      accessibilityState={{ checked }}
      style={{ flexDirection: 'row', gap: space.md, alignItems: 'flex-start', paddingVertical: 10 }}>
      <CheckMark checked={checked} />
      <View style={{ flex: 1 }}>{children ?? <T variant="bodySm">{label}</T>}</View>
    </Pressable>
  );
}

/** −/+ com valor central (horas de sono). */
export function Stepper({
  value,
  onMinus,
  onPlus,
  minusLabel,
  plusLabel,
}: {
  value: string;
  onMinus: () => void;
  onPlus: () => void;
  minusLabel: string;
  plusLabel: string;
}) {
  const c = useColors();
  const box = {
    width: size.stepper,
    height: size.stepper,
    borderRadius: radius.control,
    borderWidth: 1,
    borderColor: c.line,
    backgroundColor: c.bg,
    alignItems: 'center',
    justifyContent: 'center',
  } as const;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <Pressable onPress={onMinus} accessibilityRole="button" accessibilityLabel={minusLabel} style={box}>
        <T size={20}>−</T>
      </Pressable>
      <T variant="h2" size={22} numeric align="center" style={{ minWidth: 64 }}>
        {value}
      </T>
      <Pressable onPress={onPlus} accessibilityRole="button" accessibilityLabel={plusLabel} style={box}>
        <T size={20}>+</T>
      </Pressable>
    </View>
  );
}
