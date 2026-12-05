import { useState } from 'react';

import { TextButton, TextField } from '@/ui';

/** Campo de senha com "Mostrar/Ocultar" dentro, à direita. */
export function PasswordField(props: Omit<React.ComponentProps<typeof TextField>, 'secureTextEntry' | 'right'>) {
  const [visible, setVisible] = useState(false);
  return (
    <TextField
      {...props}
      secureTextEntry={!visible}
      autoCapitalize="none"
      autoCorrect={false}
      right={
        <TextButton
          title={visible ? 'Ocultar' : 'Mostrar'}
          accessibilityLabel={visible ? 'Ocultar senha' : 'Mostrar senha'}
          onPress={() => setVisible((v) => !v)}
          style={{ paddingHorizontal: 10 }}
        />
      }
    />
  );
}
