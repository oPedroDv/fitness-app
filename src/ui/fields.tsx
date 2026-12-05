import { useState, type ReactNode } from 'react';
import { TextInput, View, type TextInputProps } from 'react-native';

import { T } from './text';
import { font, radius, size, space, useColors, type ColorName } from './theme';

type FieldProps = TextInputProps & {
  label?: string;
  error?: string;
  hint?: string;
  /** Ação dentro do campo, à direita (ex.: Mostrar/Ocultar senha). */
  right?: ReactNode;
  /** `cell`: valor numérico centralizado (séries, macros); `strong`: texto SemiBold 17 (nome do treino). */
  look?: 'default' | 'cell' | 'strong';
  height?: number;
  background?: ColorName;
  /** Rótulo menor (12), usado em linhas de células. */
  smallLabel?: boolean;
};

/** Campo com rótulo acima (SemiBold 13 muted). Foco: borda accentInk. */
export function TextField({
  label,
  error,
  hint,
  right,
  look = 'default',
  height,
  background = 'surface',
  smallLabel,
  style,
  onFocus,
  onBlur,
  ...input
}: FieldProps) {
  const c = useColors();
  const [focused, setFocused] = useState(false);
  const multiline = !!input.multiline;
  return (
    <View style={{ gap: smallLabel ? 4 : 6, flexShrink: 1 }}>
      {label ? (
        <T variant="label" size={smallLabel ? 12 : undefined} color="muted">
          {label}
        </T>
      ) : null}
      <View style={{ justifyContent: 'center' }}>
        <TextInput
          accessibilityLabel={input.accessibilityLabel ?? label}
          placeholderTextColor={c.muted}
          {...input}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          style={[
            {
              height: multiline ? undefined : (height ?? (look === 'cell' ? 44 : size.input)),
              minHeight: multiline ? 92 : undefined,
              borderWidth: 1,
              borderColor: error ? c.danger : focused ? c.accentInk : c.line,
              borderRadius: radius.control,
              backgroundColor: c[background],
              color: c.text,
              paddingHorizontal: look === 'cell' ? 6 : 14,
              paddingVertical: multiline ? 12 : 0,
              paddingRight: right ? 84 : undefined,
              fontFamily: look === 'default' ? font.regular : font.semibold,
              fontSize: look === 'cell' ? 17 : look === 'strong' ? 17 : 16,
              textAlign: look === 'cell' ? 'center' : 'left',
              textAlignVertical: multiline ? 'top' : 'center',
              fontVariant: look === 'cell' ? ['tabular-nums'] : undefined,
            },
            style,
          ]}
        />
        {right ? <View style={{ position: 'absolute', right: space.xs }}>{right}</View> : null}
      </View>
      {hint && !error ? <T variant="small" color="muted">{hint}</T> : null}
      {error ? <FieldError message={error} /> : null}
    </View>
  );
}

/** Mensagem de erro (danger SemiBold 14), anunciada a leitores de tela. */
export function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <View accessible accessibilityRole="alert" accessibilityLiveRegion="polite">
      <T variant="bodySm" size={14} weight="semibold" color="danger">
        {message}
      </T>
    </View>
  );
}
