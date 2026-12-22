import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ds, DSText, Icon, IconButton, Press, useDS } from '@/ui/inoveo';

/** Título da pergunta (mock "Questionario": 30·600). */
export function Title({ title }: { title: string }) {
  return (
    <DSText accessibilityRole="header" variant="greeting">
      {title}
    </DSText>
  );
}

/** Cabeça da pergunta (mock "Questionario"): a seção em cinza ("Seu objetivo"), o título e o porquê. */
export function QuestionHead({ section, title, why }: { section: string; title: string; why?: string }) {
  return (
    <View style={{ gap: 10, marginBottom: 6 }}>
      <DSText variant="unit" tone="secondary">
        {section}
      </DSText>
      <Title title={title} />
      {why ? (
        <DSText variant="commentText" tone="secondary" style={{ lineHeight: 21 }}>
          {why}
        </DSText>
      ) : null}
    </View>
  );
}

/** Etapas em lâminas inclinadas no topo (mock "Questionario"): as feitas e a atual em verde, as próximas elevadas. */
export function StepBlades({ index, count }: { index: number; count: number }) {
  const { c } = useDS();
  const width = count > 6 ? 18 : 22;
  return (
    <View accessible accessibilityLabel={`Etapa ${index + 1} de ${count}`} style={{ flexDirection: 'row', gap: 5, paddingLeft: 4 }}>
      {Array.from({ length: count }, (_, i) => (
        <View key={i} style={{ width, height: 6, borderRadius: 2, backgroundColor: i <= index ? c.brand.primary : c.layer.raised, transform: [{ skewX: '-26deg' }] }} />
      ))}
    </View>
  );
}

/** Texto à direita do topo ("Sair", "Pular"), 15·600 cinza. */
export function TopAction({ title, onPress, disabled }: { title: string; onPress: () => void; disabled?: boolean }) {
  return (
    <Press onPress={onPress} disabled={disabled} accessibilityRole="button" pressedScale={1} style={{ height: 44, justifyContent: 'center', paddingHorizontal: 4 }}>
      <DSText variant="sectionLabel" tone="secondary">
        {title}
      </DSText>
    </Press>
  );
}

/**
 * Moldura do onboarding (mock "Questionario"): voltar, as etapas no meio e a ação à direita, fixos; conteúdo rolável e
 * rodapé com as ações acima do teclado.
 */
export function Frame({
  children,
  onBack,
  action,
  center,
  top,
  footer,
}: {
  children: ReactNode;
  onBack?: () => void;
  /** Ação à direita da barra do topo (ex.: "Sair"). */
  action?: ReactNode;
  /** No meio da barra do topo (as etapas). */
  center?: ReactNode;
  top?: ReactNode;
  footer?: ReactNode;
}) {
  const { c } = useDS();
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: c.background.primary }}>
      <View style={{ paddingTop: insets.top + 10, paddingHorizontal: ds.layout.screenMargin, gap: 14 }}>
        <View style={{ height: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          {onBack ? <IconButton icon="chevron-left" accessibilityLabel="Voltar" onPress={onBack} /> : <View style={{ width: 44 }} />}
          {center}
          {action ?? <View style={{ width: 44 }} />}
        </View>
        {top}
      </View>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: ds.layout.screenMargin, paddingTop: 28, paddingBottom: 24, gap: 18 }}>
        {children}
      </ScrollView>
      {footer ? (
        <View style={{ paddingHorizontal: ds.layout.screenMargin, paddingTop: 10, paddingBottom: insets.bottom + 16 }}>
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
      <DSText variant="text" style={{ flex: 1 }}>
        {children}
      </DSText>
    </View>
  );
}

