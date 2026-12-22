import { View } from 'react-native';

import { cardSurface, DSText, ds, Icon, type IconName, Press, useDS } from '@/ui/inoveo';

export type OptionItem<V extends string> = { value: V; label: string; description?: string; icon?: IconName };

/**
 * Lista de opções (mock "Questionario"): linhas de altura mínima 52 e raio 16, só o rótulo (16·500) e o indicador de
 * 22. Selecionada: fundo de tinta, texto claro e o indicador verde com o check. Escolha única ou múltipla (só muda o
 * papel de acessibilidade). Ícone e descrição das opções ficam só no rótulo de acessibilidade.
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
    <View style={{ gap: 8 }} accessibilityRole={multiple ? undefined : 'radiogroup'}>
      {options.map((o) => {
        const on = selected.includes(o.value);
        return (
          <Press
            key={o.value}
            onPress={() => onSelect(o.value)}
            accessibilityRole={multiple ? 'checkbox' : 'radio'}
            accessibilityState={multiple ? { checked: on } : { selected: on }}
            accessibilityLabel={o.description ? `${o.label}. ${o.description}` : o.label}
            pressedScale={0.99}
            style={{
              ...(on ? null : cardSurface(c)),
              minHeight: 52,
              borderRadius: 16,
              backgroundColor: on ? c.text.primary : c.layer.card,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              paddingLeft: 18,
              paddingRight: 16,
              paddingVertical: 14,
            }}>
            <DSText variant="option" style={{ flex: 1, color: on ? c.background.primary : c.text.primary }}>
              {o.label}
            </DSText>
            <View
              style={{
                width: 22,
                height: 22,
                borderRadius: 11,
                borderWidth: on ? 0 : 1.5,
                borderColor: c.border.strong,
                backgroundColor: on ? ds.fixed.pulse.fill : 'transparent',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
              {on ? <Icon name="check" size={14} color={ds.fixed.pulse.onFill} /> : null}
            </View>
          </Press>
        );
      })}
    </View>
  );
}
