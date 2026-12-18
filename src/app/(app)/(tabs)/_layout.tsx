import { Tabs } from 'expo-router';
import { useState } from 'react';

import { ComposerSheet } from '@/features/community';
import { SessionMiniBar } from '@/features/training';
import { TabBar, type TabItem } from '@/ui';
import { GlassTabInsetProvider } from '@/ui/inoveo';

// Barra com o + no meio para publicar (decisão de 2026-12-15): Progresso e Diário ficam no segmentado da aba Treino.
// Comunidade no lugar do Diário (decisão de 2026-12-12).
const TABS: Record<string, { label: string; icon: TabItem['icon'] }> = {
  index: { label: 'Início', icon: 'home' },
  training: { label: 'Treino', icon: 'fitness-center' },
  community: { label: 'Comunidade', icon: 'group' },
  account: { label: 'Conta', icon: 'person' },
};

export default function TabsLayout() {
  const [composing, setComposing] = useState(false);
  return (
    <GlassTabInsetProvider>
      <Tabs
        screenOptions={{ headerShown: false }}
        tabBar={({ state, navigateToTab }) => (
          <TabBar
            // Mini barra da sessão em andamento em todas as abas, exceto Início (plano, fase 2).
            above={state.routes[state.index]?.name === 'index' ? null : <SessionMiniBar />}
            action={{ label: 'Nova publicação', onPress: () => setComposing(true) }}
            items={state.routes.map((route, index) => ({
              key: route.key,
              label: TABS[route.name]?.label ?? route.name,
              icon: TABS[route.name]?.icon ?? 'circle',
              active: state.index === index,
              onPress: () => navigateToTab(route.key),
            }))}
          />
        )}>
        {Object.entries(TABS).map(([name, tab]) => (
          <Tabs.Screen key={name} name={name} options={{ title: tab.label }} />
        ))}
      </Tabs>
      {/* Montada de novo a cada abertura: começa vazia. */}
      <ComposerSheet key={composing ? 'open' : 'closed'} visible={composing} onClose={() => setComposing(false)} />
    </GlassTabInsetProvider>
  );
}
