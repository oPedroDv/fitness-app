import { useId, type PropsWithChildren } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';

import { Press } from './press';
import { RadialTint } from './radial-tint';
import { useDS } from './theme';
import { type DSColors, layout, radius } from './tokens';

/** Níveis da hierarquia (ADR 0004). */
export type CardLevel = 'hero' | 'standard' | 'list';

/**
 * Superfície do card sem borda (ADR 0004): `layer.card`, raio 20 e, no tema claro, a sombra suave. Para os cards que
 * montam o próprio contêiner (ex.: um `Press` em linha); o resto usa `Card level`.
 */
export function cardSurface(c: DSColors): ViewStyle {
  return { backgroundColor: c.layer.card, borderRadius: radius.card, ...(c.layer.shadow ? { boxShadow: c.layer.shadow } : null) };
}

/**
 * Card (ADR 0004): superfície sem borda (`cardSurface`). `hero` = destaque, um por tela, com o brilho verde e espaço 20;
 * `standard` (padrão) = espaço 16; `list` = sem espaço, para `ListRow`s. Com `onPress` vira botão e encolhe ao tocar;
 * `selected` desenha a borda `brand.primary`.
 */
export function Card({
  children,
  level = 'standard',
  onPress,
  selected,
  expanded,
  accessibilityLabel,
  style,
}: PropsWithChildren<{
  level?: CardLevel;
  onPress?: () => void;
  selected?: boolean;
  /** Card que abre e fecha conteúdo (leitores de tela). */
  expanded?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}>) {
  const { c } = useDS();
  const tintId = `cardTint${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const box: ViewStyle = {
    ...cardSurface(c),
    ...(selected ? { borderWidth: 1, borderColor: c.brand.primary } : null),
    padding: { hero: layout.heroPadding, standard: layout.cardPadding, list: 0 }[level],
    overflow: level === 'standard' ? undefined : 'hidden',
  };
  const content =
    level === 'hero' ? (
      <>
        <RadialTint id={tintId} />
        {children}
      </>
    ) : (
      children
    );
  if (onPress) {
    return (
      <Press
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityState={expanded === undefined ? { selected: !!selected } : { selected: !!selected, expanded }}
        style={[box, style]}>
        {content}
      </Press>
    );
  }
  return <View style={[box, style]}>{content}</View>;
}
