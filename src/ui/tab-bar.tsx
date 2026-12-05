import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { T } from './text';
import { font, size, useColors } from './theme';

export type TabItem = { key: string; label: string; active: boolean; onPress: () => void };

/** Barra de abas do design: 5 colunas, traço 22×4 acima do rótulo (accent quando ativa), sem ícones. */
export function TabBar({ items }: { items: TabItem[] }) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  return (
    <View
      accessibilityRole="tablist"
      style={{
        flexDirection: 'row',
        borderTopWidth: 1,
        borderTopColor: c.line,
        backgroundColor: c.bg,
        paddingHorizontal: 6,
        paddingBottom: Math.max(insets.bottom, 8),
      }}>
      {items.map((tab) => (
        <Pressable
          key={tab.key}
          onPress={tab.onPress}
          accessibilityRole="tab"
          accessibilityLabel={tab.label}
          accessibilityState={{ selected: tab.active }}
          style={{ flex: 1, height: size.tabBar, alignItems: 'center', justifyContent: 'center', gap: 7 }}>
          <View style={{ width: 22, height: 4, borderRadius: 2, backgroundColor: tab.active ? c.accent : 'transparent' }} />
          <T
            variant="tab"
            style={{ color: tab.active ? c.text : c.muted, fontFamily: tab.active ? font.bold : font.medium }}>
            {tab.label}
          </T>
        </Pressable>
      ))}
    </View>
  );
}
