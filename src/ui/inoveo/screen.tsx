import type { PropsWithChildren } from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useDS } from './theme';

/**
 * Tela rolável das abas no visual INOVEO: fundo `background.primary`, área segura no topo, margem lateral
 * `padding` (18 no Início, como no protótipo) e `gap` entre blocos.
 */
export function DSScreen({
  children,
  padding = 18,
  gap = 14,
  refreshing,
  onRefresh,
}: PropsWithChildren<{ padding?: number; gap?: number; refreshing?: boolean; onRefresh?: () => void }>) {
  const { c } = useDS();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: c.background.primary }}>
      <View style={{ height: insets.top }} />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        refreshControl={
          onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor={c.brand.primary} /> : undefined
        }
        contentContainerStyle={{ paddingHorizontal: padding, paddingTop: 6, paddingBottom: 28, gap }}>
        {children}
      </ScrollView>
    </View>
  );
}
