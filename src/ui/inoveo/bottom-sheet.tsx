import type { PropsWithChildren } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Rise } from './feedback';
import { DSText } from './text';
import { useDS } from './theme';
import { fixed, radius } from './tokens';

/**
 * Folha inferior (protótipo): fundo `overlay` que fecha ao tocar; folha `surface.sheet` sem borda (ADR 0004), cantos
 * superiores 30, até 86% da altura, sombra para cima; alça 40 × 5 em `layer.raised`; conteúdo com padding 8 · 20 · 34
 * e título `sectionTitle`.
 */
export function BottomSheet({ visible, onClose, title, children }: PropsWithChildren<{ visible: boolean; onClose: () => void; title: string }>) {
  const { c } = useDS();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, justifyContent: 'flex-end' }}>
        <Pressable
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Fechar"
          style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: c.overlay }}
        />
        <Rise
          accessibilityViewIsModal
          accessibilityLabel={title}
          style={{
            backgroundColor: c.surface.sheet,
            borderTopLeftRadius: radius.sheet,
            borderTopRightRadius: radius.sheet,
            maxHeight: '86%',
            shadowColor: fixed.shadow,
            shadowOpacity: 0.3,
            shadowRadius: 30,
            shadowOffset: { width: 0, height: -20 },
            elevation: 16,
          }}>
          <View style={{ alignItems: 'center', paddingTop: 10, paddingBottom: 4 }}>
            <View style={{ width: 40, height: 5, borderRadius: 3, backgroundColor: c.layer.raised }} />
          </View>
          <View style={{ paddingTop: 8, paddingHorizontal: 20, paddingBottom: 34 + insets.bottom, gap: 2 }}>
            <DSText accessibilityRole="header" variant="sectionTitle" style={{ marginBottom: 8 }}>
              {title}
            </DSText>
            {children}
          </View>
        </Rise>
      </KeyboardAvoidingView>
    </Modal>
  );
}
