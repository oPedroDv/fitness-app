import { useId, type ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DSText, Icon, Press, type IconName, useDS } from './inoveo';
import { FillSvg } from './inoveo/fill-svg';
import { fixed, fontFamily } from './inoveo/tokens';

export type TabItem = { key: string; label: string; icon: IconName; active: boolean; onPress: () => void };

/** Botão do meio da barra (não é aba): círculo com o degradê do botão primário e o ícone `add`. */
export type TabAction = { label: string; onPress: () => void };

function CenterAction({ action }: { action: TabAction }) {
  const { c } = useDS();
  const id = useId().replace(/:/g, '');
  return (
    <View style={{ flex: 1, height: 58, alignItems: 'center', justifyContent: 'center' }}>
      <Press
        onPress={action.onPress}
        accessibilityRole="button"
        accessibilityLabel={action.label}
        pressedScale={0.92}
        style={{ width: 48, height: 48, borderRadius: 24, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
        <FillSvg>
          {(w, h) => (
            <>
              <Defs>
                <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
                  <Stop offset="0" stopColor={fixed.primaryGradient[0]} />
                  <Stop offset="1" stopColor={fixed.primaryGradient[1]} />
                </LinearGradient>
              </Defs>
              <Rect width={w} height={h} rx={24} ry={24} fill={`url(#${id})`} />
            </>
          )}
        </FillSvg>
        <Icon name="add" size={30} color={c.text.onBrand} />
      </Press>
    </View>
  );
}

/**
 * Barra inferior INOVEO, estilo "Rotas" do protótipo: fundo `background.nav`, borda de cima `border.subtle`; cada aba
 * com ícone 26 e rótulo 11·700. Ativa: `brand.primary` e traço 28 × 3 no topo; inativa: `text.secondary`. `action`
 * entra no meio das abas (botão +, decisão de 2026-12-15). `above` fica logo acima da barra (mini barra da sessão).
 */
export function TabBar({ items, above, action }: { items: TabItem[]; above?: ReactNode; action?: TabAction }) {
  const { c } = useDS();
  const insets = useSafeAreaInsets();
  const middle = Math.ceil(items.length / 2);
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
        {items.map((tab, index) => {
          const color = tab.active ? c.brand.primary : c.text.secondary;
          const button = (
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
          return action && index === middle ? [<CenterAction key="center-action" action={action} />, button] : button;
        })}
      </View>
    </View>
  );
}
