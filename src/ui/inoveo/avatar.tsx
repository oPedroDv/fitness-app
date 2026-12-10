import { Image, Text, View } from 'react-native';

import { useDS } from './theme';
import { fontFamily } from './tokens';

/** Avatar redondo: foto, ou iniciais em `brand.primary` sobre `surface.elevated`, borda `border.strong` (protótipo). */
export function Avatar({ initials, uri, size = 44, accessibilityLabel }: { initials: string; uri?: string; size?: number; accessibilityLabel?: string }) {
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
        borderWidth: 1,
        borderColor: c.border.strong,
        backgroundColor: c.surface.elevated,
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      {uri ? (
        <Image source={{ uri }} style={{ width: size, height: size }} />
      ) : (
        // Iniciais 14·700 no tamanho 44 (protótipo); proporcionais nos outros tamanhos.
        <Text style={{ fontFamily: fontFamily[700], fontSize: Math.round((size * 14) / 44), color: c.brand.primary }}>
          {initials.slice(0, 2).toUpperCase()}
        </Text>
      )}
    </View>
  );
}
