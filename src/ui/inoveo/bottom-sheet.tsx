import type { PropsWithChildren } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DSText } from './text';
import { useDS } from './theme';
import { fixed, fontFamily, radius } from './tokens';

/**
 * Folha inferior (protótipo): fundo `overlay` que fecha ao tocar; folha `surface.sheet`, cantos superiores 30, borda
 * de cima `border.subtle`, até 86% da altura, sombra para cima; alça 40 × 5 em `surface.elevated`; conteúdo com
 * padding 8 · 20 · 34 e título 22·700.
 */
export function BottomSheet({ visible, onClose, title, children }: PropsWithChildren<{ visible: boolean; onClose: () => void; title: string }>) {
  const { c } = useDS();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, justifyContent: 'flex-end' }}>
        <Pressable
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Fechar"
          style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: c.overlay }}
        />
        <View
          accessibilityViewIsModal
          accessibilityLabel={title}
          style={{
            backgroundColor: c.surface.sheet,
            borderTopLeftRadius: radius.sheet,
            borderTopRightRadius: radius.sheet,
            borderTopWidth: 1,
            borderColor: c.border.subtle,
            maxHeight: '86%',
            shadowColor: fixed.shadow,
            shadowOpacity: 0.3,
            shadowRadius: 30,
            shadowOffset: { width: 0, height: -20 },
            elevation: 16,
          }}>
          <View style={{ alignItems: 'center', paddingTop: 10, paddingBottom: 4 }}>
            <View style={{ width: 40, height: 5, borderRadius: 3, backgroundColor: c.surface.elevated }} />
          </View>
          <View style={{ paddingTop: 8, paddingHorizontal: 20, paddingBottom: 34 + insets.bottom, gap: 2 }}>
            <DSText accessibilityRole="header" style={{ fontSize: 22, fontFamily: fontFamily[700], marginBottom: 8 }}>
              {title}
            </DSText>
            {children}
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
