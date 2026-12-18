import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { View } from 'react-native';

import { useMetrics } from '@/features/goals';
import { trainingBackground, useOnboarding } from '@/features/onboarding';
import { MeasurementSheet, useLatestMeasurements } from '@/features/progress';
import { SCALE_LABEL, sleepLabel, useRecoveryRange } from '@/features/recovery';
import { useWeeklySummary } from '@/features/training';
import { formatNumber, localDate } from '@/lib/format';
import { Card, DSScreen, DSText, ds, Icon, Press, Section, TextButton, useDS } from '@/ui/inoveo';

import { qualityLabel, sessionsIn, sleepSummary } from '../model/summary';

const SLEEP_DAYS = 7;
const TRAINING_WEEKS = 4;
const shortDate = (iso?: string) => (iso ? new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) : '');

type Metric = { code: string; name: string; unit: string };

/**
 * Subseção Corpo do Treino (ADR 0024 do backend, OB-10): dados opcionais sobre o corpo e a rotina, registrados quando
 * o usuário quiser. Usa o que existe: medições (Progress), sono (Recovery), sessões (Training) e o onboarding (Q5/Q7).
 * Sem estimativas nem interpretação (RN-X7). Seções com cards sem borda e links neutros (ADR 0004 do app).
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

  const night = sleepSummary(sleep.data ?? []);
  const quality = qualityLabel(night.averageQuality, SCALE_LABEL);
  const sessions = sessionsIn(summary.data?.weeks);
  const background = trainingBackground(onboarding.data);
  const goTo = (view: 'progress' | 'diary' | 'training') => router.setParams({ view });
  const link = (title: string, view: 'progress' | 'diary' | 'training') => (
    <TextButton title={title} onPress={() => goTo(view)} style={{ alignSelf: 'flex-start' }} />
  );

  return (
    <DSScreen
      padding={ds.layout.screenMargin}
      gap={ds.layout.sectionGap}
      refreshing={sleep.isRefetching || summary.isRefetching}
      onRefresh={() => Promise.all([sleep.refetch(), summary.refetch(), ...latest.map((q) => q.refetch())])}>
      <View style={{ gap: ds.layout.groupGap }}>
        <DSText accessibilityRole="header" variant="pageTitle" style={{ paddingVertical: ds.spacing.xs }}>
          Corpo
        </DSText>
        {switcher}
        <DSText variant="text" tone="secondary">
          Dados opcionais sobre o seu corpo e a sua rotina. Registre quando quiser; só você vê.
        </DSText>
      </View>

      <Section title="Medidas">
        {metrics.error ? (
          <DSText variant="meta" tone="error">
            {metrics.error.message}
          </DSText>
        ) : null}
        <Card level="list">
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
                  gap: ds.spacing.md,
                  minHeight: 56,
                  paddingHorizontal: ds.layout.rowPaddingH,
                  paddingVertical: ds.layout.rowPaddingV,
                  borderTopWidth: i === 0 ? 0 : 1,
                  borderTopColor: c.border.subtle,
                }}>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <DSText variant="text">{m.name}</DSText>
                  <DSText variant="meta" numeric style={{ marginTop: 2 }}>
                    {value ? `${value} · ${shortDate(last?.measuredAt)}` : 'Sem registro'}
                  </DSText>
                </View>
                <Icon name="add" size={22} color={c.text.secondary} />
              </Press>
            );
          })}
        </Card>
        {link('Ver evolução em Progresso', 'progress')}
      </Section>

      <Section title="Sono">
        <Card level="standard" style={{ gap: ds.spacing.xs }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Icon name="bedtime" size={16} color={c.data.hydration} />
            <DSText variant="overline">Últimos {SLEEP_DAYS} dias</DSText>
          </View>
          {night.nights > 0 ? (
            <>
              <DSText variant="numberMedium" numeric>
                {night.averageHours !== undefined ? `${sleepLabel(night.averageHours)} em média` : '—'}
              </DSText>
              <DSText variant="meta">
                {[quality ? `Qualidade média: ${quality.toLowerCase()}` : undefined, `${night.nights} de ${SLEEP_DAYS} noites registradas`]
                  .filter(Boolean)
                  .join(' · ')}
              </DSText>
            </>
          ) : (
            <>
              <DSText variant="cardTitle">Nenhuma noite registrada</DSText>
              <DSText variant="meta">Anote horas e qualidade do sono no Diário; a média dos últimos dias aparece aqui.</DSText>
            </>
          )}
          {sleep.error ? (
            <DSText variant="meta" tone="error">
              {sleep.error.message}
            </DSText>
          ) : null}
        </Card>
        {link('Registrar no Diário', 'diary')}
      </Section>

      <Section title="Treino">
        <Card level="standard" style={{ gap: ds.spacing.xs }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Icon name="fitness-center" size={16} color={c.data.training} />
            <DSText variant="overline">Últimas {TRAINING_WEEKS} semanas</DSText>
          </View>
          <DSText variant="numberMedium" numeric>
            {sessions === 1 ? '1 treino' : `${sessions} treinos`}
          </DSText>
          {background.practiceTime || background.currentlyTraining ? (
            <DSText variant="meta">
              {[
                background.practiceTime ? `Atividade física regular: ${background.practiceTime.toLowerCase()}` : undefined,
                background.currentlyTraining ? `Ao começar: ${background.currentlyTraining.toLowerCase()}` : undefined,
              ]
                .filter(Boolean)
                .join(' · ')}
            </DSText>
          ) : null}
          {summary.error ? (
            <DSText variant="meta" tone="error">
              {summary.error.message}
            </DSText>
          ) : null}
        </Card>
        {link('Ver treinos e cargas', 'training')}
      </Section>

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
