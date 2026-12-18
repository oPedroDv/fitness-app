import { GlassContainer } from 'expo-glass-effect';
import { useId, type ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DSText, Icon, Press, type IconName, useDS } from './inoveo';
import { FillSvg } from './inoveo/fill-svg';
import { GlassSurface, useGlassEnabled, useGlassTabInset } from './inoveo/glass-surface';
import { alpha, fixed, fontFamily } from './inoveo/tokens';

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
  const glass = useGlassEnabled();
  const middle = Math.ceil(items.length / 2);
  if (glass) return <GlassTabBar items={items} above={above} action={action} />;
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

/** Altura da cápsula de vidro e do botão + dentro dela. */
const CAPSULE = 64;
const PLUS = 48;

/**
 * Barra no iPhone com Liquid Glass (pedido do responsável, 2026-12-18): cápsula de vidro arredondada que flutua sobre o
 * conteúdo, com as mesmas abas, e o + como círculo de vidro tingido de verde, interativo, fundido com a cápsula
 * (`GlassContainer`). A altura total vai para as telas das abas reservarem o espaço no fim da rolagem. Sem vidro,
 * `TabBar` desenha a barra de sempre.
 */
function GlassTabBar({ items, above, action }: { items: TabItem[]; above?: ReactNode; action?: TabAction }) {
  const { c } = useDS();
  const insets = useSafeAreaInsets();
  const { setHeight } = useGlassTabInset();
  const middle = Math.ceil(items.length / 2);
  return (
    <View
      pointerEvents="box-none"
      onLayout={(e) => setHeight(e.nativeEvent.layout.height)}
      style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }}>
      {above}
      <View pointerEvents="box-none" style={{ paddingHorizontal: 16, paddingTop: 6, paddingBottom: Math.max(insets.bottom - 8, 12) }}>
        <GlassContainer spacing={10}>
          <GlassSurface
            accessibilityRole="tablist"
            style={{ flexDirection: 'row', alignItems: 'center', height: CAPSULE, borderRadius: CAPSULE / 2, paddingHorizontal: 6 }}>
            {items.map((tab, index) => {
              const color = tab.active ? c.brand.primary : c.text.secondary;
              const button = (
                <Pressable
                  key={tab.key}
                  onPress={tab.onPress}
                  accessibilityRole="tab"
                  accessibilityLabel={tab.label}
                  accessibilityState={{ selected: tab.active }}
                  style={{
                    flex: 1,
                    height: CAPSULE - 10,
                    borderRadius: (CAPSULE - 10) / 2,
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 2,
                    backgroundColor: tab.active ? alpha(c.brand.primary, 0.14) : 'transparent',
                  }}>
                  <Icon name={tab.icon} size={24} color={color} />
                  <DSText style={{ fontFamily: fontFamily[700], fontSize: 10, color }} numberOfLines={1}>
                    {tab.label}
                  </DSText>
                </Pressable>
              );
              return action && index === middle ? [<View key="center-slot" style={{ flex: 1 }} />, button] : button;
            })}
          </GlassSurface>
          {action ? (
            <GlassSurface
              interactive
              tintColor={c.brand.primary}
              style={{ position: 'absolute', top: (CAPSULE - PLUS) / 2, left: '50%', marginLeft: -PLUS / 2, width: PLUS, height: PLUS, borderRadius: PLUS / 2 }}>
              <Press
                onPress={action.onPress}
                accessibilityRole="button"
                accessibilityLabel={action.label}
                pressedScale={0.92}
                style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="add" size={30} color={c.text.onBrand} />
              </Press>
            </GlassSurface>
          ) : null}
        </GlassContainer>
      </View>
    </View>
  );
}
