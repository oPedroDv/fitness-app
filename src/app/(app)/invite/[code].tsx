import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { useSquadActions } from '@/features/community';
import { useToast } from '@/ui';
import { useDS } from '@/ui/inoveo';

/** Link de convite (fitnessapp://invite/CODIGO): entra no squad e abre a tela dele (CM-25). */
export default function InviteRoute() {
  const { c } = useDS();
  const toast = useToast();
  const { code } = useLocalSearchParams<{ code: string }>();
  const { join } = useSquadActions();
  const started = useRef(false);

  useEffect(() => {
    if (started.current || !code) return;
    started.current = true;
    join.mutate(code, {
      onSuccess: (group) => {
        toast('Você entrou no squad');
        router.replace(group?.id ? `/community/group/${group.id}` : '/community');
      },
      onError: (error) => {
        toast(error.message, 'error');
        router.replace('/community');
      },
    });
  }, [code, join, toast]);

  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: c.background.primary }}>
      <ActivityIndicator color={c.brand.primary} />
    </View>
  );
}
