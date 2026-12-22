import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { View } from 'react-native';

import type { Measurement } from '@/api/types';
import { GoalCard, useGoals, useMetrics } from '@/features/goals';
import { formatDate, formatNumber, signedChange } from '@/lib/format';
import { useToast } from '@/ui';
import {
  AreaChart,
  AreaChartSkeleton,
  Blade,
  Card,
  DSScreen,
  DSText,
  ds,
  EmptyState,
  Icon,
  Press,
  SecondaryButton,
  Skeleton,
  SkeletonGroup,
  useConfirm,
  useContentLoad,
  useDS,
  useWideLayout,
} from '@/ui/inoveo';
import { radius } from '@/ui/inoveo/tokens';

import { useDeleteMeasurement, useEvolution, useMeasurements, useRecentMeasurements } from '../api';
import { MeasurementSheet } from '../components/measurement-sheet';
import { ProgressWide } from '../components/progress-wide';
import { whenLabel } from '../model/when';

/**
 * Progresso (Instrumento, ADR 0005 do app): objetivos primeiro, em placas com o valor atual em numeral leve e a barra
 * em Lâmina; depois as medidas em linhas sem cartão, com o último valor e a variação desde a medição anterior. Tocar
 * numa medida mostra a evolução dela e o histórico, onde dá para excluir (UC-PG-01..04). Em tela larga (web), os mesmos
 * dados em `ProgressWide`.
 */
export function ProgressScreen({ switcher }: { switcher?: ReactNode } = {}) {
  const { c } = useDS();
  const wide = useWideLayout();
  const toast = useToast();
  const confirm = useConfirm();
  const metrics = useMetrics();
  const list = (metrics.data ?? []).map((m) => ({ code: m.code ?? '', name: m.name ?? '', unit: m.unit ?? '' }));
  const recent = useRecentMeasurements(list.map((m) => m.code));
  const [metricCode, setMetricCode] = useState('BODY_WEIGHT');
  const metric = list.find((m) => m.code === metricCode);
  const evolution = useEvolution(metricCode);
  const history = useMeasurements(metricCode);
  const goals = useGoals(['ACTIVE']);
  const closedGoals = useGoals(['COMPLETED', 'ABANDONED']);
  const remove = useDeleteMeasurement();
  const [showClosed, setShowClosed] = useState(false);
  const [sheet, setSheet] = useState(false);

  const e = evolution.data;
  const points = e?.points ?? [];
  const unit = e?.unit ?? metric?.unit ?? '';
  const rows = history.data?.items ?? [];
  const active = goals.data?.items ?? [];
  const closed = closedGoals.data?.items ?? [];
  const label = metric?.name ?? 'Medição';
  const evolutionLoad = useContentLoad(evolution.isPending);
  const listLoad = useContentLoad(metrics.isPending);

  const askDelete = async (m: Measurement) => {
    const value = `${formatNumber(m.value)} ${m.unit ?? unit}`;
    if (await confirm('Excluir medição?', `${label} de ${formatDate(m.measuredAt)} (${value}) será removida.`, 'Excluir', { danger: true })) {
      remove.mutate(m.id!, { onSuccess: () => toast('Medição excluída') });
    }
  };

  // Montada de novo a cada abertura: começa vazia.
  const measurementSheet = (
    <MeasurementSheet
      key={sheet ? 'open' : 'closed'}
      visible={sheet}
      onClose={() => setSheet(false)}
      metricCode={metricCode}
      label={label}
      unit={unit}
      placeholder={points.length ? formatNumber(e?.last?.value) : '0'}
    />
  );

  if (wide) {
    return (
      <>
        <ProgressWide
          switcher={switcher}
          metrics={list.map((m, i) => ({ ...m, last: recent[i]?.data?.[0], previous: recent[i]?.data?.[1] }))}
          metricsLoading={listLoad.skeleton}
          metricCode={metricCode}
          onMetric={setMetricCode}
          label={label}
          unit={unit}
          evolution={e}
          evolutionLoading={evolutionLoad.skeleton}
          rows={rows}
          onRegister={() => setSheet(true)}
          onDelete={askDelete}
          active={active}
          noActiveGoals={goals.isSuccess && !active.length}
          closed={closed}
          error={metrics.error?.message ?? evolution.error?.message ?? goals.error?.message ?? remove.error?.message}
        />
        {measurementSheet}
      </>
    );
  }

  return (
    <DSScreen
      padding={ds.layout.screenMargin}
      gap={ds.layout.sectionGap}
      refreshing={evolution.isRefetching || goals.isRefetching}
      onRefresh={() =>
        Promise.all([evolution.refetch(), history.refetch(), goals.refetch(), closedGoals.refetch(), ...recent.map((q) => q.refetch())])
      }>
      <View style={{ gap: ds.layout.groupGap }}>
        <DSText accessibilityRole="header" variant="pageTitle" style={{ paddingVertical: ds.spacing.xs }}>
          Progresso
        </DSText>
        {switcher}
      </View>

      {/* ---------- Objetivos ---------- */}
      <View style={{ gap: 14 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <DSText variant="sectionTitle" accessibilityRole="header">
            Objetivos
          </DSText>
          <Press onPress={() => router.push('/goal/edit')} accessibilityRole="button" accessibilityLabel="Novo objetivo" hitSlop={10}>
            <DSText variant="labelStrong" tone="brand">
              Novo objetivo
            </DSText>
          </Press>
        </View>
        {goals.error ? (
          <DSText variant="meta" tone="error">
            {goals.error.message}
          </DSText>
        ) : null}
        {goals.isSuccess && !active.length ? (
          <EmptyState icon="flag" iconColor={c.data.achievement} title="Nenhum objetivo ativo" message="Defina um alvo, como chegar a um peso até uma data, e acompanhe o quanto falta.">
            <SecondaryButton title="Criar objetivo" icon="add" onPress={() => router.push('/goal/edit')} />
          </EmptyState>
        ) : null}
        {active.map((goal) => (
          <GoalCard key={goal.id} goal={goal} />
        ))}
        {closed.length ? (
          <Press
            onPress={() => setShowClosed((v) => !v)}
            accessibilityRole="button"
            accessibilityState={{ expanded: showClosed }}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', minHeight: 44 }}>
            <DSText variant="label" tone="secondary" numeric>
              {showClosed ? 'Esconder encerrados' : `Ver encerrados (${closed.length})`}
            </DSText>
            <Icon name={showClosed ? 'expand-less' : 'expand-more'} size={20} color={c.text.secondary} />
          </Press>
        ) : closedGoals.isSuccess ? (
          <DSText variant="label" tone="secondary">
            Objetivos concluídos ou abandonados ficam guardados aqui.
          </DSText>
        ) : null}
        {showClosed ? closed.map((goal) => <GoalCard key={goal.id} goal={goal} />) : null}
      </View>

      {/* ---------- Medidas ---------- */}
      <View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 6 }}>
          <DSText variant="sectionTitle" accessibilityRole="header">
            Medidas
          </DSText>
          <Press
            onPress={() => setSheet(true)}
            accessibilityRole="button"
            accessibilityLabel={`Registrar ${label.toLowerCase()}`}
            style={{ height: 40, paddingHorizontal: 16, borderRadius: radius.pill, backgroundColor: c.text.primary, justifyContent: 'center' }}>
            <DSText variant="labelStrong" style={{ color: c.background.primary }}>
              Registrar
            </DSText>
          </Press>
        </View>
        {metrics.error ? (
          <DSText variant="meta" tone="error">
            {metrics.error.message}
          </DSText>
        ) : null}
        {listLoad.skeleton ? (
          <SkeletonGroup style={{ gap: ds.spacing.md, paddingTop: ds.spacing.md }}>
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} height={44} radius={8} />
            ))}
          </SkeletonGroup>
        ) : null}
        {list.map((m, i) => {
          const items = recent[i]?.data ?? [];
          const last = items[0];
          const prev = items[1];
          const delta = last?.value != null && prev?.value != null ? signedChange(last.value - prev.value, last.unit ?? m.unit) : null;
          const value = last ? `${formatNumber(last.value)} ${last.unit ?? m.unit}` : '—';
          const selected = m.code === metricCode;
          return (
            <Press
              key={m.code}
              onPress={() => setMetricCode(m.code)}
              pressedScale={1}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              accessibilityLabel={`${m.name}: ${last ? `${value}, ${whenLabel(last.measuredAt)}${delta ? `, ${delta}` : ''}` : 'sem registro'}. Ver evolução`}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: ds.spacing.md,
                paddingVertical: ds.layout.rowPaddingV,
                borderBottomWidth: 1,
                borderBottomColor: c.border.subtle,
              }}>
              {selected ? (
                <View style={{ paddingLeft: 3 }}>
                  <Blade height={28} width={6} tone="done" />
                </View>
              ) : null}
              <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                <DSText variant="value">{m.name}</DSText>
                <DSText variant="meta">{last ? whenLabel(last.measuredAt) : 'Sem registro'}</DSText>
              </View>
              <View style={{ alignItems: 'flex-end', gap: 2 }}>
                <DSText variant="value" numeric>
                  {value}
                </DSText>
                {delta ? (
                  <DSText variant="caption" numeric tone="secondary">
                    {delta}
                  </DSText>
                ) : null}
              </View>
            </Press>
          );
        })}
      </View>

      {/* ---------- Evolução da medida escolhida ---------- */}
      <View style={{ gap: ds.layout.groupGap }}>
        <DSText variant="sectionTitle" accessibilityRole="header">
          {`Evolução · ${label}`}
        </DSText>
        {evolution.error ? (
          <DSText variant="meta" tone="error">
            {evolution.error.message}
          </DSText>
        ) : null}
        <Card level="standard" style={{ gap: ds.spacing.md }}>
          {evolutionLoad.skeleton ? <AreaChartSkeleton /> : null}
          {points.length > 1 ? (
            <>
              <DSText variant="label" tone="secondary" numeric>
                <DSText variant="label" numeric>
                  {signedChange(e?.absoluteChange, unit) ?? ''}
                </DSText>
                {` desde ${whenLabel(e?.first?.measuredAt).toLowerCase()}`}
              </DSText>
              <AreaChart
                values={points.map((pt) => pt.value ?? 0)}
                firstLabel={whenLabel(points[0].measuredAt)}
                lastLabel={whenLabel(points[points.length - 1].measuredAt)}
                accessibilityLabel={`Evolução de ${label}: de ${formatNumber(points[0].value)} a ${formatNumber(points[points.length - 1].value)} ${unit}`}
              />
            </>
          ) : e ? (
            <DSText variant="text" tone="secondary">
              {points.length ? 'Com mais um registro, o gráfico aparece.' : `Registre ${label.toLowerCase()} para acompanhar a evolução aqui.`}
            </DSText>
          ) : null}
        </Card>

        {rows.length ? (
          <View>
            {rows.map((m, i) => {
              const prev = rows[i + 1];
              const delta = prev && m.value != null && prev.value != null ? signedChange(m.value - prev.value) : null;
              return (
                <View
                  key={m.id}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: ds.spacing.md, minHeight: 52, borderBottomWidth: 1, borderBottomColor: c.border.subtle }}>
                  <DSText variant="label" tone="secondary" style={{ flex: 1 }}>
                    {whenLabel(m.measuredAt)}
                  </DSText>
                  {delta && delta !== 'igual' ? (
                    <DSText variant="label" tone="secondary" numeric>
                      {delta}
                    </DSText>
                  ) : null}
                  <DSText variant="value" numeric style={{ minWidth: 72, textAlign: 'right' }}>
                    {`${formatNumber(m.value)} ${m.unit ?? unit}`}
                  </DSText>
                  <Press
                    onPress={() => askDelete(m)}
                    accessibilityRole="button"
                    accessibilityLabel={`Excluir medição de ${formatDate(m.measuredAt)}`}
                    style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
                    <Icon name="delete" size={20} color={c.text.secondary} />
                  </Press>
                </View>
              );
            })}
          </View>
        ) : null}
        {remove.error ? (
          <DSText variant="meta" tone="error">
            {remove.error.message}
          </DSText>
        ) : null}
      </View>

      {measurementSheet}
    </DSScreen>
  );
}
