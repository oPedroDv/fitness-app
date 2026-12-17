import { ActivityIndicator } from 'react-native';

import { DSText, Icon, Press, useDS } from '@/ui/inoveo';
import { fontFamily, radius } from '@/ui/inoveo/tokens';

/** Botão "Iniciar" dos cards de treino (planos e treino sugerido). */
export function StartPill({ label, loading, onPress }: { label: string; loading: boolean; onPress: () => void }) {
  const { c } = useDS();
  return (
    <Press
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ busy: loading }}
      style={{ height: 38, paddingHorizontal: 14, borderRadius: radius.pill, backgroundColor: c.brand.soft, flexDirection: 'row', alignItems: 'center', gap: 2 }}>
      {loading ? <ActivityIndicator size="small" color={c.brand.primary} /> : <Icon name="play-arrow" size={18} color={c.brand.primary} />}
      <DSText style={{ fontFamily: fontFamily[800], fontSize: 13, color: c.brand.primary }}>Iniciar</DSText>
    </Press>
  );
}
