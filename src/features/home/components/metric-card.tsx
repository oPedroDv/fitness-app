import { useWindowDimensions, View } from 'react-native';

import { DSText, Icon, type IconName, Press, Sparkline, useDS } from '@/ui/inoveo';
import { fontFamily } from '@/ui/inoveo/tokens';

/**
 * Indicador do Início (protótipo): ícone 22, valor 18·700 + unidade 14·600, rótulo 11,5 e minigráfico no pé.
 * Em telas de até 360 pt a fonte diminui para os três caberem em linha (plano, fase 3).
 */
export function MetricCard({
  icon,
  value,
  unit,
  label,
  trend,
  onPress,
}: {
  icon: IconName;
  value: string;
  unit?: string;
  label: string;
  trend: number[];
  onPress: () => void;
}) {
  const { c } = useDS();
  const small = useWindowDimensions().width <= 360;
  return (
    <Press
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${label}: ${value}${unit ? ` ${unit}` : ''}`}
      pressedScale={0.97}
      style={{
        flex: 1,
        minWidth: 0,
        height: 108,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: c.border.subtle,
        backgroundColor: c.surface.primary,
        overflow: 'hidden',
        paddingTop: 12,
        paddingHorizontal: small ? 10 : 12,
      }}>
      <Icon name={icon} size={22} color={c.brand.primary} />
      <View style={{ flexDirection: 'row', alignItems: 'baseline', marginTop: 9 }}>
        <DSText numeric numberOfLines={1} style={{ fontFamily: fontFamily[700], fontSize: small ? 16 : 18, letterSpacing: -0.36 }}>
          {value}
        </DSText>
        {unit ? (
          <DSText numberOfLines={1} style={{ fontFamily: fontFamily[600], fontSize: small ? 12 : 14 }}>
            {` ${unit}`}
          </DSText>
        ) : null}
      </View>
      <DSText tone="secondary" numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={{ fontSize: small ? 10.5 : 11.5, marginTop: 2 }}>
        {label}
      </DSText>
      <Sparkline values={trend} />
    </Press>
  );
}
