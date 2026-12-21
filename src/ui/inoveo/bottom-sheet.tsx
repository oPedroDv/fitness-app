import type { PropsWithChildren } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DSText } from './text';
import { useDS } from './theme';
import { fixed, radius, wide } from './tokens';
import { useWideLayout } from './use-wide-layout';

/**
 * Folha inferior (protótipo): fundo `overlay` que fecha ao tocar; folha `surface.sheet` sem borda (ADR 0004), cantos
 * superiores 30, até 86% da altura, sombra para cima; alça 40 × 5 em `layer.raised`; conteúdo com padding 8 · 20 · 34
 * e título `sectionTitle`. Em tela larga (web) fica centralizada na coluna de leitura.
 */
export function BottomSheet({ visible, onClose, title, children }: PropsWithChildren<{ visible: boolean; onClose: () => void; title: string }>) {
  const { c } = useDS();
  const insets = useSafeAreaInsets();
  const isWide = useWideLayout();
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
            maxHeight: '86%',
            ...(isWide ? { width: '100%', maxWidth: wide.reading, alignSelf: 'center' } : null),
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
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
