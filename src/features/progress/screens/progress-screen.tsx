import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { ActivityIndicator, TextInput, View } from 'react-native';

import { bannerMessage, fieldError } from '@/api/errors';
import { GoalCard, useGoals, useMetrics } from '@/features/goals';
import { formatChange, formatDate, formatNumber, parseDecimal } from '@/lib/format';
import { useToast } from '@/ui';
import {
  AreaChart,
  BottomSheet,
  ChipGroup,
  DSScreen,
  DSText,
  Icon,
  PillButton,
  Press,
  PrimaryButton,
  RadialTint,
  useConfirm,
  useDS,
} from '@/ui/inoveo';
import { fontFamily, radius } from '@/ui/inoveo/tokens';

import { useDeleteMeasurement, useEvolution, useMeasurements, useRecordMeasurement } from '../api';

const shortDate = (iso?: string) => (iso ? new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) : '');
const todayLong = () => {
  const d = new Date().toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' });
  return `Hoje, ${d}`;
};
const sectionTitle = { fontFamily: fontFamily[800], fontSize: 19 } as const;

/** Aba Progresso (protótipo): medições com evolução (UC-PG-01..03) e objetivos ativos e encerrados (UC-PG-04). */
export function ProgressScreen({ switcher }: { switcher?: ReactNode } = {}) {
  const { c } = useDS();
  const toast = useToast();
  const confirm = useConfirm();
  const metrics = useMetrics();
  const [metricCode, setMetricCode] = useState('BODY_WEIGHT');
  const metric = metrics.data?.find((m) => m.code === metricCode);
  const evolution = useEvolution(metricCode);
  const history = useMeasurements(metricCode);
  const goals = useGoals(['ACTIVE']);
  const closedGoals = useGoals(['COMPLETED', 'ABANDONED']);
  const record = useRecordMeasurement();
  const remove = useDeleteMeasurement();
  const [goalTab, setGoalTab] = useState<'active' | 'closed'>('active');
  const [sheet, setSheet] = useState(false);
  const [value, setValue] = useState('');
  const [localError, setLocalError] = useState<string>();

  const e = evolution.data;
  const points = e?.points ?? [];
  const unit = e?.unit ?? metric?.unit ?? '';
  const rows = history.data?.items ?? [];
  const active = goals.data?.items ?? [];
  const closed = closedGoals.data?.items ?? [];
  const label = metric?.name ?? 'Medição';

  const openSheet = () => {
    setValue('');
    setLocalError(undefined);
    record.reset();
    setSheet(true);
  };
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
          setSheet(false);
          toast('Medição registrada');
        },
      },
    );
  };

  return (
    <DSScreen
      padding={20}
      gap={16}
      refreshing={evolution.isRefetching || goals.isRefetching}
      onRefresh={() => Promise.all([evolution.refetch(), history.refetch(), goals.refetch(), closedGoals.refetch()])}>
      <DSText accessibilityRole="header" variant="titlePage" style={{ paddingVertical: 4 }}>
        Progresso
      </DSText>
      {switcher}

      <ChipGroup scroll options={(metrics.data ?? []).map((m) => ({ value: m.code!, label: m.name! }))} value={metricCode} onChange={setMetricCode} />
      {metrics.error || evolution.error ? (
        <DSText variant="caption" tone="error">{metrics.error?.message ?? evolution.error?.message}</DSText>
      ) : null}

      <View style={{ backgroundColor: c.surface.primary, borderWidth: 1, borderColor: c.border.subtle, borderRadius: 24, padding: 20, gap: 14, overflow: 'hidden' }}>
        <RadialTint id="measureTint" />
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
          <View style={{ flex: 1, minWidth: 0 }}>
            <DSText tone="secondary" style={{ fontFamily: fontFamily[600], fontSize: 14 }}>{label}</DSText>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6, marginTop: 2 }}>
              <DSText numeric style={{ fontFamily: fontFamily[800], fontSize: 42, letterSpacing: -1.26, lineHeight: 48 }}>
                {points.length ? formatNumber(e?.last?.value) : '—'}
              </DSText>
              <DSText tone="secondary" style={{ fontFamily: fontFamily[700], fontSize: 16 }}>{unit}</DSText>
            </View>
            {points.length ? (
              <DSText numeric style={{ fontFamily: fontFamily[700], fontSize: 13, color: c.brand.primary, marginTop: 2 }}>
                {points.length > 1 ? `${formatChange(e?.absoluteChange, unit)} desde ${formatDate(e?.first?.measuredAt)}` : 'Primeiro registro'}
              </DSText>
            ) : null}
          </View>
          <PrimaryButton size="md" icon="add" title="Registrar" accessibilityLabel={`Registrar ${label.toLowerCase()}`} onPress={openSheet} style={{ paddingHorizontal: 16 }} />
        </View>
        {evolution.isPending ? <ActivityIndicator color={c.brand.primary} /> : null}
        {points.length > 1 ? (
          <AreaChart
            values={points.map((pt) => pt.value ?? 0)}
            firstLabel={shortDate(points[0].measuredAt)}
            lastLabel={shortDate(points[points.length - 1].measuredAt)}
            accessibilityLabel={`Evolução de ${label}: de ${formatNumber(points[0].value)} a ${formatNumber(points[points.length - 1].value)} ${unit}`}
          />
        ) : null}
        {e && !points.length ? (
          <DSText tone="secondary" style={{ fontSize: 14, textAlign: 'center', paddingVertical: 24 }}>
            Nenhuma medição ainda. Registre a primeira.
          </DSText>
        ) : null}
      </View>

      {rows.length ? (
        <View style={{ backgroundColor: c.surface.primary, borderWidth: 1, borderColor: c.border.subtle, borderRadius: 22, overflow: 'hidden' }}>
          {rows.map((m, i) => {
            const prev = rows[i + 1];
            const delta = prev && m.value != null && prev.value != null ? m.value - prev.value : undefined;
            return (
              <View
                key={m.id}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 12,
                  paddingVertical: 10,
                  paddingLeft: 18,
                  paddingRight: 8,
                  borderBottomWidth: i < rows.length - 1 ? 1 : 0,
                  borderBottomColor: c.border.subtle,
                }}>
                <DSText numeric style={{ width: 64, fontFamily: fontFamily[600], fontSize: 13, color: c.text.secondary }}>
                  {shortDate(m.measuredAt)}
                </DSText>
                <DSText numeric style={{ flex: 1, fontFamily: fontFamily[700], fontSize: 15 }}>
                  {`${formatNumber(m.value)} ${m.unit ?? unit}`}
                </DSText>
                {delta !== undefined && delta !== 0 ? (
                  <DSText numeric style={{ fontFamily: fontFamily[600], fontSize: 12, color: c.text.tertiary }}>
                    {`${delta > 0 ? '+' : '−'}${formatNumber(Math.abs(delta))}`}
                  </DSText>
                ) : null}
                <Press
                  onPress={async () => {
                    if (
                      await confirm(
                        'Excluir medição?',
                        `${label} de ${formatDate(m.measuredAt)} (${formatNumber(m.value)} ${m.unit ?? unit}) será removida.`,
                        'Excluir',
                        { danger: true },
                      )
                    ) {
                      remove.mutate(m.id!, { onSuccess: () => toast('Medição excluída') });
                    }
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={`Excluir medição de ${formatDate(m.measuredAt)}`}
                  style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name="delete" size={20} color={c.text.tertiary} />
                </Press>
              </View>
            );
          })}
        </View>
      ) : null}
      {remove.error ? <DSText variant="caption" tone="error">{remove.error.message}</DSText> : null}

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 }}>
        <DSText accessibilityRole="header" style={sectionTitle}>Objetivos</DSText>
        <PillButton title="Novo" accessibilityLabel="Novo objetivo" onPress={() => router.push('/goal/edit')} />
      </View>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {(
          [
            ['active', `Ativos · ${active.length}`],
            ['closed', `Encerrados · ${closed.length}`],
          ] as const
        ).map(([key, text]) => {
          const on = goalTab === key;
          return (
            <Press
              key={key}
              onPress={() => setGoalTab(key)}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              accessibilityLabel={text}
              style={{ height: 38, paddingHorizontal: 14, borderRadius: radius.pill, justifyContent: 'center', backgroundColor: on ? c.brand.primary : c.surface.elevated }}>
              <DSText style={{ fontFamily: fontFamily[700], fontSize: 13, color: on ? c.background.primary : c.text.primary }}>{text}</DSText>
            </Press>
          );
        })}
      </View>
      {goals.error ? <DSText variant="caption" tone="error">{goals.error.message}</DSText> : null}
      {goalTab === 'active' ? (
        <>
          {goals.isSuccess && !active.length ? (
            <View style={{ padding: 24, borderWidth: 1, borderStyle: 'dashed', borderColor: c.border.subtle, borderRadius: 20 }}>
              <DSText tone="secondary" style={{ fontSize: 14, textAlign: 'center' }}>Nenhum objetivo ativo.</DSText>
            </View>
          ) : null}
          {active.map((goal) => <GoalCard key={goal.id} goal={goal} />)}
        </>
      ) : (
        <>
          {closedGoals.isSuccess && !closed.length ? (
            <View style={{ padding: 24, borderWidth: 1, borderStyle: 'dashed', borderColor: c.border.subtle, borderRadius: 20 }}>
              <DSText tone="secondary" style={{ fontSize: 14, textAlign: 'center' }}>Nenhum objetivo encerrado.</DSText>
            </View>
          ) : null}
          {closed.map((goal) => <GoalCard key={goal.id} goal={goal} />)}
        </>
      )}

      <BottomSheet visible={sheet} onClose={() => setSheet(false)} title={`Registrar ${label.toLowerCase()}`}>
        <View style={{ gap: 16 }}>
          <DSText tone="secondary" style={{ fontSize: 13, marginTop: -8 }}>{todayLong()}</DSText>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 10,
              backgroundColor: c.background.input,
              borderWidth: 1,
              borderColor: localError || record.error ? c.feedback.error : c.border.subtle,
              borderRadius: 18,
              paddingHorizontal: 18,
            }}>
            <TextInput
              value={value}
              onChangeText={setValue}
              keyboardType="decimal-pad"
              placeholder={points.length ? formatNumber(e?.last?.value) : '0'}
              placeholderTextColor={c.text.tertiary}
              accessibilityLabel={`${label} em ${unit}`}
              autoFocus
              onSubmitEditing={submit}
              style={{ flex: 1, minWidth: 0, height: 72, color: c.text.primary, fontFamily: fontFamily[800], fontSize: 36, fontVariant: ['tabular-nums'] }}
            />
            <DSText tone="secondary" style={{ fontFamily: fontFamily[700], fontSize: 18 }}>{unit}</DSText>
          </View>
          {localError ?? fieldError(record.error, 'value') ?? bannerMessage(record.error, ['value']) ? (
            <DSText variant="caption" tone="error">{localError ?? fieldError(record.error, 'value') ?? bannerMessage(record.error, ['value'])}</DSText>
          ) : null}
          <PrimaryButton title="Salvar" loading={record.isPending} loadingTitle="Salvando…" onPress={submit} />
        </View>
      </BottomSheet>
    </DSScreen>
  );
}
