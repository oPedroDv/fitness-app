import type { ReactNode } from 'react';
import { View } from 'react-native';

import { cardSurface } from './card';
import { Icon, type IconName } from './icon';
import { DSText } from './text';
import { useDS } from './theme';
import { alpha } from './tokens';

/**
 * Estado vazio desenhado (ADR 0004, item 4): em vez de caixa tracejada, um card sem borda com ícone opcional (na cor do
 * tipo de dado, `iconColor`, sobre fundo da mesma cor a 16%; sem ela, neutro),
 * título (`cardTitle`), a explicação e, em `children`, o próximo passo. `inline` tira o card, para usar dentro de
 * outro card. Sem `title`, a mensagem vem em `text` secundário.
 */
export function EmptyState({
  message,
  title,
  icon,
  iconColor,
  inline,
  children,
}: {
  message: string;
  title?: string;
  icon?: IconName;
  iconColor?: string;
  inline?: boolean;
  children?: ReactNode;
}) {
  const { c } = useDS();
  return (
    <View style={[inline ? { paddingVertical: 8 } : { ...cardSurface(c), paddingVertical: 24, paddingHorizontal: 20 }, { alignItems: 'center', gap: 6 }]}>
      {icon ? (
        <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: iconColor ? alpha(iconColor, 0.16) : c.layer.raised, alignItems: 'center', justifyContent: 'center', marginBottom: 6 }}>
          <Icon name={icon} size={22} color={iconColor ?? c.text.secondary} />
        </View>
      ) : null}
      {title ? (
        <DSText variant="cardTitle" style={{ textAlign: 'center' }}>
          {title}
        </DSText>
      ) : null}
      <DSText variant={title ? 'meta' : 'text'} tone="secondary" style={{ textAlign: 'center' }}>
        {message}
      </DSText>
      {children ? <View style={{ marginTop: 10, alignItems: 'center' }}>{children}</View> : null}
    </View>
  );
}
