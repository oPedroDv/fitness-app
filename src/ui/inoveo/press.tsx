import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';

import { state } from './tokens';

/**
 * Área tocável com os estados do plano 1.5: pressionado encolhe (0,98 por padrão) e desabilitado fica com opacidade
 * 0,4. Mínimo de 44 × 44 fica a cargo de quem usa (as medidas de cada componente já respeitam).
 */
export function Press({
  style,
  disabled,
  pressedScale = state.pressedScale,
  ...props
}: Omit<PressableProps, 'style'> & { style?: StyleProp<ViewStyle>; pressedScale?: number }) {
  return (
    <Pressable
      disabled={disabled}
      accessibilityState={{ disabled: !!disabled, ...props.accessibilityState }}
      style={({ pressed }) => [
        style,
        pressed && !disabled ? { transform: [{ scale: pressedScale }] } : null,
        disabled ? { opacity: state.disabledOpacity } : null,
      ]}
      {...props}
    />
  );
}
