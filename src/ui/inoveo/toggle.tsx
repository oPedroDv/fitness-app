import { View } from 'react-native';

import { Press } from './press';
import { DSText } from './text';
import { useDS } from './theme';
import { fixed, fontFamily } from './tokens';

/**
 * Interruptor (protótipo, "Dia de descanso"): trilho 52 × 32, raio 16, padding 3; ligado `brand.primary`, desligado
 * `surface.elevated`; bolinha branca de 26 com sombra. Com `label`, vira a linha inteira tocável (título 15·700 e
 * detalhe 12 `text.secondary`).
 */
export function Toggle({
  value,
  onChange,
  label,
  detail,
  disabled,
}: {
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
      accessibilityLabel={label}
      accessibilityState={{ checked: value, disabled: !!disabled }}
      style={{ minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingVertical: 14 }}>
      <View style={{ flex: 1 }}>
        <DSText style={{ fontSize: 15, fontFamily: fontFamily[700] }}>{label}</DSText>
        {detail ? (
          <DSText variant="caption" tone="secondary" style={{ marginTop: 2, fontFamily: fontFamily[400] }}>
            {detail}
          </DSText>
        ) : null}
      </View>
      <View style={{ width: 52, height: 32, borderRadius: 16, padding: 3, backgroundColor: value ? c.brand.primary : c.surface.elevated }}>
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
