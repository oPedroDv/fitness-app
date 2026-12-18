import { Redirect, usePathname } from 'expo-router';
import type { PropsWithChildren } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { useSession } from '@/auth/session';
import { DSText, PrimaryButton, TextButton, useDS } from '@/ui/inoveo';

import { useOnboarding } from '../api';
import { Frame, Title } from './frame';

/**
 * Entrada condicionada ao onboarding (OB-01): enquanto a conta não o concluir, toda rota da área logada leva a ele.
 * O link que trouxe o usuário (ex.: convite) segue em `next`, para depois.
 */
export function OnboardingGate({ children }: PropsWithChildren) {
  const { c } = useDS();
  const { signOut } = useSession();
  const onboarding = useOnboarding();
  const pathname = usePathname();

  if (!onboarding.data) {
    if (!onboarding.error) {
      return (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: c.background.primary }}>
          <ActivityIndicator color={c.text.secondary} />
        </View>
      );
    }
    return (
      <Frame
        footer={
          <View style={{ gap: 4 }}>
            <PrimaryButton title="Tentar de novo" loading={onboarding.isFetching} onPress={() => onboarding.refetch()} />
            <TextButton title="Sair da conta" onPress={() => signOut({ revoke: true })} style={{ alignSelf: 'center' }} />
          </View>
        }>
        <Title title="Não foi possível carregar sua conta" />
        <DSText variant="meta" tone="error">{onboarding.error.message}</DSText>
      </Frame>
    );
  }

  if (!onboarding.data.completed && pathname !== '/onboarding') {
    const params = pathname && pathname !== '/' ? { next: pathname } : undefined;
    return <Redirect href={{ pathname: '/onboarding', params }} />;
  }
  return children;
}
