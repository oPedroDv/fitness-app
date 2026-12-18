import { router } from 'expo-router';
import { View } from 'react-native';

import { Avatar, BrandMark, Press } from '@/ui/inoveo';

/**
 * Cabeçalho do Início (protótipo, sem notificações — não existem no app): marca INOVEO e avatar, que abre a Conta.
 * Iniciais neutras (ADR 0004 do app): o verde fica com a marca.
 */
export function AppHeader({ initials }: { initials: string }) {
  return (
    <View style={{ height: 64, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      <BrandMark />
      <Press onPress={() => router.push('/account')} accessibilityRole="button" accessibilityLabel="Abrir Conta" pressedScale={0.94}>
        <Avatar initials={initials} />
      </Press>
    </View>
  );
}
