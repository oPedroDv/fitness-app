import { Modal, Pressable, View } from 'react-native';

import { Press } from './press';
import { DSText } from './text';
import { useDS } from './theme';
import { fixed, fontFamily, radius } from './tokens';

/**
 * Diálogo de confirmação (protótipo): fundo `overlay`, margem 32; caixa `surface.sheet` com borda, raio 26, padding
 * 22; título 19·800, texto 14 `text.secondary`; dois botões de 48 lado a lado: "Cancelar" em `surface.elevated` e a
 * ação em `brand.primary` (ou `feedback.error` se `danger`), texto `background.primary` 15·800.
 */
export function Dialog({
  visible,
  title,
  message,
  action,
  danger,
  onConfirm,
  onCancel,
}: {
  visible: boolean;
  title: string;
  message: string;
  action: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const { c } = useDS();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel} statusBarTranslucent>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 }}>
        <Pressable
          onPress={onCancel}
          accessibilityRole="button"
          accessibilityLabel="Cancelar"
          style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: c.overlay }}
        />
        <View
          accessibilityViewIsModal
          accessibilityRole="alert"
          style={{
            width: '100%',
            backgroundColor: c.surface.sheet,
            borderWidth: 1,
            borderColor: c.border.subtle,
            borderRadius: 26,
            padding: 22,
            gap: 10,
            shadowColor: fixed.shadow,
            shadowOpacity: 0.4,
            shadowRadius: 30,
            shadowOffset: { width: 0, height: 20 },
            elevation: 20,
          }}>
          <DSText style={{ fontSize: 19, fontFamily: fontFamily[800] }}>{title}</DSText>
          <DSText tone="secondary" style={{ fontSize: 14, lineHeight: 21, fontFamily: fontFamily[400] }}>
            {message}
          </DSText>
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 8 }}>
            <Press onPress={onCancel} accessibilityRole="button" accessibilityLabel="Cancelar" style={{ flex: 1, height: 48, borderRadius: radius.pill, backgroundColor: c.surface.elevated, alignItems: 'center', justifyContent: 'center' }}>
              <DSText style={{ fontSize: 15, fontFamily: fontFamily[700] }}>Cancelar</DSText>
            </Press>
            <Press
              onPress={onConfirm}
              accessibilityRole="button"
              accessibilityLabel={action}
              style={{ flex: 1, height: 48, borderRadius: radius.pill, backgroundColor: danger ? c.feedback.error : c.brand.primary, alignItems: 'center', justifyContent: 'center' }}>
              <DSText style={{ fontSize: 15, fontFamily: fontFamily[800], color: c.background.primary }}>{action}</DSText>
            </Press>
          </View>
        </View>
      </View>
    </Modal>
  );
}
