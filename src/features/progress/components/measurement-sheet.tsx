import { useState } from 'react';
import { TextInput, View } from 'react-native';

import { bannerMessage, fieldError } from '@/api/errors';
import { parseDecimal } from '@/lib/format';
import { useToast } from '@/ui';
import { BottomSheet, DSText, PrimaryButton, useDS } from '@/ui/inoveo';
import { fontFamily } from '@/ui/inoveo/tokens';

import { useRecordMeasurement } from '../api';

const todayLong = () => {
  const d = new Date().toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' });
  return `Hoje, ${d}`;
};

/**
 * Registro de uma medição de hoje (UC-PG-01), usado em Progresso e em Corpo. Monte com `key` a cada abertura para
 * começar vazio.
 */
export function MeasurementSheet({
  visible,
  onClose,
  metricCode,
  label,
  unit,
  placeholder = '0',
}: {
  visible: boolean;
  onClose: () => void;
  metricCode: string;
  label: string;
  unit: string;
  /** O último valor, como sugestão do formato. */
  placeholder?: string;
}) {
  const { c } = useDS();
  const toast = useToast();
  const record = useRecordMeasurement();
  const [value, setValue] = useState('');
  const [localError, setLocalError] = useState<string>();

  const submit = () => {
    const parsed = parseDecimal(value);
    if (parsed.invalid || parsed.value === undefined) {
      setLocalError('Informe um número, como 72,5.');
      return;
    }
    setLocalError(undefined);
    record.mutate(
      { metricCode, value: parsed.value },
      {
        onSuccess: () => {
          onClose();
          toast('Medição registrada');
        },
      },
    );
  };
  const error = localError ?? fieldError(record.error, 'value') ?? bannerMessage(record.error, ['value']);

  return (
    <BottomSheet visible={visible} onClose={onClose} title={`Registrar ${label.toLowerCase()}`}>
      <View style={{ gap: 16 }}>
        <DSText tone="secondary" style={{ fontSize: 13, marginTop: -8 }}>{todayLong()}</DSText>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
            backgroundColor: c.background.input,
            borderWidth: 1,
            borderColor: error ? c.feedback.error : c.border.subtle,
            borderRadius: 18,
            paddingHorizontal: 18,
          }}>
          <TextInput
            value={value}
            onChangeText={setValue}
            keyboardType="decimal-pad"
            placeholder={placeholder}
            placeholderTextColor={c.text.tertiary}
            accessibilityLabel={`${label} em ${unit}`}
            autoFocus
            onSubmitEditing={submit}
            style={{ flex: 1, minWidth: 0, height: 72, color: c.text.primary, fontFamily: fontFamily[800], fontSize: 36, fontVariant: ['tabular-nums'] }}
          />
          <DSText tone="secondary" style={{ fontFamily: fontFamily[700], fontSize: 18 }}>{unit}</DSText>
        </View>
        {error ? <DSText variant="caption" tone="error">{error}</DSText> : null}
        <PrimaryButton title="Salvar" loading={record.isPending} loadingTitle="Salvando…" onPress={submit} />
      </View>
    </BottomSheet>
  );
}
