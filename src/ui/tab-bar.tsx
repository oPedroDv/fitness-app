import { type ReactNode } from 'react';
import { View } from 'react-native';
import Animated, { LinearTransition, useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DSText, Icon, Press, type IconName, useDS } from './inoveo';
import { fixed, fontFamily } from './inoveo/tokens';

export type TabItem = { key: string; label: string; icon: IconName; active: boolean; onPress: () => void };

/** Botão de ação dentro da dock (não é aba): círculo verde Pulso com `add` (decisão de 2026-12-15, mantida). */
export type TabAction = { label: string; onPress: () => void };

function DockAction({ action }: { action: TabAction }) {
  return (
    <Press
      onPress={action.onPress}
      accessibilityRole="button"
      accessibilityLabel={action.label}
      pressedScale={0.88}
      haptic="light"
      style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: fixed.pulse.fill, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name="add" size={26} color={fixed.pulse.onFill} />
    </Press>
  );
}

/**
 * Dock Instrumento (ADR 0005): pílula flutuante, destacada das bordas, com o material de vidro do tema
 * (`background.nav`) e a sombra da placa. A aba ativa vira uma pílula escura com ícone e rótulo; as outras mostram só o
 * ícone (o rótulo continua para leitores de tela). A troca de aba anima o tamanho das pílulas, exceto com "reduzir
 * movimento". `action` entra no meio; `above` fica acima da dock (mini barra da sessão).
 */
export function TabBar({ items, above, action }: { items: TabItem[]; above?: ReactNode; action?: TabAction }) {
  const { c } = useDS();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  const layoutAnim = reduceMotion ? undefined : LinearTransition.springify().damping(18).stiffness(220);
  const middle = Math.ceil(items.length / 2);
  return (
    <View style={{ backgroundColor: c.background.primary }}>
      {above}
      <View style={{ paddingHorizontal: 14, paddingTop: 6, paddingBottom: Math.max(insets.bottom, 12) }}>
        <View
          accessibilityRole="tablist"
          style={{
            height: 64,
            borderRadius: 32,
            backgroundColor: c.background.nav,
            boxShadow: c.layer.shadow || undefined,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingHorizontal: 8,
          }}>
          {items.map((tab, index) => {
            const button = (
              <Animated.View key={tab.key} layout={layoutAnim}>
                <Press
                  onPress={tab.onPress}
                  haptic={tab.active ? undefined : 'selection'}
                  animateColor
                  pressedScale={0.92}
                  accessibilityRole="tab"
                  accessibilityLabel={tab.label}
                  accessibilityState={{ selected: tab.active }}
                  style={{
                    height: 48,
                    minWidth: 48,
                    borderRadius: 24,
                    paddingHorizontal: tab.active ? 16 : 0,
                    backgroundColor: tab.active ? c.text.primary : 'transparent',
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                  }}>
                  <Icon name={tab.icon} size={22} color={tab.active ? c.background.primary : c.text.secondary} />
                  {tab.active ? (
                    <DSText style={{ fontFamily: fontFamily[600], fontSize: 14, color: c.background.primary }} numberOfLines={1}>
                      {tab.label}
                    </DSText>
                  ) : null}
                </Press>
              </Animated.View>
            );
            return action && index === middle ? [<DockAction key="dock-action" action={action} />, button] : button;
          })}
        </View>
      </View>
    </View>
  );
}
