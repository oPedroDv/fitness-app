import { View } from 'react-native';

import { Icon } from './icon';
import { DSText } from './text';
import { useDS } from './theme';
import { fixed, fontFamily, radius } from './tokens';

export type ToastTone = 'success' | 'error';

/**
 * Aviso curto (protótipo): pílula `text.primary` com texto `background.primary` 14·700, padding 12 · 18, ícone
 * `check_circle` 20 em `brand.primary` (na falha, `error_outline` em `feedback.error`), sombra. Só o visual; quem mostra e esconde é o provedor de avisos.
 */
export function Toast({ message, tone = 'success' }: { message: string; tone?: ToastTone }) {
  const { c } = useDS();
  return (
    <View
      accessible
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={{
        alignSelf: 'center',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        backgroundColor: c.text.primary,
        borderRadius: radius.pill,
        paddingVertical: 12,
        paddingHorizontal: 18,
        shadowColor: fixed.shadow,
        shadowOpacity: 0.3,
        shadowRadius: 15,
        shadowOffset: { width: 0, height: 10 },
        elevation: 8,
      }}>
      <Icon name={tone === 'error' ? 'error-outline' : 'check-circle'} size={20} color={tone === 'error' ? c.feedback.error : c.brand.primary} />
      <DSText style={{ fontSize: 14, fontFamily: fontFamily[700], color: c.background.primary }}>{message}</DSText>
    </View>
  );
}
