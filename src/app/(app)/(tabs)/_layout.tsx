import { Tabs } from 'expo-router';

import { TabBar } from '@/ui';

const LABELS: Record<string, string> = {
  index: 'Início',
  training: 'Treino',
  progress: 'Progresso',
  diary: 'Diário',
  account: 'Conta',
};

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={({ state, navigateToTab }) => (
        <TabBar
          items={state.routes.map((route, index) => ({
            key: route.key,
            label: LABELS[route.name] ?? route.name,
            active: state.index === index,
            onPress: () => navigateToTab(route.key),
          }))}
        />
      )}>
      {Object.entries(LABELS).map(([name, title]) => (
        <Tabs.Screen key={name} name={name} options={{ title }} />
      ))}
    </Tabs>
  );
}
