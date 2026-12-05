import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';

import { bannerMessage } from '@/api/errors';
import type { RecoveryInput } from '@/api/types';
import { formatNumber } from '@/lib/format';
import { Card, FieldError, Muted, Section, Segmented, Stepper, SwitchRow, T } from '@/ui';

import { useDeleteRecovery, useRecoveryOf, useSaveRecovery } from '../api';
import { SCALE_LABEL, SLEEP_STEP, stepSleep } from '../model/scale';

type Values = { sleepHours?: number; sleepQuality?: number; recoveryPerception?: number; restDay?: boolean };

const QUALITY = SCALE_LABEL.map((label, i) => ({ value: i + 1, label, accessibilityLabel: `${i + 1}, ${label}` }));
const PERCEPTION = SCALE_LABEL.map((label, i) => ({ value: i + 1, label: String(i + 1), accessibilityLabel: `${i + 1}, ${label}` }));

/**
 * UC-RC-01/03: registro de recuperação do dia, salvo a cada mudança. Sem nenhum indicador, o registro é apagado
 * (RN-RC-02 exige ao menos um). Use com `key={date}`.
 */
export function RecoveryCard({ date }: { date: string }) {
  const record = useRecoveryOf(date);
  const save = useSaveRecovery();
  const remove = useDeleteRecovery();
  const [values, setValues] = useState<Values>({});
  const [loaded, setLoaded] = useState(false);
  const [recordId, setRecordId] = useState<string>();
  const [saved, setSaved] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  if (!loaded && record.isSuccess) {
    const r = record.data;
    setLoaded(true);
    setRecordId(r?.id ?? undefined);
    setValues({
      sleepHours: r?.sleepHours ?? undefined,
      sleepQuality: r?.sleepQuality ?? undefined,
      recoveryPerception: r?.recoveryPerception ?? undefined,
      restDay: r?.restDay ?? undefined,
    });
  }

  const change = (patch: Values) => {
    const next = { ...values, ...patch };
    setValues(next);
    setSaved(false);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => persist(next), 700);
  };

  const persist = (next: Values) => {
    const empty = Object.values(next).every((v) => v === undefined);
    if (empty) {
      if (recordId) remove.mutate(recordId, { onSuccess: () => setRecordId(undefined) });
      return;
    }
    // Observações não aparecem aqui; as existentes são preservadas.
    const body: RecoveryInput = { date, ...next, notes: record.data?.notes };
    save.mutate(
      { id: recordId, body },
      {
        onSuccess: (r) => {
          setRecordId(r.id);
          setSaved(true);
        },
      },
    );
  };

  return (
    <Section title="Recuperação">
      <Card gap={16}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View>
            <T weight="semibold" size={15}>Horas de sono</T>
            <T variant="small" color="muted">Passos de 30 min</T>
          </View>
          <Stepper
            value={values.sleepHours === undefined ? '—' : `${formatNumber(values.sleepHours)} h`}
            onMinus={() => change({ sleepHours: stepSleep(values.sleepHours, -SLEEP_STEP) })}
            onPlus={() => change({ sleepHours: stepSleep(values.sleepHours, SLEEP_STEP) })}
            minusLabel="Menos 30 minutos de sono"
            plusLabel="Mais 30 minutos de sono"
          />
        </View>

        <View style={{ gap: 8 }}>
          <T variant="label" color="muted">Qualidade do sono</T>
          <Segmented options={QUALITY} value={values.sleepQuality} onChange={(v) => change({ sleepQuality: v })} allowEmpty height={48} />
        </View>

        <View style={{ gap: 8 }}>
          <T variant="label" color="muted">Como você se sente recuperado(a)</T>
          <Segmented options={PERCEPTION} value={values.recoveryPerception} onChange={(v) => change({ recoveryPerception: v })} allowEmpty height={48} large />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <T variant="small" color="muted">1 · muito ruim</T>
            <T variant="small" color="muted">5 · muito boa</T>
          </View>
        </View>

        <SwitchRow label="Dia de descanso" value={!!values.restDay} onChange={(v) => change({ restDay: v })} />

        <FieldError message={bannerMessage(save.error) ?? remove.error?.message ?? record.error?.message} />
        <Muted size={13}>
          {save.isPending ? 'Salvando…' : saved ? 'Salvo.' : 'Escala do próprio app, sem avaliação clínica. Toque de novo para desmarcar.'}
        </Muted>
      </Card>
    </Section>
  );
}
