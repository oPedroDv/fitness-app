import { Tabs } from 'expo-router';
import { useState } from 'react';

import { useAccount } from '@/features/account';
import { ComposerSheet } from '@/features/community';
import { SessionMiniBar } from '@/features/training';
import { initialsOf } from '@/lib/format';
import { TabBar, TopBar, type TabItem } from '@/ui';
import { useWideLayout } from '@/ui/inoveo';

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
  // Web em tela larga: o mesmo menu, com as mesmas rotas, no topo (decisão de 2026-12-21).
  const wide = useWideLayout();
  const account = useAccount();
  return (
    <>
      <Tabs
        screenOptions={{ headerShown: false, tabBarPosition: wide ? 'top' : 'bottom' }}
        tabBar={({ state, navigateToTab }) => {
          const items: TabItem[] = state.routes.map((route, index) => ({
            key: route.key,
            label: TABS[route.name]?.label ?? route.name,
            icon: TABS[route.name]?.icon ?? 'circle',
            active: state.index === index,
            onPress: () => navigateToTab(route.key),
          }));
          const action = { label: 'Nova publicação', onPress: () => setComposing(true) };
          // Mini barra da sessão em andamento em todas as abas, exceto Início (plano, fase 2).
          const miniBar = state.routes[state.index]?.name === 'index' ? null : <SessionMiniBar />;
          if (!wide) return <TabBar above={miniBar} action={action} items={items} />;
          const accountKey = state.routes.find((route) => route.name === 'account')?.key;
          return (
            <TopBar
              below={miniBar}
              action={action}
              items={items}
              avatar={{ initials: initialsOf(account.data?.displayName), label: 'Abrir Conta', onPress: () => accountKey && navigateToTab(accountKey) }}
            />
          );
        }}>
        {Object.entries(TABS).map(([name, tab]) => (
          <Tabs.Screen key={name} name={name} options={{ title: tab.label }} />
        ))}
      </Tabs>
      {/* Montada de novo a cada abertura: começa vazia. */}
      <ComposerSheet key={composing ? 'open' : 'closed'} visible={composing} onClose={() => setComposing(false)} />
    </>
  );
}
