import { View } from 'react-native';

import { Press } from './press';
import { DSText } from './text';
import { useDS } from './theme';
import { fixed, fontFamily, radius } from './tokens';

/**
 * Controle segmentado (protótipo: Histórico, Aparência): trilho `surface.elevated`, raio 14, padding e espaço 4; itens
 * de 40 e raio 10, 14·700. Ativo: `surface.primary`, texto `text.primary` e sombra leve; inativo: transparente,
 * `text.secondary`.
 */
export function SegmentedControl<V extends string>({
  options,
  value,
  onChange,
  accessibilityLabel,
}: {
  options: { value: V; label: string; disabled?: boolean }[];
  value?: V;
  onChange: (value: V) => void;
  accessibilityLabel?: string;
}) {
  const { c } = useDS();
  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel={accessibilityLabel}
      style={{ flexDirection: 'row', gap: 4, padding: 4, borderRadius: radius.field, backgroundColor: c.surface.elevated }}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <Press
            key={o.value}
            onPress={() => onChange(o.value)}
            disabled={o.disabled}
            accessibilityRole="tab"
            accessibilityLabel={o.label}
            accessibilityState={{ selected: active, disabled: !!o.disabled }}
            style={[
              { flex: 1, height: 40, borderRadius: radius.fieldSm, alignItems: 'center', justifyContent: 'center' },
              active
                ? {
                    backgroundColor: c.surface.primary,
                    shadowColor: fixed.shadow,
                    shadowOpacity: 0.18,
                    shadowRadius: 3,
                    shadowOffset: { width: 0, height: 1 },
                    elevation: 1,
                  }
                : null,
            ]}>
            <DSText style={{ fontFamily: fontFamily[700], fontSize: 14, color: active ? c.text.primary : c.text.secondary }} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>
              {o.label}
            </DSText>
          </Press>
        );
      })}
    </View>
  );
}
