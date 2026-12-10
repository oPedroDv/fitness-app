import { Text, type TextProps } from 'react-native';

import { useDS } from './theme';
import { type, type TypeName } from './tokens';

type Tone = 'primary' | 'secondary' | 'tertiary' | 'onBrand' | 'brand' | 'error' | 'warning';

/** Texto com um estilo da escala (plano 1.2) e uma cor do tema. `numeric` liga os algarismos de largura fixa. */
export function DSText({
  variant = 'body',
  tone = 'primary',
  numeric,
  style,
  ...props
}: TextProps & { variant?: TypeName; tone?: Tone; numeric?: boolean }) {
  const { c } = useDS();
  const color = {
    primary: c.text.primary,
    secondary: c.text.secondary,
    tertiary: c.text.tertiary,
    onBrand: c.text.onBrand,
    brand: c.brand.primary,
    error: c.feedback.error,
    warning: c.feedback.warning,
  }[tone];
  return (
    <Text
      style={[type[variant], { color }, numeric ? { fontVariant: ['tabular-nums'] } : null, style]}
      {...props}
    />
  );
}
