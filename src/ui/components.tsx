import type { PropsWithChildren, ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
  type TextProps,
} from 'react-native';

import { radius, space, useColors } from './theme';

// ---------- Estrutura

export function Screen({
  children,
  refreshing,
  onRefresh,
}: PropsWithChildren<{ refreshing?: boolean; onRefresh?: () => void }>) {
  const c = useColors();
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: c.background }}
      contentContainerStyle={styles.screen}
      keyboardShouldPersistTaps="handled"
      contentInsetAdjustmentBehavior="automatic"
      refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} /> : undefined}>
      {children}
    </ScrollView>
  );
}

/** Cartão; com `onPress` vira um botão inteiro — nesse caso não coloque `Button` dentro (botão dentro de botão é inválido na web). */
export function Card({ children, onPress, label }: PropsWithChildren<{ onPress?: () => void; label?: string }>) {
  const c = useColors();
  const style = [styles.card, { backgroundColor: c.card, borderColor: c.border }];
  if (!onPress) return <View style={style}>{children}</View>;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [style, pressed && { opacity: 0.7 }]}>
      {children}
    </Pressable>
  );
}

export function Section({ title, action, children }: PropsWithChildren<{ title: string; action?: ReactNode }>) {
  return (
    <View style={{ gap: space.sm }}>
      <View style={styles.row}>
        <Subtitle>{title}</Subtitle>
        {action}
      </View>
      {children}
    </View>
  );
}

export function Row({ children, gap = space.sm }: PropsWithChildren<{ gap?: number }>) {
  return <View style={[styles.row, { gap, justifyContent: 'flex-start', flexWrap: 'wrap' }]}>{children}</View>;
}

// ---------- Texto

export function Title(props: TextProps) {
  const c = useColors();
  return <Text accessibilityRole="header" {...props} style={[styles.title, { color: c.text }, props.style]} />;
}

export function Subtitle(props: TextProps) {
  const c = useColors();
  return <Text accessibilityRole="header" {...props} style={[styles.subtitle, { color: c.text }, props.style]} />;
}

export function Body(props: TextProps) {
  const c = useColors();
  return <Text {...props} style={[styles.body, { color: c.text }, props.style]} />;
}

export function Muted(props: TextProps) {
  const c = useColors();
  return <Text {...props} style={[styles.muted, { color: c.muted }, props.style]} />;
}

export function ErrorBanner({ message }: { message?: string }) {
  const c = useColors();
  if (!message) return null;
  return (
    <View accessible accessibilityRole="alert" accessibilityLiveRegion="polite" style={[styles.banner, { borderColor: c.danger }]}>
      <Text style={{ color: c.danger }}>{message}</Text>
    </View>
  );
}

// ---------- Ações

type ButtonProps = {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'link';
  loading?: boolean;
  disabled?: boolean;
};

export function Button({ title, onPress, variant = 'primary', loading, disabled }: ButtonProps) {
  const c = useColors();
  const inactive = disabled || loading;
  const background =
    variant === 'primary' ? c.primary : variant === 'danger' ? c.danger : variant === 'secondary' ? c.card : 'transparent';
  const color = variant === 'primary' || variant === 'danger' ? c.primaryText : c.primary;
  return (
    <Pressable
      onPress={onPress}
      disabled={inactive}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: !!inactive, busy: !!loading }}
      style={({ pressed }) => [
        variant === 'link' ? styles.link : styles.button,
        { backgroundColor: background, borderColor: variant === 'secondary' ? c.border : background },
        (pressed || inactive) && { opacity: 0.6 },
      ]}>
      {loading ? <ActivityIndicator color={color} /> : <Text style={[styles.buttonText, { color }]}>{title}</Text>}
    </Pressable>
  );
}

// ---------- Formulário

type FieldProps = TextInputProps & { label: string; error?: string; hint?: string };

export function TextField({ label, error, hint, style, ...input }: FieldProps) {
  const c = useColors();
  return (
    <View style={{ gap: space.xs }}>
      <Text style={[styles.label, { color: c.text }]}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={c.muted}
        {...input}
        style={[
          styles.input,
          { color: c.text, backgroundColor: c.card, borderColor: error ? c.danger : c.border },
          style,
        ]}
      />
      {error ? (
        <Text accessibilityRole="alert" style={{ color: c.danger }}>
          {error}
        </Text>
      ) : hint ? (
        <Muted>{hint}</Muted>
      ) : null}
    </View>
  );
}

export function Checkbox({
  label,
  checked,
  onChange,
  error,
}: {
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
  error?: string;
}) {
  const c = useColors();
  return (
    <View style={{ gap: space.xs }}>
      <Pressable
        onPress={() => onChange(!checked)}
        accessibilityRole="checkbox"
        accessibilityLabel={label}
        accessibilityState={{ checked }}
        style={[styles.row, { justifyContent: 'flex-start', gap: space.sm }]}>
        <View
          style={[
            styles.box,
            { borderColor: error ? c.danger : c.border, backgroundColor: checked ? c.primary : c.card },
          ]}>
          {checked ? <Text style={{ color: c.primaryText, fontWeight: '700' }}>✓</Text> : null}
        </View>
        <Text style={{ color: c.text, flex: 1 }}>{label}</Text>
      </Pressable>
      {error ? <Text style={{ color: c.danger }}>{error}</Text> : null}
    </View>
  );
}

/** Escolha única entre opções (tipos, escalas, filtros). */
export function Choice<T extends string | number>({
  label,
  options,
  value,
  onChange,
  error,
}: {
  label?: string;
  options: readonly { value: T; label: string }[];
  value: T | undefined;
  onChange: (value: T) => void;
  error?: string;
}) {
  const c = useColors();
  return (
    <View style={{ gap: space.xs }}>
      {label ? <Text style={[styles.label, { color: c.text }]}>{label}</Text> : null}
      <View accessibilityRole="radiogroup" accessibilityLabel={label} style={[styles.row, styles.wrap]}>
        {options.map((option) => {
          const selected = option.value === value;
          return (
            <Pressable
              key={String(option.value)}
              onPress={() => onChange(option.value)}
              accessibilityRole="radio"
              accessibilityLabel={option.label}
              accessibilityState={{ selected, checked: selected }}
              style={[
                styles.chip,
                { borderColor: selected ? c.primary : c.border, backgroundColor: selected ? c.selected : c.card },
              ]}>
              <Text style={{ color: selected ? c.primary : c.text }}>{option.label}</Text>
            </Pressable>
          );
        })}
      </View>
      {error ? <Text style={{ color: c.danger }}>{error}</Text> : null}
    </View>
  );
}

/** Escolha múltipla (ex.: modalidades do perfil). */
export function MultiChoice<T extends string>({
  label,
  options,
  values,
  onChange,
  error,
}: {
  label: string;
  options: readonly { value: T; label: string }[];
  values: readonly T[];
  onChange: (values: T[]) => void;
  error?: string;
}) {
  const c = useColors();
  return (
    <View style={{ gap: space.xs }}>
      <Text style={[styles.label, { color: c.text }]}>{label}</Text>
      <View style={[styles.row, styles.wrap]}>
        {options.map((option) => {
          const checked = values.includes(option.value);
          return (
            <Pressable
              key={option.value}
              onPress={() => onChange(checked ? values.filter((v) => v !== option.value) : [...values, option.value])}
              accessibilityRole="checkbox"
              accessibilityLabel={option.label}
              accessibilityState={{ checked }}
              style={[
                styles.chip,
                { borderColor: checked ? c.primary : c.border, backgroundColor: checked ? c.selected : c.card },
              ]}>
              <Text style={{ color: checked ? c.primary : c.text }}>{option.label}</Text>
            </Pressable>
          );
        })}
      </View>
      {error ? <Text style={{ color: c.danger }}>{error}</Text> : null}
    </View>
  );
}

// ---------- Estados

export function Loading() {
  return (
    <View style={styles.center} accessibilityLabel="Carregando">
      <ActivityIndicator />
    </View>
  );
}

export function Empty({ children }: PropsWithChildren) {
  return <Muted style={{ textAlign: 'center', paddingVertical: space.md }}>{children}</Muted>;
}

const styles = StyleSheet.create({
  screen: { padding: space.lg, gap: space.lg, paddingBottom: space.xl * 2 },
  card: { borderWidth: StyleSheet.hairlineWidth, borderRadius: radius, padding: space.lg, gap: space.sm },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  wrap: { flexWrap: 'wrap', justifyContent: 'flex-start', gap: space.sm },
  title: { fontSize: 26, fontWeight: '700' },
  subtitle: { fontSize: 18, fontWeight: '600' },
  body: { fontSize: 16 },
  muted: { fontSize: 14 },
  label: { fontSize: 14, fontWeight: '600' },
  banner: { borderWidth: 1, borderRadius: radius, padding: space.md },
  button: {
    minHeight: 48,
    borderRadius: radius,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.lg,
  },
  link: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  buttonText: { fontSize: 16, fontWeight: '600' },
  input: { minHeight: 48, borderWidth: 1, borderRadius: radius, paddingHorizontal: space.md, fontSize: 16 },
  box: { width: 24, height: 24, borderRadius: 6, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  chip: { borderWidth: 1, borderRadius: 999, paddingHorizontal: space.md, paddingVertical: space.sm, minHeight: 40, justifyContent: 'center' },
  center: { padding: space.xl, alignItems: 'center' },
});
