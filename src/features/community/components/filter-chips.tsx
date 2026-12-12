import { ScrollView, View } from 'react-native';

import { DSText, Icon, Press, ds, useDS, type IconName } from '@/ui/inoveo';

import { GradientFill } from './gradient-fill';

export type CommunityFilter = 'Todos' | 'Desafios' | 'Conquistas' | 'Grupos';

const CHIPS: { label: CommunityFilter; icon: IconName }[] = [
  { label: 'Todos', icon: 'group' },
  { label: 'Desafios', icon: 'bar-chart' },
  { label: 'Conquistas', icon: 'emoji-events' },
  { label: 'Grupos', icon: 'group' },
];

/** Chips da Comunidade (protótipo): pílula de 30, 12; ativo em degradê com texto escuro, inativo com contorno. */
export function FilterChips({ value, onChange }: { value: CommunityFilter; onChange: (value: CommunityFilter) => void }) {
  const { c } = useDS();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -18 }} contentContainerStyle={{ paddingHorizontal: 18, gap: 7.5, flexGrow: 1 }}>
      {CHIPS.map((chip) => {
        const active = chip.label === value;
        const fg = active ? c.text.onBrand : c.text.soft;
        return (
          <Press
            key={chip.label}
            onPress={() => onChange(chip.label)}
            accessibilityRole="button"
            accessibilityLabel={chip.label}
            accessibilityState={{ selected: active }}
            pressedScale={0.96}
            style={{
              flexGrow: 1,
              height: 30,
              paddingHorizontal: 8,
              borderRadius: 15,
              overflow: 'hidden',
              backgroundColor: active ? undefined : c.surface.primary,
              borderWidth: active ? 0 : 1,
              borderColor: c.border.subtle,
            }}>
            {active ? <GradientFill radius={15} /> : null}
            <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 3 }}>
              <Icon name={chip.icon} size={19} color={fg} />
              <DSText style={{ fontFamily: ds.fontFamily[active ? 600 : 500], fontSize: 12, color: fg }} numberOfLines={1}>
                {chip.label}
              </DSText>
            </View>
          </Press>
        );
      })}
    </ScrollView>
  );
}
