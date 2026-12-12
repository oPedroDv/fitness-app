import { Tabs } from 'expo-router';

import { SessionMiniBar } from '@/features/training';
import { TabBar, type TabItem } from '@/ui';

const TABS: Record<string, { label: string; icon: TabItem['icon'] }> = {
  index: { label: 'Início', icon: 'home' },
  training: { label: 'Treino', icon: 'fitness-center' },
  progress: { label: 'Progresso', icon: 'timeline' },
  // Comunidade no lugar do Diário (decisão de 2026-12-12); o Diário fica no segmentado de Progresso.
  community: { label: 'Comunidade', icon: 'group' },
  account: { label: 'Conta', icon: 'person' },
};

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={({ state, navigateToTab }) => (
        <TabBar
          // Mini barra da sessão em andamento em todas as abas, exceto Início (plano, fase 2).
          above={state.routes[state.index]?.name === 'index' ? null : <SessionMiniBar />}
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
  );
}
