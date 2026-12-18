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

/** Chips da Comunidade (protótipo): pílula de 36; ativo em degradê com texto escuro, inativo sem borda (ADR 0004 do app). */
export function FilterChips({ value, onChange }: { value: CommunityFilter; onChange: (value: CommunityFilter) => void }) {
  const { c } = useDS();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -ds.layout.screenMargin }} contentContainerStyle={{ paddingHorizontal: ds.layout.screenMargin, gap: ds.spacing.sm, flexGrow: 1 }}>
      {CHIPS.map((chip) => {
        const active = chip.label === value;
        const fg = active ? c.text.onBrand : c.text.primary;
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
              height: 36,
              paddingHorizontal: 10,
              borderRadius: 18,
              overflow: 'hidden',
              backgroundColor: active ? undefined : c.layer.card,
            }}>
            {active ? <GradientFill radius={18} /> : null}
            <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
              <Icon name={chip.icon} size={18} color={active ? fg : c.text.secondary} />
              <DSText variant="meta" style={{ color: fg }} numberOfLines={1}>
                {chip.label}
              </DSText>
            </View>
          </Press>
        );
      })}
    </ScrollView>
  );
}
