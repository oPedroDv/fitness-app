import { View } from 'react-native';

import { Icon, type IconName } from './icon';
import { Press } from './press';
import { DSText } from './text';
import { useDS } from './theme';
import { fontFamily } from './tokens';

/** Cabeçalho de bloco: ícone 26 `brand.primary` + título 17·600; à direita a ação 13,5·600 com seta (protótipo). */
export function SectionHeader({ title, icon, action, onAction }: { title: string; icon?: IconName; action?: string; onAction?: () => void }) {
  const { c } = useDS();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flexShrink: 1 }}>
        {icon ? <Icon name={icon} size={26} color={c.brand.primary} /> : null}
        <DSText variant="titleCard" accessibilityRole="header" numberOfLines={1}>
          {title}
        </DSText>
      </View>
      {action ? (
        <Press onPress={onAction} accessibilityRole="button" accessibilityLabel={action} style={{ minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <DSText style={{ fontFamily: fontFamily[600], fontSize: 13.5, color: c.brand.primary }}>{action}</DSText>
          <Icon name="arrow-forward" size={18} color={c.brand.primary} />
        </Press>
      ) : null}
    </View>
  );
}
