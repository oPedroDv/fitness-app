import { Text, type TextProps } from 'react-native';

import { useDS } from './theme';
import { type, type TypeName } from './tokens';

type Tone = 'primary' | 'secondary' | 'tertiary' | 'onBrand' | 'brand' | 'error' | 'warning';

/** Papéis que nascem com a cor secundária (ADR 0004); `tone` muda. */
const SECONDARY_BY_DEFAULT: Partial<Record<TypeName, Tone>> = { meta: 'secondary', overline: 'secondary' };

/** Texto com um dos 9 papéis da hierarquia (ADR 0004) e uma cor do tema. `numeric` liga os algarismos de largura fixa. */
export function DSText({
  variant = 'text',
  tone: toneProp,
  numeric,
  style,
  ...props
}: TextProps & { variant?: TypeName; tone?: Tone; numeric?: boolean }) {
  const { c } = useDS();
  const tone = toneProp ?? SECONDARY_BY_DEFAULT[variant] ?? 'primary';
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
