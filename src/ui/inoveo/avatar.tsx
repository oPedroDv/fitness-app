import { Image, Text, View } from 'react-native';

import { useDS } from './theme';
import { fontFamily } from './tokens';

/**
 * Avatar redondo: foto, ou iniciais sobre `layer.raised`, borda `border.strong` (protótipo). Iniciais em
 * `text.secondary` (ADR 0004); `tone="brand"` as deixa em `brand.primary`.
 */
export function Avatar({
  initials,
  uri,
  size = 44,
  accessibilityLabel,
  tone = 'neutral',
}: {
  initials: string;
  uri?: string;
  size?: number;
  accessibilityLabel?: string;
  /** `ink`: disco em tinta com iniciais na cor do fundo (Conta, Instrumento). */
  tone?: 'brand' | 'neutral' | 'ink';
}) {
  const { c } = useDS();
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        overflow: 'hidden',
        backgroundColor: tone === 'ink' ? c.text.primary : c.layer.raised,
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      {uri ? (
        <Image source={{ uri }} style={{ width: size, height: size }} />
      ) : (
        // Instrumento (mocks "Início" e "Comunidade"): disco `raised` sem borda, iniciais 600 na cor da tinta; 15 no
        // tamanho 44, proporcionais nos outros.
        <Text style={{ fontFamily: fontFamily[600], fontSize: Math.round((size * 15) / 44), color: tone === 'brand' ? c.brand.primary : tone === 'ink' ? c.background.primary : c.text.primary }}>
          {initials.slice(0, 2).toUpperCase()}
        </Text>
      )}
    </View>
  );
}
