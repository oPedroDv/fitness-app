import { useState } from 'react';
import { TextInput, View, type TextInputProps } from 'react-native';

import { DSText } from './text';
import { useDS } from './theme';
import { fontFamily, radius } from './tokens';

/**
 * Campo (protótipo): rótulo 13·600 `text.secondary`, espaço 6; caixa de 52, fundo `background.input`, borda
 * `border.subtle` (com foco `brand.primary`; com erro `feedback.error`), raio 14, texto 16·500. Abaixo, a dica 12
 * `text.tertiary` ou o erro 13·600 `feedback.error`.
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
  const border = error ? c.feedback.error : focused ? c.brand.primary : c.border.subtle;
  return (
    <View style={[{ gap: 6 }, disabled ? { opacity: 0.4 } : null]}>
      {label ? (
        <DSText variant="label" tone="secondary">
          {label}
        </DSText>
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
            backgroundColor: c.background.input,
            borderWidth: 1,
            borderColor: border,
            borderRadius: radius.field,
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
        <DSText variant="label" tone="error" accessibilityRole="alert">
          {error}
        </DSText>
      ) : hint ? (
        <DSText variant="caption" tone="tertiary" style={{ fontFamily: fontFamily[400] }}>
          {hint}
        </DSText>
      ) : null}
    </View>
  );
}
