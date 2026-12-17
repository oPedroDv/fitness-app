import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DSText, Icon, IconButton, useDS } from '@/ui/inoveo';
import { fontFamily } from '@/ui/inoveo/tokens';

export function Title({ title }: { title: string }) {
  return (
    <DSText accessibilityRole="header" style={{ fontFamily: fontFamily[800], fontSize: 28, letterSpacing: 28 * -0.02, lineHeight: 34 }}>
      {title}
    </DSText>
  );
}

/** Moldura do onboarding: voltar e topo fixos, conteúdo rolável e rodapé com as ações acima do teclado. */
export function Frame({
  children,
  onBack,
  action,
  top,
  footer,
}: {
  children: ReactNode;
  onBack?: () => void;
  /** Ação à direita da barra do topo (ex.: "Sair"). */
  action?: ReactNode;
  top?: ReactNode;
  footer?: ReactNode;
}) {
  const { c } = useDS();
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: c.background.primary }}>
      <View style={{ paddingTop: insets.top + 10, paddingHorizontal: 24, gap: 14 }}>
        <View style={{ height: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          {onBack ? <IconButton icon="arrow-back" accessibilityLabel="Voltar" onPress={onBack} /> : <View />}
          {action}
        </View>
        {top}
      </View>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 24, gap: 18 }}>
        {children}
      </ScrollView>
      {footer ? (
        <View style={{ paddingHorizontal: 24, paddingTop: 10, paddingBottom: insets.bottom + 16, borderTopWidth: 1, borderTopColor: c.border.subtle }}>
          {footer}
        </View>
      ) : (
        <View style={{ height: insets.bottom }} />
      )}
    </KeyboardAvoidingView>
  );
}

/** Aviso de cuidado com a saúde (OB-08). */
export function Notice({ children }: { children: ReactNode }) {
  const { c } = useDS();
  return (
    <View accessibilityRole="alert" style={{ flexDirection: 'row', gap: 10, padding: 14, borderRadius: 16, backgroundColor: c.feedback.errorSoft }}>
      <Icon name="info-outline" size={20} color={c.feedback.warning} />
      <DSText style={{ flex: 1, fontSize: 14, lineHeight: 20 }}>{children}</DSText>
    </View>
  );
}

