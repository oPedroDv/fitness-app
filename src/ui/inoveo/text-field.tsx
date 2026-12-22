import { useState } from 'react';
import { TextInput, type TextInputProps } from 'react-native';
import Animated from 'react-native-reanimated';

import { useShake } from './feedback';
import { DSText } from './text';
import { useDS } from './theme';
import { fontFamily, radius } from './tokens';

/**
 * Campo (protótipo): rótulo 13·600 `text.secondary`, espaço 6; caixa de 52, fundo `background.input`, borda
 * `border.subtle` (com foco `brand.primary`; com erro `feedback.error`), raio 14, texto 16·500. Abaixo, a dica 12
 * `text.tertiary` ou o erro 13·600 `feedback.error`; quando o erro aparece, o campo balança.
 */
export function TextField({
  label,
  hint,
  error,
  disabled,
  style,
  multiline,
  ...props
}: TextInputProps & { label?: string; hint?: string; error?: string; disabled?: boolean }) {
  const { c } = useDS();
  const [focused, setFocused] = useState(false);
  const shake = useShake(error);
  // Campo preenchido sem borda (ADR 0004): a borda só aparece no foco e no erro.
  const border = error ? c.feedback.error : focused ? c.brand.primary : 'transparent';
  return (
    <Animated.View style={[{ gap: 6 }, disabled ? { opacity: 0.4 } : null, shake]}>
      {label ? (
        <DSText variant="meta">{label}</DSText>
      ) : null}
      <TextInput
        editable={!disabled}
        multiline={multiline}
        accessibilityLabel={props.accessibilityLabel ?? label}
        accessibilityHint={error ?? hint}
        placeholderTextColor={c.text.tertiary}
        selectionColor={c.brand.primary}
        onFocus={(e) => {
          setFocused(true);
          props.onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          props.onBlur?.(e);
        }}
        style={[
          {
            minHeight: 52,
            backgroundColor: c.layer.raised,
            borderWidth: 1,
            borderColor: border,
            borderRadius: radius.control,
            paddingHorizontal: 16,
            paddingVertical: multiline ? 14 : 0,
            color: c.text.primary,
            fontFamily: fontFamily[500],
            fontSize: 16,
            textAlignVertical: multiline ? 'top' : 'center',
          },
          style,
        ]}
        {...props}
      />
      {error ? (
        <DSText variant="meta" tone="error" accessibilityRole="alert">
          {error}
        </DSText>
      ) : hint ? (
        <DSText variant="meta">{hint}</DSText>
      ) : null}
    </Animated.View>
  );
}
