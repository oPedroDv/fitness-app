import { useState, type PropsWithChildren, type ReactNode } from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GlassSurface, useGlassEnabled, useGlassTabInset } from './glass-surface';
import { useDS } from './theme';

/**
 * Tela rolável no visual INOVEO: fundo `background.primary`, área segura no topo, margem lateral `padding` (18 no
 * Início, 20 nas abas, 16 na sessão, como no protótipo) e `gap` entre blocos. `header` fica fixo acima da rolagem;
 * `overlay` flutua sobre ela (ex.: descanso da sessão); `onEndReached` carrega a página seguinte de uma lista.
 * No iPhone com vidro (`useGlassEnabled`), o cabeçalho vira vidro sobre a rolagem e o conteúdo passa por baixo dele e
 * da barra de abas; fora disso, a tela é a de sempre.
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
  const glass = useGlassEnabled();
  const tabInset = useGlassTabInset().height;
  const [glassHeader, setGlassHeader] = useState(0);
  const glassTop = glass && !!header;
  return (
    <View style={{ flex: 1, backgroundColor: c.background.primary }}>
      {glassTop ? null : <View style={{ height: insets.top }} />}
      {header && !glassTop ? <View style={{ paddingHorizontal: padding, paddingTop: 4 }}>{header}</View> : null}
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
        scrollIndicatorInsets={glassTop ? { top: glassHeader } : undefined}
        contentContainerStyle={{
          paddingHorizontal: padding,
          paddingTop: (glassTop ? glassHeader : 0) + (header ? 10 : 6),
          paddingBottom: bottomInset + insets.bottom + (glass ? tabInset : 0),
          gap,
        }}>
        {children}
      </ScrollView>
      {glassTop ? (
        <GlassSurface
          onLayout={(e) => setGlassHeader(e.nativeEvent.layout.height)}
          style={{ position: 'absolute', top: 0, left: 0, right: 0, paddingTop: insets.top + 4, paddingHorizontal: padding, paddingBottom: 4 }}>
          {header}
        </GlassSurface>
      ) : null}
      {overlay}
    </View>
  );
}
