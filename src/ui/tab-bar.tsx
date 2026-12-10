import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DSText, Icon, type IconName, useDS } from './inoveo';
import { fontFamily } from './inoveo/tokens';

export type TabItem = { key: string; label: string; icon: IconName; active: boolean; onPress: () => void };

/**
 * Barra inferior INOVEO, estilo "Rotas" do protótipo (5 abas atuais): fundo `background.nav`, borda de cima
 * `border.subtle`; cada aba com ícone 26 e rótulo 11·700. Ativa: `brand.primary` e traço 28 × 3 no topo; inativa:
 * `text.secondary`. `above` fica logo acima da barra (mini barra da sessão em andamento).
 */
export function TabBar({ items, above }: { items: TabItem[]; above?: ReactNode }) {
  const { c } = useDS();
  const insets = useSafeAreaInsets();
  return (
    <View>
      {above}
      <View
        accessibilityRole="tablist"
        style={{
          flexDirection: 'row',
          borderTopWidth: 1,
          borderTopColor: c.border.subtle,
          backgroundColor: c.background.nav,
          paddingTop: 6,
          paddingHorizontal: 4,
          paddingBottom: Math.max(insets.bottom, 8),
        }}>
        {items.map((tab) => {
          const color = tab.active ? c.brand.primary : c.text.secondary;
          return (
            <Pressable
              key={tab.key}
              onPress={tab.onPress}
              accessibilityRole="tab"
              accessibilityLabel={tab.label}
              accessibilityState={{ selected: tab.active }}
              style={{ flex: 1, height: 58, alignItems: 'center', justifyContent: 'center', gap: 3 }}>
              <View
                style={{
                  position: 'absolute',
                  top: -7,
                  width: 28,
                  height: 3,
                  borderBottomLeftRadius: 3,
                  borderBottomRightRadius: 3,
                  backgroundColor: tab.active ? c.brand.primary : 'transparent',
                }}
              />
              <Icon name={tab.icon} size={26} color={color} />
              <DSText style={{ fontFamily: fontFamily[700], fontSize: 11, color }} numberOfLines={1}>
                {tab.label}
              </DSText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
