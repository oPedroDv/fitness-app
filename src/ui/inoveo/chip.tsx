import { ScrollView, View } from 'react-native';

import { Press } from './press';
import { DSText } from './text';
import { useDS } from './theme';
import { fontFamily, layout, radius } from './tokens';

/** Chip: pílula 40, 14·700. Selecionado `brand.primary` com texto `background.primary`; senão `layer.raised` (ADR 0004). */
export function Chip({ label, selected, onPress, disabled }: { label: string; selected?: boolean; onPress?: () => void; disabled?: boolean }) {
  const { c } = useDS();
  return (
    <Press
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: !!selected }}
      haptic="selection"
      animateColor
      pressedScale={0.95}
      style={{
        height: 40,
        minWidth: 44,
        paddingHorizontal: 16,
        borderRadius: radius.pill,
        justifyContent: 'center',
        backgroundColor: selected ? c.brand.primary : c.layer.raised,
      }}>
      <DSText style={{ fontFamily: fontFamily[700], fontSize: 14, color: selected ? c.background.primary : c.text.primary }} numberOfLines={1}>
        {label}
      </DSText>
    </Press>
  );
}

type Option<V> = { value: V; label: string; disabled?: boolean };

/**
 * Grupo de chips, escolha única (`value`) ou múltipla (`values`). `scroll`: uma linha com rolagem lateral que vai até a
 * borda da tela (protótipo, seletor de medições); senão quebra em linhas. Espaço de 8 entre os chips.
 */
export function ChipGroup<V extends string>({
  options,
  value,
  values,
  onChange,
  scroll,
}: {
  options: Option<V>[];
  value?: V;
  values?: V[];
  onChange: (value: V) => void;
  scroll?: boolean;
}) {
  const chips = options.map((o) => (
    <Chip
      key={o.value}
      label={o.label}
      disabled={o.disabled}
      selected={values ? values.includes(o.value) : value === o.value}
      onPress={() => onChange(o.value)}
    />
  ));
  if (scroll) {
    return (
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ marginHorizontal: -layout.screenMargin }}
        contentContainerStyle={{ paddingHorizontal: layout.screenMargin, gap: 8 }}>
        {chips}
      </ScrollView>
    );
  }
  return <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{chips}</View>;
}
