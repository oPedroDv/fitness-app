import { View } from 'react-native';

import { Icon, type IconName } from './icon';
import { QuietAction } from './section';
import { DSText } from './text';
import { useDS } from './theme';

/**
 * Cabeçalho dentro de um card (ADR 0004): rótulo de topo (`overline`) opcional, título `cardTitle` e ação neutra à
 * direita. O ícone, quando houver, leva a cor do tipo de dado (`iconColor`, ex.: `c.data.energy` para nutrição); sem
 * ela, fica neutro.
 */
export function CardHeader({
  title,
  overline,
  icon,
  iconColor,
  action,
  onAction,
}: {
  title?: string;
  overline?: string;
  icon?: IconName;
  iconColor?: string;
  action?: string;
  onAction?: () => void;
}) {
  const { c } = useDS();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flexShrink: 1 }}>
        {icon ? <Icon name={icon} size={20} color={iconColor ?? c.text.secondary} /> : null}
        <View style={{ flexShrink: 1, gap: 2 }}>
          {overline ? <DSText variant="overline">{overline}</DSText> : null}
          {title ? (
            <DSText variant="cardTitle" accessibilityRole="header" numberOfLines={1}>
              {title}
            </DSText>
          ) : null}
        </View>
      </View>
      {action && onAction ? <QuietAction title={action} onPress={onAction} /> : null}
    </View>
  );
}
