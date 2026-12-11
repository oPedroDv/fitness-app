import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';

import { bannerMessage } from '@/api/errors';
import type { RecoveryInput } from '@/api/types';
import { DSText, Icon, Press, Toggle, useDS } from '@/ui/inoveo';
import { fontFamily, radius } from '@/ui/inoveo/tokens';

import { useDeleteRecovery, useRecoveryOf, useSaveRecovery } from '../api';
import { SCALE_LABEL, SLEEP_STEP, stepSleep } from '../model/scale';

type Values = { sleepHours?: number; sleepQuality?: number; recoveryPerception?: number; restDay?: boolean };

/** 7,5 → "7h 30min". */
export function sleepLabel(hours: number | undefined): string {
  if (hours === undefined) return '—';
  const minutes = Math.round(hours * 60);
  return `${Math.floor(minutes / 60)}h ${String(minutes % 60).padStart(2, '0')}min`;
}

/**
 * UC-RC-01/03: registro de recuperação do dia, salvo a cada mudança. Sem nenhum indicador, o registro é apagado
 * (RN-RC-02 exige ao menos um). Use com `key={date}`.
 */
export function RecoveryCard({ date }: { date: string }) {
  const { c } = useDS();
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

  const label = { fontFamily: fontFamily[600], fontSize: 13, color: c.text.secondary } as const;
  const row = { paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: c.border.subtle } as const;
  const failure = bannerMessage(save.error) ?? remove.error?.message ?? record.error?.message;

  return (
    <>
      <DSText accessibilityRole="header" style={{ fontFamily: fontFamily[800], fontSize: 19, marginTop: 6 }}>Recuperação</DSText>
      <View style={{ backgroundColor: c.surface.primary, borderWidth: 1, borderColor: c.border.subtle, borderRadius: 22, paddingVertical: 6, paddingHorizontal: 16 }}>
        <View style={[row, { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }]}>
          <View>
            <DSText style={label}>Sono</DSText>
            <DSText numeric style={{ fontFamily: fontFamily[800], fontSize: 18, marginTop: 2 }}>{sleepLabel(values.sleepHours)}</DSText>
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <RoundButton icon="remove" label="Menos 30 minutos de sono" onPress={() => change({ sleepHours: stepSleep(values.sleepHours, -SLEEP_STEP) })} />
            <RoundButton icon="add" label="Mais 30 minutos de sono" onPress={() => change({ sleepHours: stepSleep(values.sleepHours, SLEEP_STEP) })} />
          </View>
        </View>

        <View style={[row, { gap: 10 }]}>
          <DSText style={label}>Qualidade do sono</DSText>
          <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', gap: 8 }}>
            {SCALE_LABEL.map((text, i) => {
              const n = i + 1;
              const filled = (values.sleepQuality ?? 0) >= n;
              const selected = values.sleepQuality === n;
              return (
                <Press
                  key={n}
                  onPress={() => change({ sleepQuality: selected ? undefined : n })}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  accessibilityLabel={`${n}, ${text}`}
                  style={{ flex: 1, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: filled ? c.data.hydration : c.surface.elevated }}>
                  <DSText numeric style={{ fontFamily: fontFamily[800], fontSize: 15, color: filled ? c.background.primary : c.text.secondary }}>{n}</DSText>
                </Press>
              );
            })}
          </View>
        </View>

        <View style={[row, { gap: 10 }]}>
          <DSText style={label}>Como você se sente</DSText>
          <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {SCALE_LABEL.map((text, i) => {
              const n = i + 1;
              const selected = values.recoveryPerception === n;
              return (
                <Press
                  key={n}
                  onPress={() => change({ recoveryPerception: selected ? undefined : n })}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  accessibilityLabel={`${n}, ${text}`}
                  style={{ height: 40, paddingHorizontal: 16, borderRadius: radius.pill, justifyContent: 'center', backgroundColor: selected ? c.brand.primary : c.surface.elevated }}>
                  <DSText style={{ fontFamily: fontFamily[700], fontSize: 14, color: selected ? c.background.primary : c.text.primary }}>{text}</DSText>
                </Press>
              );
            })}
          </View>
        </View>

        <Toggle label="Dia de descanso" detail="Pausa planejada, sem treino" value={!!values.restDay} onChange={(v) => change({ restDay: v })} />
      </View>
      {failure ? <DSText variant="caption" tone="error">{failure}</DSText> : null}
      <DSText variant="caption" tone="tertiary">
        {save.isPending ? 'Salvando…' : saved ? 'Salvo.' : 'Escala do próprio app, sem avaliação clínica. Toque de novo para desmarcar.'}
      </DSText>
    </>
  );
}

function RoundButton({ icon, label, onPress }: { icon: 'remove' | 'add'; label: string; onPress: () => void }) {
  const { c } = useDS();
  return (
    <Press
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: c.surface.elevated, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={icon} size={22} color={c.text.primary} />
    </Press>
  );
}
