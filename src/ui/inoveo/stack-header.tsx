import type { ReactNode } from 'react';
import { View } from 'react-native';

import { IconButton } from './buttons';
import type { IconName } from './icon';
import { DSText } from './text';
import { fontFamily } from './tokens';

/**
 * Cabeçalho das telas empilhadas (protótipo): botão redondo 44 à esquerda (voltar, minimizar ou fechar), título
 * 18·800 com linha auxiliar 12·600 e uma ação à direita. Altura 52.
 */
export function StackHeader({
  icon = 'arrow-back',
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
          <DSText accessibilityRole="header" numberOfLines={1} style={{ fontFamily: fontFamily[800], fontSize: 18 }}>
            {title}
          </DSText>
        ) : null}
        {subtitle ? (
          <DSText tone="secondary" numberOfLines={1} style={{ fontFamily: fontFamily[600], fontSize: 12 }}>
            {subtitle}
          </DSText>
        ) : null}
      </View>
      {right}
    </View>
  );
}
