import { View, type StyleProp, type ViewStyle } from 'react-native';

import { Press } from './press';
import { DSText } from './text';
import { useDS } from './theme';
import { fixed } from './tokens';

/**
 * Interruptor (mock "Conta"): trilho 52 × 32, raio 16, padding 3; ligado `brand.primary`, desligado `layer.off`;
 * bolinha branca de 26 com sombra. Com `label`, vira a linha inteira tocável (título 16·600 e detalhe 13
 * `text.secondary`). `style` ajusta a linha (padding e fio quando está numa placa de linhas). `overline` põe um rótulo
 * pequeno acima do título (mock "ComAtivacao": "Objetivo" sobre "Recomposição corporal").
 */
export function Toggle({
  value,
  onChange,
  label,
  detail,
  overline,
  disabled,
  style,
}: {
  overline?: string;
  style?: StyleProp<ViewStyle>;
  value: boolean;
  onChange: (value: boolean) => void;
  label: string;
  detail?: string;
  disabled?: boolean;
}) {
  const { c } = useDS();
  return (
    <Press
      onPress={() => onChange(!value)}
      disabled={disabled}
      pressedScale={1}
      accessibilityRole="switch"
      accessibilityLabel={overline ? `${overline}: ${label}` : label}
      accessibilityState={{ checked: value, disabled: !!disabled }}
      style={[{ minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 14, paddingVertical: 14 }, style]}>
      <View style={{ flex: 1, gap: 2 }}>
        {overline ? (
          <DSText variant="meta" tone="secondary">
            {overline}
          </DSText>
        ) : null}
        <DSText variant="value">{label}</DSText>
        {detail ? (
          <DSText variant="meta" tone="secondary" style={{ lineHeight: 18 }}>
            {detail}
          </DSText>
        ) : null}
      </View>
      <View style={{ width: 52, height: 32, borderRadius: 16, padding: 3, backgroundColor: value ? c.brand.primary : c.layer.off }}>
        <View
          style={{
            width: 26,
            height: 26,
            borderRadius: 13,
            backgroundColor: fixed.knob,
            transform: [{ translateX: value ? 20 : 0 }],
            shadowColor: fixed.shadow,
            shadowOpacity: 0.25,
            shadowRadius: 3,
            shadowOffset: { width: 0, height: 1 },
            elevation: 2,
          }}
        />
      </View>
    </Press>
  );
}
