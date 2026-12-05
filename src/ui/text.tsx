import { Text, type TextProps, type TextStyle } from 'react-native';

import { font, type ColorName, type TypeName, type Weight, type as typeScale, useColors } from './theme';

export type TProps = TextProps & {
  variant?: TypeName;
  color?: ColorName;
  weight?: Weight;
  size?: number;
  /** Algarismos de largura fixa (valores, tempos, cargas). */
  numeric?: boolean;
  align?: TextStyle['textAlign'];
};

/** Texto do design system: escala tipográfica do handoff, cor por token. */
export function T({ variant = 'body', color = 'text', weight, size, numeric, align, style, ...rest }: TProps) {
  const c = useColors();
  const base = typeScale[variant];
  return (
    <Text
      {...rest}
      style={[
        base,
        { color: c[color] },
        weight && { fontFamily: font[weight] },
        size !== undefined && { fontSize: size, lineHeight: Math.round(size * 1.3) },
        numeric && { fontVariant: ['tabular-nums'] },
        align && { textAlign: align },
        style,
      ]}
    />
  );
}

export const H1 = (p: TProps) => <T variant="h1" accessibilityRole="header" {...p} />;
export const H2 = (p: TProps) => <T variant="h2" accessibilityRole="header" {...p} />;
export const Eyebrow = (p: TProps) => <T variant="eyebrow" color="muted" {...p} />;
export const Muted = (p: TProps) => <T variant="bodySm" color="muted" {...p} />;
