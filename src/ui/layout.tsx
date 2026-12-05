import type { PropsWithChildren, ReactNode } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TextButton } from './controls';
import { Eyebrow, H2, T } from './text';
import { radius, space, useColors } from './theme';

/**
 * Tela rolável. `padding`: 20 nas abas, 24 no acesso, 16 na sessão/editor. Com `header`, o cabeçalho fica fixo
 * acima da rolagem e a área segura do topo é dele.
 */
export function Screen({
  children,
  padding = 20,
  gap = 24,
  header,
  footer,
  refreshing,
  onRefresh,
  contentStyle,
}: PropsWithChildren<{
  padding?: number;
  gap?: number;
  header?: ReactNode;
  footer?: ReactNode;
  refreshing?: boolean;
  onRefresh?: () => void;
  contentStyle?: StyleProp<ViewStyle>;
}>) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      {header ?? <View style={{ height: insets.top }} />}
      <ScrollView
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        refreshControl={
          onRefresh ? (
            <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor={c.accentInk} />
          ) : undefined
        }
        contentContainerStyle={[{ paddingHorizontal: padding, paddingTop: 14, paddingBottom: 28, gap }, contentStyle]}>
        {children}
      </ScrollView>
      {footer}
    </View>
  );
}

/** Cabeçalho das telas empilhadas: "‹ Voltar/Cancelar" · rótulo · ação. */
export function StackHeader({
  title,
  back = '‹ Voltar',
  onBack,
  action,
  onAction,
  actionDisabled,
  children,
}: PropsWithChildren<{
  title: string;
  back?: string;
  onBack: () => void;
  action?: string;
  onAction?: () => void;
  actionDisabled?: boolean;
}>) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ paddingTop: insets.top, backgroundColor: c.bg, borderBottomWidth: 1, borderBottomColor: c.line }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, minHeight: 48 }}>
        <TextButton title={back} onPress={onBack} />
        <Eyebrow accessibilityRole="header" numberOfLines={1} style={{ flexShrink: 1, textAlign: 'center' }}>
          {title}
        </Eyebrow>
        {action && onAction ? (
          <TextButton title={action} onPress={onAction} bold disabled={actionDisabled} />
        ) : (
          <View style={{ width: 60 }} />
        )}
      </View>
      {children}
    </View>
  );
}

/** Card: surface, borda line, raio 24. Com `onPress` vira um botão inteiro — sem botões dentro. */
export function Card({
  children,
  onPress,
  label,
  padding = 18,
  gap = 6,
  style,
}: PropsWithChildren<{ onPress?: () => void; label?: string; padding?: number; gap?: number; style?: StyleProp<ViewStyle> }>) {
  const c = useColors();
  const base: StyleProp<ViewStyle> = [
    { backgroundColor: c.surface, borderWidth: 1, borderColor: c.line, borderRadius: radius.card, padding, gap },
    style,
  ];
  if (!onPress) return <View style={base}>{children}</View>;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [base, pressed && { opacity: 0.85 }]}>
      {children}
    </Pressable>
  );
}

/** Bloco com título H2 e ação de texto opcional à direita. */
export function Section({
  title,
  action,
  onAction,
  gap = 12,
  children,
}: PropsWithChildren<{ title: string; action?: string; onAction?: () => void; gap?: number }>) {
  return (
    <View style={{ gap }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 44 }}>
        <H2>{title}</H2>
        {action && onAction ? <TextButton title={action} onPress={onAction} /> : null}
      </View>
      {children}
    </View>
  );
}

/** Linha de lista com divisória superior. */
export function ListRow({
  children,
  onPress,
  label,
  style,
}: PropsWithChildren<{ onPress?: () => void; label?: string; style?: StyleProp<ViewStyle> }>) {
  const c = useColors();
  const base: StyleProp<ViewStyle> = [{ borderTopWidth: 1, borderTopColor: c.line, paddingVertical: 14 }, style];
  if (!onPress) return <View style={base}>{children}</View>;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={({ pressed }) => [base, pressed && { opacity: 0.7 }]}>
      {children}
    </Pressable>
  );
}

export function Row({ children, gap = space.md, style }: PropsWithChildren<{ gap?: number; style?: StyleProp<ViewStyle> }>) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center', gap }, style]}>{children}</View>;
}

/** Barra de progresso (6, raio 3, trilho track). */
export function ProgressBar({ percent, tone = 'accentInk', label }: { percent: number; tone?: 'accent' | 'accentInk'; label: string }) {
  const c = useColors();
  const value = Math.max(0, Math.min(100, Math.round(percent)));
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: value }}
      style={{ height: 6, borderRadius: radius.bar, backgroundColor: c.track, overflow: 'hidden' }}>
      <View style={{ width: `${value}%`, height: '100%', borderRadius: radius.bar, backgroundColor: c[tone] }} />
    </View>
  );
}

export function Loading() {
  const c = useColors();
  return (
    <View style={{ flex: 1, minHeight: 160, alignItems: 'center', justifyContent: 'center', backgroundColor: c.bg }}>
      <ActivityIndicator color={c.accentInk} />
    </View>
  );
}

export function Empty({ children }: PropsWithChildren) {
  return <T variant="bodySm" color="muted">{children}</T>;
}
