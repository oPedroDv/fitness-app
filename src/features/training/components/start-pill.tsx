import { ActivityIndicator } from 'react-native';

import { DSText, Icon, Press, useDS } from '@/ui/inoveo';
import { radius } from '@/ui/inoveo/tokens';

/**
 * Botão "Iniciar" dos cards de treino (planos e treino sugerido). Neutro, em `layer.raised` (ADR 0004 do app): o verde
 * fica com a ação principal da tela.
 */
export function StartPill({ label, loading, onPress }: { label: string; loading: boolean; onPress: () => void }) {
  const { c } = useDS();
  return (
    <Press
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ busy: loading }}
      style={{ height: 38, paddingLeft: 10, paddingRight: 14, borderRadius: radius.pill, backgroundColor: c.layer.raised, flexDirection: 'row', alignItems: 'center', gap: 2 }}>
      {loading ? <ActivityIndicator size="small" color={c.text.primary} /> : <Icon name="play-arrow" size={18} color={c.text.primary} />}
      <DSText variant="meta" tone="primary">
        Iniciar
      </DSText>
    </Press>
  );
}
