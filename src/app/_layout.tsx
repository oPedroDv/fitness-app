import { QueryClientProvider } from '@tanstack/react-query';
import { DarkTheme, DefaultTheme, SplashScreen, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { useColorScheme } from 'react-native';

import { createQueryClient } from '@/api/query-client';
import { SessionProvider, useSession } from '@/auth/session';
import { useColors } from '@/ui/theme';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [queryClient] = useState(createQueryClient);
  const c = useColors();
  const base = useColorScheme() === 'dark' ? DarkTheme : DefaultTheme;
  // Tema da navegação (cabeçalhos, abas, fundo das telas) com as cores do app, claro ou escuro.
  const theme = {
    ...base,
    colors: { ...base.colors, primary: c.primary, background: c.background, card: c.card, text: c.text, border: c.border },
  };
  return (
    <QueryClientProvider client={queryClient}>
      <SessionProvider>
        <ThemeProvider value={theme}>
          <StatusBar style="auto" />
          <RootNavigator />
        </ThemeProvider>
      </SessionProvider>
    </QueryClientProvider>
  );
}

/** Rotas protegidas: `(app)` só com sessão; `(auth)` só sem sessão (Expo Router, Stack.Protected). */
function RootNavigator() {
  const { token, isLoading } = useSession();
  if (isLoading) return null;
  SplashScreen.hide();
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={!!token}>
        <Stack.Screen name="(app)" />
      </Stack.Protected>
      <Stack.Protected guard={!token}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
    </Stack>
  );
}
