import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { View } from 'react-native';

import { useMetrics } from '@/features/goals';
import { trainingBackground, useOnboarding } from '@/features/onboarding';
import { MeasurementSheet, useLatestMeasurements } from '@/features/progress';
import { SCALE_LABEL, sleepLabel, useRecoveryRange } from '@/features/recovery';
import { useWeeklySummary } from '@/features/training';
import { formatNumber, localDate } from '@/lib/format';
import { DSScreen, DSText, Icon, Press, TextButton, useDS } from '@/ui/inoveo';
import { fontFamily } from '@/ui/inoveo/tokens';

import { qualityLabel, sessionsIn, sleepSummary } from '../model/summary';

const SLEEP_DAYS = 7;
const TRAINING_WEEKS = 4;
const sectionTitle = { fontFamily: fontFamily[800], fontSize: 19 } as const;
const shortDate = (iso?: string) => (iso ? new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) : '');

type Metric = { code: string; name: string; unit: string };

/**
 * Subseção Corpo do Treino (ADR 0024 do backend, OB-10): dados opcionais sobre o corpo e a rotina, registrados quando
 * o usuário quiser. Usa o que existe: medições (Progress), sono (Recovery), sessões (Training) e o onboarding (Q5/Q7).
 * Sem estimativas nem interpretação (RN-X7).
 */
export function BodyScreen({ switcher }: { switcher?: ReactNode } = {}) {
  const { c } = useDS();
  const metrics = useMetrics();
  const list: Metric[] = (metrics.data ?? []).map((m) => ({ code: m.code ?? '', name: m.name ?? '', unit: m.unit ?? '' }));
  const latest = useLatestMeasurements(list.map((m) => m.code));
  const sleep = useRecoveryRange(localDate(-(SLEEP_DAYS - 1)), localDate());
  const summary = useWeeklySummary(TRAINING_WEEKS);
  const onboarding = useOnboarding();
  const [recording, setRecording] = useState<Metric | null>(null);

  const card = { backgroundColor: c.surface.primary, borderWidth: 1, borderColor: c.border.subtle, borderRadius: 22 } as const;
  const night = sleepSummary(sleep.data ?? []);
  const quality = qualityLabel(night.averageQuality, SCALE_LABEL);
  const sessions = sessionsIn(summary.data?.weeks);
  const background = trainingBackground(onboarding.data);
  const goTo = (view: 'progress' | 'diary' | 'training') => router.setParams({ view });

  return (
    <DSScreen
      padding={20}
      gap={16}
      refreshing={sleep.isRefetching || summary.isRefetching}
      onRefresh={() => Promise.all([sleep.refetch(), summary.refetch(), ...latest.map((q) => q.refetch())])}>
      <DSText accessibilityRole="header" variant="titlePage" style={{ paddingVertical: 4 }}>
        Corpo
      </DSText>
      {switcher}
      <DSText tone="secondary" style={{ fontSize: 14, lineHeight: 20 }}>
        Dados opcionais sobre o seu corpo e a sua rotina. Registre quando quiser; só você vê.
      </DSText>

      <DSText accessibilityRole="header" style={sectionTitle}>Medidas</DSText>
      {metrics.error ? <DSText variant="caption" tone="error">{metrics.error.message}</DSText> : null}
      <View style={[card, { overflow: 'hidden' }]}>
        {list.map((m, i) => {
          const last = latest[i]?.data;
          const value = last ? `${formatNumber(last.value)} ${last.unit ?? m.unit}` : undefined;
          return (
            <Press
              key={m.code}
              onPress={() => setRecording(m)}
              pressedScale={1}
              accessibilityRole="button"
              accessibilityLabel={`${m.name}: ${value ? `${value}, em ${shortDate(last?.measuredAt)}` : 'sem registro'}. Registrar`}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 12,
                paddingHorizontal: 16,
                paddingVertical: 12,
                borderTopWidth: i === 0 ? 0 : 1,
                borderTopColor: c.border.subtle,
              }}>
              <View style={{ flex: 1, minWidth: 0 }}>
                <DSText style={{ fontFamily: fontFamily[600], fontSize: 15 }}>{m.name}</DSText>
                <DSText variant="caption" tone={value ? 'secondary' : 'tertiary'} numeric>
                  {value ? `${value} · ${shortDate(last?.measuredAt)}` : 'Sem registro'}
                </DSText>
              </View>
              <Icon name="add" size={22} color={c.brand.primary} />
            </Press>
          );
        })}
      </View>
      <TextButton title="Ver evolução em Progresso" onPress={() => goTo('progress')} style={{ alignSelf: 'flex-start' }} />

      <DSText accessibilityRole="header" style={sectionTitle}>Sono</DSText>
      <View style={[card, { padding: 18, gap: 6 }]}>
        <DSText tone="secondary" style={{ fontFamily: fontFamily[600], fontSize: 13 }}>Últimos {SLEEP_DAYS} dias</DSText>
        {night.nights > 0 ? (
          <>
            <DSText numeric style={{ fontFamily: fontFamily[800], fontSize: 28 }}>
              {night.averageHours !== undefined ? `${sleepLabel(night.averageHours)} em média` : '—'}
            </DSText>
            <DSText tone="secondary" style={{ fontSize: 14 }}>
              {[quality ? `Qualidade média: ${quality.toLowerCase()}` : undefined, `${night.nights} de ${SLEEP_DAYS} noites registradas`]
                .filter(Boolean)
                .join(' · ')}
            </DSText>
          </>
        ) : (
          <DSText tone="secondary" style={{ fontSize: 14 }}>Nenhuma noite registrada.</DSText>
        )}
        {sleep.error ? <DSText variant="caption" tone="error">{sleep.error.message}</DSText> : null}
      </View>
      <TextButton title="Registrar no Diário" onPress={() => goTo('diary')} style={{ alignSelf: 'flex-start' }} />

      <DSText accessibilityRole="header" style={sectionTitle}>Treino</DSText>
      <View style={[card, { padding: 18, gap: 6 }]}>
        <DSText tone="secondary" style={{ fontFamily: fontFamily[600], fontSize: 13 }}>Últimas {TRAINING_WEEKS} semanas</DSText>
        <DSText numeric style={{ fontFamily: fontFamily[800], fontSize: 28 }}>
          {sessions === 1 ? '1 treino' : `${sessions} treinos`}
        </DSText>
        {background.practiceTime || background.currentlyTraining ? (
          <DSText tone="secondary" style={{ fontSize: 14, lineHeight: 20 }}>
            {[
              background.practiceTime ? `Atividade física regular: ${background.practiceTime.toLowerCase()}` : undefined,
              background.currentlyTraining ? `Ao começar: ${background.currentlyTraining.toLowerCase()}` : undefined,
            ]
              .filter(Boolean)
              .join(' · ')}
          </DSText>
        ) : null}
        {summary.error ? <DSText variant="caption" tone="error">{summary.error.message}</DSText> : null}
      </View>
      <TextButton title="Ver treinos e cargas" onPress={() => goTo('training')} style={{ alignSelf: 'flex-start' }} />

      {recording ? (
        <MeasurementSheet
          visible
          onClose={() => setRecording(null)}
          metricCode={recording.code}
          label={recording.name}
          unit={recording.unit}
        />
      ) : null}
    </DSScreen>
  );
}
