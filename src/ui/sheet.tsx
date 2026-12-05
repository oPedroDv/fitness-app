import type { PropsWithChildren } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { T } from './text';
import { radius, useColors } from './theme';

/** Folha inferior: fundo bg, cantos superiores 24, alça 40×5, scrim que fecha ao tocar. */
export function Sheet({
  visible,
  onClose,
  title,
  maxHeight = '82%',
  children,
}: PropsWithChildren<{ visible: boolean; onClose: () => void; title: string; maxHeight?: `${number}%` }>) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, justifyContent: 'flex-end' }}>
        <Pressable
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Fechar"
          style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: c.scrim }}
        />
        <View
          accessibilityViewIsModal
          accessibilityLabel={title}
          style={{
            backgroundColor: c.bg,
            borderTopLeftRadius: radius.sheet,
            borderTopRightRadius: radius.sheet,
            maxHeight,
            paddingTop: 10,
            paddingHorizontal: 20,
            paddingBottom: 22 + insets.bottom,
            gap: 12,
          }}>
          <View style={{ width: 40, height: 5, borderRadius: 3, backgroundColor: c.line, alignSelf: 'center' }} />
          {children}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export function SheetTitle({ children }: PropsWithChildren) {
  return (
    <T variant="sheetTitle" accessibilityRole="header">
      {children}
    </T>
  );
}
