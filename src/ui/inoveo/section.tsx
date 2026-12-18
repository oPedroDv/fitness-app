import type { PropsWithChildren, ReactNode } from 'react';
import { View } from 'react-native';

import { Icon } from './icon';
import { Press } from './press';
import { DSText } from './text';
import { useDS } from './theme';
import { layout } from './tokens';

/**
 * Ação secundária de seção ou de card (ADR 0004): texto `meta` com seta, em cor neutra. O verde fica para a ação
 * principal da tela.
 */
export function QuietAction({ title, onPress }: { title: string; onPress: () => void }) {
  const { c } = useDS();
  return (
    <Press
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={title}
      style={{ minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 2 }}>
      <DSText variant="meta">{title}</DSText>
      <Icon name="chevron-right" size={18} color={c.text.secondary} />
    </Press>
  );
}

/**
 * Seção da tela (ADR 0004): título `sectionTitle`, ação neutra opcional à direita (ou `accessory`, um botão próprio) e
 * o conteúdo a 12 do título e entre si. Entre seções, a tela usa `layout.sectionGap` (32).
 */
export function Section({
  title,
  action,
  onAction,
  accessory,
  children,
}: PropsWithChildren<{ title: string; action?: string; onAction?: () => void; accessory?: ReactNode }>) {
  return (
    <View style={{ gap: layout.groupGap }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, minHeight: 32 }}>
        <DSText variant="sectionTitle" accessibilityRole="header" numberOfLines={1} style={{ flexShrink: 1 }}>
          {title}
        </DSText>
        {accessory ?? (action && onAction ? <QuietAction title={action} onPress={onAction} /> : null)}
      </View>
      {children}
    </View>
  );
}
