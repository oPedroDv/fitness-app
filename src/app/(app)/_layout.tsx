import { Stack } from 'expo-router';

import { useColors } from '@/ui/theme';

export default function AppLayout() {
  const c = useColors();
  return (
    <Stack
      screenOptions={{
        headerBackTitle: 'Voltar',
        headerStyle: { backgroundColor: c.card },
        headerTintColor: c.primary,
        headerTitleStyle: { color: c.text },
      }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="session/[id]" options={{ title: 'Sessão' }} />
      <Stack.Screen name="plan/[id]" options={{ title: 'Plano' }} />
      <Stack.Screen name="plan/edit" options={{ title: 'Plano de treino' }} />
      <Stack.Screen name="goal/[id]" options={{ title: 'Objetivo' }} />
      <Stack.Screen name="goal/edit" options={{ title: 'Objetivo' }} />
      <Stack.Screen name="meal/edit" options={{ title: 'Refeição' }} />
      <Stack.Screen name="profile" options={{ title: 'Perfil' }} />
      <Stack.Screen name="delete-account" options={{ title: 'Excluir conta' }} />
    </Stack>
  );
}
