import type { PropsWithChildren, ReactNode } from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useDS } from './theme';

/**
 * Tela rolável no visual INOVEO: fundo `background.primary`, área segura no topo, margem lateral `padding` (18 no
 * Início, 20 nas abas, 16 na sessão, como no protótipo) e `gap` entre blocos. `header` fica fixo acima da rolagem;
 * `overlay` flutua sobre ela (ex.: descanso da sessão); `onEndReached` carrega a página seguinte de uma lista.
 */
export function DSScreen({
  children,
  padding = 18,
  gap = 14,
  refreshing,
  onRefresh,
  header,
  overlay,
  bottomInset = 28,
  onEndReached,
}: PropsWithChildren<{
  padding?: number;
  gap?: number;
  refreshing?: boolean;
  onRefresh?: () => void;
  header?: ReactNode;
  overlay?: ReactNode;
  bottomInset?: number;
  /** Chamado ao chegar perto do fim da rolagem (feed por cursor). */
  onEndReached?: () => void;
}>) {
  const { c } = useDS();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: c.background.primary }}>
      <View style={{ height: insets.top }} />
      {header ? <View style={{ paddingHorizontal: padding, paddingTop: 4 }}>{header}</View> : null}
      <ScrollView
        keyboardShouldPersistTaps="handled"
        scrollEventThrottle={onEndReached ? 200 : undefined}
        onScroll={
          onEndReached
            ? ({ nativeEvent: { layoutMeasurement, contentOffset, contentSize } }) => {
                if (layoutMeasurement.height + contentOffset.y >= contentSize.height - 400) onEndReached();
              }
            : undefined
        }
        automaticallyAdjustKeyboardInsets
        refreshControl={
          onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor={c.brand.primary} /> : undefined
        }
        contentContainerStyle={{ paddingHorizontal: padding, paddingTop: header ? 10 : 6, paddingBottom: bottomInset + insets.bottom, gap }}>
        {children}
      </ScrollView>
      {overlay}
    </View>
  );
}
