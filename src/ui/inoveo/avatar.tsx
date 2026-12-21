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
        borderWidth: tone === 'ink' ? 0 : 1,
        borderColor: c.border.strong,
        backgroundColor: tone === 'ink' ? c.text.primary : c.layer.raised,
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      {uri ? (
        <Image source={{ uri }} style={{ width: size, height: size }} />
      ) : (
        // Iniciais 14·700 no tamanho 44 (protótipo); proporcionais nos outros tamanhos.
        <Text style={{ fontFamily: fontFamily[700], fontSize: Math.round((size * 14) / 44), color: tone === 'brand' ? c.brand.primary : tone === 'ink' ? c.background.primary : c.text.secondary }}>
          {initials.slice(0, 2).toUpperCase()}
        </Text>
      )}
    </View>
  );
}
