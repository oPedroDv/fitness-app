import type { PropsWithChildren } from 'react';
import { View } from 'react-native';

import { Eyebrow, Screen, T, TextButton, useColors } from '@/ui';

/** Moldura das telas de acesso: padding 24, marca no topo, título 34 (ou 30 com "‹ Voltar"). */
export function AuthLayout({
  title,
  subtitle,
  onBack,
  children,
}: PropsWithChildren<{ title: string; subtitle?: string; onBack?: () => void }>) {
  const c = useColors();
  return (
    <Screen padding={24} gap={18}>
      {onBack ? (
        <TextButton title="‹ Voltar" onPress={onBack} style={{ alignSelf: 'flex-start', marginLeft: -4 }} />
      ) : (
        <View style={{ marginTop: 40, gap: 14 }}>
          <View style={{ width: 48, height: 48, borderRadius: 16, backgroundColor: c.accent }} accessibilityElementsHidden importantForAccessibility="no" />
          <Eyebrow>SaaS Fitness</Eyebrow>
        </View>
      )}
      <View style={{ gap: 6 }}>
        <T variant={onBack ? 'h1' : 'h1Auth'} accessibilityRole="header">{title}</T>
        {subtitle ? <T variant="bodySm" color="muted">{subtitle}</T> : null}
      </View>
      {children}
    </Screen>
  );
}
