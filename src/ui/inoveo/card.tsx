import type { PropsWithChildren } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';

import { Press } from './press';
import { useDS } from './theme';
import { radius } from './tokens';

/**
 * Card: `surface.primary`, borda `border.subtle`. `md` = raio 20, padding 16 (listas); `lg` = raio 22, padding 18
 * (blocos do Início); `sm` = raio 18, padding 12 (indicadores). Com `onPress` vira botão e encolhe ao tocar.
 * `selected` troca a borda por `brand.primary`.
 */
export function Card({
  children,
  size = 'md',
  onPress,
  selected,
  accessibilityLabel,
  style,
}: PropsWithChildren<{
  size?: 'sm' | 'md' | 'lg';
  onPress?: () => void;
  selected?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}>) {
  const { c } = useDS();
  const box: ViewStyle = {
    backgroundColor: c.surface.primary,
    borderWidth: 1,
    borderColor: selected ? c.brand.primary : c.border.subtle,
    borderRadius: { sm: radius.cardSm, md: radius.card, lg: radius.cardLg }[size],
    padding: { sm: 12, md: 16, lg: 18 }[size],
  };
  if (onPress) {
    return (
      <Press
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityState={{ selected: !!selected }}
        style={[box, style]}>
        {children}
      </Press>
    );
  }
  return <View style={[box, style]}>{children}</View>;
}
