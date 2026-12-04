import { Stack } from 'expo-router';

import { useColors } from '@/ui/theme';

export default function AuthLayout() {
  const c = useColors();
  return (
    <Stack
      screenOptions={{
        headerBackTitle: 'Voltar',
        headerStyle: { backgroundColor: c.card },
        headerTintColor: c.primary,
        headerTitleStyle: { color: c.text },
      }}>
      <Stack.Screen name="sign-in" options={{ headerShown: false }} />
      <Stack.Screen name="register" options={{ title: 'Criar conta' }} />
      <Stack.Screen name="forgot-password" options={{ title: 'Recuperar acesso' }} />
      <Stack.Screen name="reset-password" options={{ title: 'Nova senha' }} />
    </Stack>
  );
}
