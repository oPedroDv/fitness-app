import type { ReactNode } from 'react';
import { View } from 'react-native';

import { IconButton } from './buttons';
import type { IconName } from './icon';
import { DSText } from './text';

/**
 * Cabeçalho das telas empilhadas (protótipo): botão redondo 44 à esquerda (voltar, minimizar ou fechar), título
 * 18·800 com linha auxiliar 12·600 e uma ação à direita. Altura 52.
 */
export function StackHeader({
  icon = 'chevron-left',
  backLabel = 'Voltar',
  onBack,
  title,
  subtitle,
  right,
}: {
  icon?: IconName;
  backLabel?: string;
  onBack: () => void;
  title?: string;
  subtitle?: string;
  right?: ReactNode;
}) {
  return (
    <View style={{ height: 52, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <IconButton icon={icon} onPress={onBack} accessibilityLabel={backLabel} />
      <View style={{ flex: 1, minWidth: 0 }}>
        {title ? (
          <DSText accessibilityRole="header" variant="cardTitle" numberOfLines={1}>
            {title}
          </DSText>
        ) : null}
        {subtitle ? (
          <DSText variant="meta" numberOfLines={1}>
            {subtitle}
          </DSText>
        ) : null}
      </View>
      {right}
    </View>
  );
}
