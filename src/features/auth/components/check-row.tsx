import type { ReactNode } from 'react';
import { View } from 'react-native';

import { Icon, Press, useDS } from '@/ui/inoveo';

/** Caixa de aceite do protótipo (Criar conta): quadrado de 24, raio 7, borda 1,5 `brand.primary`; marcado, preenchido. */
export function CheckRow({ checked, onChange, label, children }: { checked: boolean; onChange: (v: boolean) => void; label: string; children: ReactNode }) {
  const { c } = useDS();
  return (
    <Press
      onPress={() => onChange(!checked)}
      pressedScale={1}
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={label}
      style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start', paddingVertical: 6 }}>
      <View
        style={{
          width: 24,
          height: 24,
          borderRadius: 7,
          borderWidth: 1.5,
          borderColor: c.brand.primary,
          backgroundColor: checked ? c.brand.primary : 'transparent',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        {checked ? <Icon name="check" size={18} color={c.background.primary} /> : null}
      </View>
      <View style={{ flex: 1 }}>{children}</View>
    </Press>
  );
}
