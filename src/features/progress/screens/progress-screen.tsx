import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { View } from 'react-native';

import { GoalCard, useGoals, useMetrics } from '@/features/goals';
import { formatChange, formatDate, formatNumber } from '@/lib/format';
import { useToast } from '@/ui';
import {
  AreaChart,
  AreaChartSkeleton,
  Card,
  ChipGroup,
  DSScreen,
  DSText,
  ds,
  EmptyState,
  Icon,
  PillButton,
  Press,
  PrimaryButton,
  SecondaryButton,
  Section,
  Skeleton,
  SkeletonGroup,
  SkeletonText,
  Stagger,
  useConfirm,
  useContentLoad,
  useDS,
} from '@/ui/inoveo';
import { radius } from '@/ui/inoveo/tokens';

import { useDeleteMeasurement, useEvolution, useMeasurements } from '../api';
import { MeasurementSheet } from '../components/measurement-sheet';

const shortDate = (iso?: string) => (iso ? new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) : '');
/**
 * Aba Progresso (protótipo): medições com evolução (UC-PG-01..03) e objetivos ativos e encerrados (UC-PG-04). A medição
 * é o card de destaque e "Registrar" a ação principal (ADR 0004 do app).
 */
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
  const remove = useDeleteMeasurement();
  const [goalTab, setGoalTab] = useState<'active' | 'closed'>('active');
  const [sheet, setSheet] = useState(false);

  const e = evolution.data;
  const points = e?.points ?? [];
  const unit = e?.unit ?? metric?.unit ?? '';
  const rows = history.data?.items ?? [];
  const active = goals.data?.items ?? [];
  const closed = closedGoals.data?.items ?? [];
  const label = metric?.name ?? 'Medição';
  const evolutionLoad = useContentLoad(evolution.isPending);
  const historyLoad = useContentLoad(history.isPending);

  const openSheet = () => setSheet(true);

  return (
    <DSScreen
      padding={ds.layout.screenMargin}
      gap={ds.layout.sectionGap}
      refreshing={evolution.isRefetching || goals.isRefetching}
      onRefresh={() => Promise.all([evolution.refetch(), history.refetch(), goals.refetch(), closedGoals.refetch()])}>
      <View style={{ gap: ds.layout.groupGap }}>
        <DSText accessibilityRole="header" variant="pageTitle" style={{ paddingVertical: ds.spacing.xs }}>
          Progresso
        </DSText>
        {switcher}

        <ChipGroup scroll options={(metrics.data ?? []).map((m) => ({ value: m.code!, label: m.name! }))} value={metricCode} onChange={setMetricCode} />
        {metrics.error || evolution.error ? (
          <DSText variant="meta" tone="error">
            {metrics.error?.message ?? evolution.error?.message}
          </DSText>
        ) : null}

        <Card level="hero" style={{ gap: ds.spacing.lg }}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: ds.spacing.md }}>
            <View style={{ flex: 1, minWidth: 0 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Icon name={metricCode === 'BODY_WEIGHT' ? 'monitor-weight' : 'straighten'} size={16} color={c.data.body} />
                <DSText variant="overline" style={{ flexShrink: 1 }}>
                  {label}
                </DSText>
              </View>
              {points.length ? (
                <>
                  <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6, marginTop: ds.spacing.xs }}>
                    <DSText variant="numberLarge" numeric>
                      {formatNumber(e?.last?.value)}
                    </DSText>
                    <DSText variant="cardTitle" tone="secondary">
                      {unit}
                    </DSText>
                  </View>
                  <DSText variant="meta" tone="brand" numeric style={{ marginTop: 2 }}>
                    {points.length > 1 ? `${formatChange(e?.absoluteChange, unit)} desde ${formatDate(e?.first?.measuredAt)}` : 'Primeiro registro'}
                  </DSText>
                </>
              ) : evolutionLoad.skeleton ? (
                <SkeletonGroup style={{ marginTop: ds.spacing.xs }}>
                  <SkeletonText variant="numberLarge" width={120} />
                  <SkeletonText variant="meta" width="70%" style={{ marginTop: 2 }} />
                </SkeletonGroup>
              ) : e ? (
                <>
                  <DSText variant="cardTitle" style={{ marginTop: ds.spacing.sm }}>
                    Sem registros ainda
                  </DSText>
                  <DSText variant="meta" style={{ marginTop: 2 }}>
                    Registre o primeiro valor para acompanhar a evolução aqui.
                  </DSText>
                </>
              ) : null}
            </View>
            <PrimaryButton size="md" icon="add" title="Registrar" accessibilityLabel={`Registrar ${label.toLowerCase()}`} onPress={openSheet} style={{ paddingHorizontal: 16 }} />
          </View>
          {evolutionLoad.skeleton ? <AreaChartSkeleton /> : null}
          {points.length > 1 ? (
            <AreaChart
              values={points.map((pt) => pt.value ?? 0)}
              firstLabel={shortDate(points[0].measuredAt)}
              lastLabel={shortDate(points[points.length - 1].measuredAt)}
              accessibilityLabel={`Evolução de ${label}: de ${formatNumber(points[0].value)} a ${formatNumber(points[points.length - 1].value)} ${unit}`}
            />
          ) : null}
        </Card>

        {historyLoad.skeleton ? (
          <SkeletonGroup>
            <Card level="list">
              {[0, 1, 2].map((i) => (
                <View
                  key={i}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: ds.spacing.md, minHeight: 52, paddingLeft: ds.layout.rowPaddingH, paddingRight: ds.spacing.lg, borderTopWidth: i > 0 ? 1 : 0, borderTopColor: c.border.subtle }}>
                  <SkeletonText variant="meta" width={40} style={{ width: 64 }} />
                  <SkeletonText variant="text" width={72} style={{ flex: 1 }} />
                  <Skeleton width={20} height={20} radius={4} />
                </View>
              ))}
            </Card>
          </SkeletonGroup>
        ) : null}
        {rows.length ? (
          <Card level="list">
            {rows.map((m, i) => {
              const prev = rows[i + 1];
              const delta = prev && m.value != null && prev.value != null ? m.value - prev.value : undefined;
              return (
                <Stagger
                  key={m.id}
                  index={i}
                  animate={historyLoad.animate}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: ds.spacing.md,
                    minHeight: 52,
                    paddingVertical: ds.spacing.xs,
                    paddingLeft: ds.layout.rowPaddingH,
                    paddingRight: ds.spacing.sm,
                    borderTopWidth: i > 0 ? 1 : 0,
                    borderTopColor: c.border.subtle,
                  }}>
                  <DSText variant="meta" numeric style={{ width: 64 }}>
                    {shortDate(m.measuredAt)}
                  </DSText>
                  <DSText variant="text" numeric style={{ flex: 1 }}>
                    {`${formatNumber(m.value)} ${m.unit ?? unit}`}
                  </DSText>
                  {delta !== undefined && delta !== 0 ? (
                    <DSText variant="meta" numeric>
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
                    <Icon name="delete" size={20} color={c.text.secondary} />
                  </Press>
                </Stagger>
              );
            })}
          </Card>
        ) : null}
        {remove.error ? (
          <DSText variant="meta" tone="error">
            {remove.error.message}
          </DSText>
        ) : null}
      </View>

      <Section title="Objetivos" accessory={<PillButton title="Novo" accessibilityLabel="Novo objetivo" onPress={() => router.push('/goal/edit')} />}>
        <View style={{ flexDirection: 'row', gap: ds.spacing.sm }}>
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
                style={{ height: 38, paddingHorizontal: 14, borderRadius: radius.pill, justifyContent: 'center', backgroundColor: on ? c.brand.primary : c.layer.raised }}>
                <DSText variant="meta" numeric style={{ color: on ? c.background.primary : c.text.primary }}>
                  {text}
                </DSText>
              </Press>
            );
          })}
        </View>
        {goals.error ? (
          <DSText variant="meta" tone="error">
            {goals.error.message}
          </DSText>
        ) : null}
        {goalTab === 'active' ? (
          <>
            {goals.isSuccess && !active.length ? (
              <EmptyState icon="flag" iconColor={c.data.achievement} title="Nenhum objetivo ativo" message="Defina um alvo, como chegar a um peso até uma data, e acompanhe o quanto falta.">
                <SecondaryButton title="Criar objetivo" icon="add" onPress={() => router.push('/goal/edit')} />
              </EmptyState>
            ) : null}
            {active.map((goal) => (
              <GoalCard key={goal.id} goal={goal} />
            ))}
          </>
        ) : (
          <>
            {closedGoals.isSuccess && !closed.length ? (
              <EmptyState icon="outlined-flag" iconColor={c.data.achievement} message="Objetivos concluídos ou abandonados ficam guardados aqui." />
            ) : null}
            {closed.map((goal) => (
              <GoalCard key={goal.id} goal={goal} />
            ))}
          </>
        )}
      </Section>

      {/* Montada de novo a cada abertura: começa vazia. */}
      <MeasurementSheet
        key={sheet ? 'open' : 'closed'}
        visible={sheet}
        onClose={() => setSheet(false)}
        metricCode={metricCode}
        label={label}
        unit={unit}
        placeholder={points.length ? formatNumber(e?.last?.value) : '0'}
      />
    </DSScreen>
  );
}
