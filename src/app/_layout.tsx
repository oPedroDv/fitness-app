import {
  Figtree_400Regular,
  Figtree_500Medium,
  Figtree_600SemiBold,
  Figtree_700Bold,
  Figtree_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/figtree';
import {
  Geist_300Light,
  Geist_400Regular,
  Geist_500Medium,
  Geist_600SemiBold,
  Geist_700Bold,
  Geist_800ExtraBold,
} from '@expo-google-fonts/geist';
import { QueryClientProvider } from '@tanstack/react-query';
import { DarkTheme, DefaultTheme, ThemeProvider as NavigationTheme, SplashScreen, Stack, usePathname } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { View } from 'react-native';

import { createQueryClient } from '@/api/query-client';
import { SessionProvider, useSession } from '@/auth/session';
import { AUTH_BRAND_POSITION, AUTH_BRAND_POSITION_WIDE } from '@/features/auth';
import { ThemeProvider, ToastProvider, useTheme } from '@/ui';
import { BrandIntro, ConfirmProvider, useDS, useWideLayout } from '@/ui/inoveo';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [queryClient] = useState(createQueryClient);
  const [fontsLoaded, fontError] = useFonts({
    Figtree_400Regular,
    Figtree_500Medium,
    Figtree_600SemiBold,
    Figtree_700Bold,
    Figtree_800ExtraBold,
    Geist_300Light,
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

/** Telas de acesso abertas por link que não mostram a marca no topo: a abertura não leva a marca até elas. */
const AUTH_WITHOUT_BRAND = ['/register', '/forgot-password', '/reset-password'];

/**
 * Rotas protegidas: `(app)` só com sessão; `(auth)` só sem sessão (Expo Router, Stack.Protected). Por cima, uma vez a
 * cada abertura do app, a animação da marca (`BrandIntro`): sem sessão ela termina no lugar da marca da tela Entrar.
 */
function RootNavigator() {
  const { token, isLoading } = useSession();
  const pathname = usePathname();
  const wide = useWideLayout();
  const [showIntro, setShowIntro] = useState(true);
  if (isLoading) return null;
  SplashScreen.hide();
  // Em tela larga a marca aparece em todas as telas de acesso, no mesmo lugar.
  const toSignIn = !token && (wide || !AUTH_WITHOUT_BRAND.includes(pathname));
  return (
    <View style={{ flex: 1 }}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Protected guard={!!token}>
          <Stack.Screen name="(app)" />
        </Stack.Protected>
        <Stack.Protected guard={!token}>
          <Stack.Screen name="(auth)" />
        </Stack.Protected>
      </Stack>
      {showIntro ? <BrandIntro target={toSignIn ? (wide ? AUTH_BRAND_POSITION_WIDE : AUTH_BRAND_POSITION) : null} onDone={() => setShowIntro(false)} /> : null}
    </View>
  );
}
