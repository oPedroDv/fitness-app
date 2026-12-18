import { View } from 'react-native';

import { DSText, ds, Icon, type IconName, Press, useDS } from '@/ui/inoveo';
import { type DSColors, radius } from '@/ui/inoveo/tokens';

export type OptionItem<V extends string> = { value: V; label: string; description?: string; icon?: IconName };

/** Cor de cada ícone de objetivo, pelo tipo de dado (ADR 0004 do app). */
const ICON_COLOR: Partial<Record<IconName, keyof DSColors['data']>> = {
  'fitness-center': 'training',
  'local-fire-department': 'energy',
  autorenew: 'body',
  'directions-run': 'time',
  repeat: 'hydration',
  'emoji-events': 'achievement',
  favorite: 'community',
  'self-improvement': 'body',
};

/**
 * Lista de opções em cartões de largura total, sem borda (escolha única ou múltipla). Selecionado: borda e fundo da
 * marca e o indicador preenchido; escolha única usa o círculo, múltipla o quadrado. O ícone leva a cor do tipo de dado.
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
    <View style={{ gap: ds.spacing.sm }} accessibilityRole={multiple ? undefined : 'radiogroup'}>
      {options.map((o) => {
        const on = selected.includes(o.value);
        const tone = o.icon ? ICON_COLOR[o.icon] : undefined;
        const iconColor = tone ? c.data[tone] : c.text.secondary;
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
              borderRadius: radius.card,
              borderWidth: 1,
              borderColor: on ? c.brand.primary : 'transparent',
              backgroundColor: on ? c.brand.soft : c.layer.card,
              boxShadow: on ? undefined : c.layer.shadow || undefined,
            }}>
            {o.icon ? (
              <View
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: radius.control,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: tone ? ds.alpha(iconColor, 0.16) : c.layer.raised,
                }}>
                <Icon name={o.icon} size={22} color={iconColor} />
              </View>
            ) : null}
            <View style={{ flex: 1, gap: 2 }}>
              <DSText variant="cardTitle">{o.label}</DSText>
              {o.description ? (
                <DSText variant="meta">
                  {o.description}
                </DSText>
              ) : null}
            </View>
            <Icon name={indicator} size={22} color={on ? c.brand.primary : c.text.secondary} />
          </Press>
        );
      })}
    </View>
  );
}
