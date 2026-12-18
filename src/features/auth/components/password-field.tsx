import { useState } from 'react';
import { View } from 'react-native';

import { Icon, Press, TextField, useDS } from '@/ui/inoveo';

/** Campo de senha com o olho à direita, dentro do campo, para mostrar ou ocultar. */
export function PasswordField(props: Omit<React.ComponentProps<typeof TextField>, 'secureTextEntry'>) {
  const { c } = useDS();
  const [visible, setVisible] = useState(false);
  return (
    <View>
      <TextField {...props} secureTextEntry={!visible} autoCapitalize="none" autoCorrect={false} style={{ paddingRight: 52 }} />
      <Press
        onPress={() => setVisible((v) => !v)}
        accessibilityRole="button"
        accessibilityLabel={visible ? 'Ocultar senha' : 'Mostrar senha'}
        style={{ position: 'absolute', right: 4, top: props.label ? 25 : 4, width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={visible ? 'visibility-off' : 'visibility'} size={20} color={c.text.secondary} />
      </Press>
    </View>
  );
}
