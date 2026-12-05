import { Stack } from 'expo-router';

/** Telas empilhadas desenham o próprio cabeçalho (StackHeader do design system). */
export default function AppLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
