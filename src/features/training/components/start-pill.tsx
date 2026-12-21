import { ActivityIndicator } from 'react-native';

import { DSText, Press, useDS } from '@/ui/inoveo';
import { fixed, radius } from '@/ui/inoveo/tokens';

/**
 * Botão "Iniciar" dos treinos (planos e treino sugerido). Neutro em `layer.raised`; `next` marca o próximo treino do
 * plano em verde Pulso, porque é "você, agora" (ADR 0005 do app).
 */
export function StartPill({ label, loading, next, onPress }: { label: string; loading: boolean; next?: boolean; onPress: () => void }) {
  const { c } = useDS();
  const ink = next ? fixed.pulse.onFill : c.text.primary;
  return (
    <Press
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ busy: loading }}
      style={{
        height: 36,
        minWidth: 76,
        paddingHorizontal: 14,
        borderRadius: radius.pill,
        backgroundColor: next ? fixed.pulse.fill : c.layer.raised,
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      {loading ? (
        <ActivityIndicator size="small" color={ink} />
      ) : (
        <DSText variant="label" style={{ color: ink }}>
          Iniciar
        </DSText>
      )}
    </Press>
  );
}
