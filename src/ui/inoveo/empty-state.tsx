import type { ReactNode } from 'react';
import { View } from 'react-native';

import { DSText } from './text';
import { useDS } from './theme';
import { fontFamily, radius } from './tokens';

/** Vazio (protótipo): caixa tracejada `border.subtle`, raio 20, padding 28, texto 14 `text.secondary` centralizado. */
export function EmptyState({ message, children }: { message: string; children?: ReactNode }) {
  const { c } = useDS();
  return (
    <View style={{ padding: 28, borderWidth: 1, borderStyle: 'dashed', borderColor: c.border.subtle, borderRadius: radius.card, alignItems: 'center', gap: 12 }}>
      <DSText tone="secondary" style={{ fontSize: 14, textAlign: 'center', fontFamily: fontFamily[400] }}>
        {message}
      </DSText>
      {children}
    </View>
  );
}
