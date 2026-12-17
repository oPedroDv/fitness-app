import { Stack } from 'expo-router';

import { OnboardingGate } from '@/features/onboarding';

/** Telas empilhadas desenham o próprio cabeçalho (StackHeader do design system). Antes, o onboarding (ADR 0024). */
export default function AppLayout() {
  return (
    <OnboardingGate>
      <Stack screenOptions={{ headerShown: false }} />
    </OnboardingGate>
  );
}
