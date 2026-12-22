import { useEffect } from 'react';
import { Modal, Pressable, View, type ViewProps } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { spring, tapHaptic, useReduceMotion } from './motion';
import { Press } from './press';
import { DSText } from './text';
import { useDS } from './theme';
import { fixed, fontFamily, radius } from './tokens';

/** A caixa cresce de leve ao abrir (0,94 → 1); a ação de perigo avisa com vibração. */
function Grow({ danger, children, style, ...props }: ViewProps & { danger?: boolean }) {
  const reduce = useReduceMotion();
  const scale = useSharedValue(reduce ? 1 : 0.94);
  useEffect(() => {
    scale.set(withSpring(1, spring.standard));
  }, [scale]);
  useEffect(() => {
    if (danger) tapHaptic('warning');
  }, [danger]);
  const grow = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Animated.View {...props} style={[style, grow]}>
      {children}
    </Animated.View>
  );
}

/**
 * Diálogo de confirmação (protótipo): fundo `overlay`, margem 32; caixa `surface.sheet` sem borda, raio 26, padding
 * 22; título `sectionTitle`, texto `text` secundário (ADR 0004); dois botões de 48 lado a lado: "Cancelar" em `layer.raised` e a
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
        <Grow
          danger={danger}
          accessibilityViewIsModal
          accessibilityRole="alert"
          style={{
            width: '100%',
            backgroundColor: c.surface.sheet,
            borderRadius: 26,
            padding: 22,
            gap: 10,
            shadowColor: fixed.shadow,
            shadowOpacity: 0.4,
            shadowRadius: 30,
            shadowOffset: { width: 0, height: 20 },
            elevation: 20,
          }}>
          <DSText variant="sectionTitle">{title}</DSText>
          <DSText variant="text" tone="secondary">
            {message}
          </DSText>
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 8 }}>
            <Press onPress={onCancel} accessibilityRole="button" accessibilityLabel="Cancelar" style={{ flex: 1, height: 48, borderRadius: radius.pill, backgroundColor: c.layer.raised, alignItems: 'center', justifyContent: 'center' }}>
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
        </Grow>
      </View>
    </Modal>
  );
}
