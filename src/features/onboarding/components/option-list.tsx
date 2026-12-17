import { View } from 'react-native';

import { DSText, Icon, type IconName, Press, useDS } from '@/ui/inoveo';
import { fontFamily, radius } from '@/ui/inoveo/tokens';

export type OptionItem<V extends string> = { value: V; label: string; description?: string; icon?: IconName };

/**
 * Lista de opções em cartões de largura total (escolha única ou múltipla). Selecionado: borda e fundo da marca e o
 * indicador preenchido; escolha única usa o círculo, múltipla o quadrado.
 */
export function OptionList<V extends string>({
  options,
  selected,
  multiple,
  onSelect,
}: {
  options: OptionItem<V>[];
  selected: V[];
  multiple?: boolean;
  onSelect: (value: V) => void;
}) {
  const { c } = useDS();
  return (
    <View style={{ gap: 10 }} accessibilityRole={multiple ? undefined : 'radiogroup'}>
      {options.map((o) => {
        const on = selected.includes(o.value);
        const indicator: IconName = multiple ? (on ? 'check-box' : 'check-box-outline-blank') : on ? 'check-circle' : 'radio-button-unchecked';
        return (
          <Press
            key={o.value}
            onPress={() => onSelect(o.value)}
            accessibilityRole={multiple ? 'checkbox' : 'radio'}
            accessibilityState={multiple ? { checked: on } : { selected: on }}
            accessibilityLabel={o.description ? `${o.label}. ${o.description}` : o.label}
            style={{
              minHeight: 56,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 14,
              paddingHorizontal: 16,
              paddingVertical: 12,
              borderRadius: radius.cardSm,
              borderWidth: 1,
              borderColor: on ? c.brand.primary : c.border.subtle,
              backgroundColor: on ? c.brand.soft : c.surface.primary,
            }}>
            {o.icon ? (
              <View
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 20,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: on ? c.brand.tint : c.surface.elevated,
                }}>
                <Icon name={o.icon} size={22} color={on ? c.brand.primary : c.text.secondary} />
              </View>
            ) : null}
            <View style={{ flex: 1, gap: 2 }}>
              <DSText style={{ fontFamily: fontFamily[600], fontSize: 16 }}>{o.label}</DSText>
              {o.description ? (
                <DSText variant="caption" tone="secondary">
                  {o.description}
                </DSText>
              ) : null}
            </View>
            <Icon name={indicator} size={22} color={on ? c.brand.primary : c.text.tertiary} />
          </Press>
        );
      })}
    </View>
  );
}
