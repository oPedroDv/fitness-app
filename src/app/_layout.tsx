import {
  Figtree_400Regular,
  Figtree_500Medium,
  Figtree_600SemiBold,
  Figtree_700Bold,
  Figtree_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/figtree';
import {
  Geist_400Regular,
  Geist_500Medium,
  Geist_600SemiBold,
  Geist_700Bold,
  Geist_800ExtraBold,
} from '@expo-google-fonts/geist';
import { QueryClientProvider } from '@tanstack/react-query';
import { DarkTheme, DefaultTheme, ThemeProvider as NavigationTheme, SplashScreen, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';

import { createQueryClient } from '@/api/query-client';
import { SessionProvider, useSession } from '@/auth/session';
import { ThemeProvider, ToastProvider, useTheme } from '@/ui';
import { ConfirmProvider, useDS } from '@/ui/inoveo';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [queryClient] = useState(createQueryClient);
  const [fontsLoaded, fontError] = useFonts({
    Figtree_400Regular,
    Figtree_500Medium,
    Figtree_600SemiBold,
    Figtree_700Bold,
    Figtree_800ExtraBold,
    Geist_400Regular,
    Geist_500Medium,
    Geist_600SemiBold,
    Geist_700Bold,
    Geist_800ExtraBold,
  });
  // Sem a fonte (erro de carga), o app segue com a fonte do sistema.
  if (!fontsLoaded && !fontError) return null;
  return (
    <QueryClientProvider client={queryClient}>
      <SessionProvider>
        <ThemeProvider>
          <ThemedApp />
        </ThemeProvider>
      </SessionProvider>
    </QueryClientProvider>
  );
}

/** Tema da navegação (fundo entre transições) com as cores do design, claro ou escuro. */
function ThemedApp() {
  const { colors: c, scheme } = useTheme();
  const { c: ds } = useDS();
  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const theme = {
    ...base,
    colors: { ...base.colors, primary: c.accent, background: ds.background.primary, card: ds.background.primary, text: c.text, border: c.line },
  };
  return (
    <NavigationTheme value={theme}>
      <ToastProvider>
        <ConfirmProvider>
          <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
          <RootNavigator />
        </ConfirmProvider>
      </ToastProvider>
    </NavigationTheme>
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
