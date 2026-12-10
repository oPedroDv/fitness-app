import { router } from 'expo-router';
import { View } from 'react-native';

import { useNow } from '@/lib/use-now';
import { DSText, Icon, Press, useDS } from '@/ui/inoveo';
import { fixed, fontFamily } from '@/ui/inoveo/tokens';

import { useCurrentSession } from '../api';
import { clock, progressText, sessionProgress } from '../model/session-draft';

/**
 * Mini barra da sessão em andamento (protótipo): fica acima da barra inferior em todas as abas, exceto Início.
 * Altura 56, raio 18, fundo `surface.sheet` com borda e sombra; ponto `brand.primary` com halo `brand.soft`, nome do
 * treino 14·800, progresso 12, cronômetro 15·800 e botão redondo de 40 que abre a sessão.
 */
export function SessionMiniBar() {
  const { c } = useDS();
  const current = useCurrentSession();
  const now = useNow(1000);
  const session = current.data;
  if (!session?.id) return null;
  const name = session.workoutName ?? 'Treino livre';
  const elapsed = clock(session.startedAt ? (now - new Date(session.startedAt).getTime()) / 1000 : 0);
  return (
    <View style={{ paddingHorizontal: 12, paddingBottom: 10, paddingTop: 6 }}>
      <Press
        onPress={() => router.push(`/session/${session.id}`)}
        accessibilityRole="button"
        accessibilityLabel={`Sessão em andamento: ${name}, ${elapsed}. Abrir sessão`}
        style={{
          height: 56,
          borderRadius: 18,
          backgroundColor: c.surface.sheet,
          borderWidth: 1,
          borderColor: c.border.subtle,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
          paddingLeft: 16,
          paddingRight: 8,
          shadowColor: fixed.shadow,
          shadowOpacity: 0.3,
          shadowRadius: 15,
          shadowOffset: { width: 0, height: 10 },
          elevation: 8,
        }}>
        <View style={{ width: 16, height: 16, borderRadius: 8, backgroundColor: c.brand.soft, alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: c.brand.primary }} />
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <DSText style={{ fontFamily: fontFamily[800], fontSize: 14 }} numberOfLines={1}>
            {name}
          </DSText>
          <DSText variant="caption" tone="secondary" style={{ fontFamily: fontFamily[400] }} numberOfLines={1}>
            {progressText(sessionProgress(session))}
          </DSText>
        </View>
        <DSText numeric style={{ fontFamily: fontFamily[800], fontSize: 15 }}>
          {elapsed}
        </DSText>
        <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: c.brand.primary, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="play-arrow" size={24} color={c.background.primary} />
        </View>
      </Press>
    </View>
  );
}
