import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { View } from 'react-native';

import type { Evolution, Goal, Measurement } from '@/api/types';
import { GoalCard } from '@/features/goals';
import { useRecoveryRange } from '@/features/recovery';
import { formatDate, formatNumber, localDate, signedChange } from '@/lib/format';
import {
  cardSurface,
  DataTable,
  DSScreen,
  DSText,
  ds,
  EmptyState,
  Icon,
  LineChart,
  Press,
  SecondaryButton,
  Skeleton,
  useDS,
  WideGrid,
  WideHeader,
} from '@/ui/inoveo';

import { averageHours, lastNights, shortSleep } from '../model/sleep';
import { whenLabel } from '../model/when';

const { fixed, blade } = ds;
/** Registros à vista antes de "Ver todos". */
const FIRST_ROWS = 8;

const shortDay = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'short' });
const formatDay = (time: number) => shortDay.format(time).replace(' de ', ' ').replace('.', '');

type Metric = { code: string; name: string; unit: string; last?: Measurement; previous?: Measurement };

/**
 * Progresso em tela larga (web; mock "Progresso" da página Versão web do canvas): as medidas ao lado do gráfico da
 * escolhida, os objetivos em duas colunas e, embaixo, os registros em tabela e o sono dos últimos 7 dias.
 */
export function ProgressWide({
  switcher,
  metrics,
  metricsLoading,
  metricCode,
  onMetric,
  label,
  unit,
  evolution,
  evolutionLoading,
  rows,
  onRegister,
  onDelete,
  active,
  noActiveGoals,
  closed,
  error,
}: {
  switcher?: ReactNode;
  metrics: Metric[];
  metricsLoading: boolean;
  metricCode: string;
  onMetric: (code: string) => void;
  label: string;
  unit: string;
  evolution?: Evolution;
  evolutionLoading: boolean;
  /** Registros da medida escolhida, do mais recente ao mais antigo. */
  rows: Measurement[];
  onRegister: () => void;
  onDelete: (measurement: Measurement) => void;
  active: Goal[];
  noActiveGoals: boolean;
  closed: Goal[];
  error?: string;
}) {
  const { c } = useDS();
  const [showClosed, setShowClosed] = useState(false);
  return (
    <DSScreen padding={ds.wide.margin} gap={48} bottomInset={72} maxWidth={ds.wide.content}>
      <WideHeader
        title="Progresso"
        center={switcher}
        right={
          <Press
            onPress={onRegister}
            accessibilityRole="button"
            accessibilityLabel={`Registrar ${label.toLowerCase()}`}
            style={{ height: 48, paddingHorizontal: 22, borderRadius: 24, backgroundColor: c.text.primary, justifyContent: 'center' }}>
            <DSText variant="labelStrong" style={{ color: c.background.primary }}>
              Registrar medida
            </DSText>
          </Press>
        }
      />
      {error ? (
        <DSText variant="label" tone="error" style={{ marginTop: -24 }}>
          {error}
        </DSText>
      ) : null}

      <View style={{ flexDirection: 'row', gap: ds.spacing.xl, alignItems: 'flex-start' }}>
        <View style={{ width: 300, gap: 6 }}>
          {metricsLoading ? [0, 1, 2, 3].map((i) => <Skeleton key={i} width="100%" height={76} radius={20} />) : null}
          {metrics.map((m) => (
            <MetricRow key={m.code} metric={m} selected={m.code === metricCode} onPress={() => onMetric(m.code)} />
          ))}
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          {/* Trocar de medida recomeça no último ponto. */}
          <Chart key={metricCode} label={label} unit={unit} evolution={evolution} loading={evolutionLoading} />
        </View>
      </View>

      <View style={{ gap: ds.spacing.lg }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <DSText variant="sectionTitle" accessibilityRole="header">
            Objetivos
          </DSText>
          <Press onPress={() => router.push('/goal/edit')} accessibilityRole="button" style={{ minHeight: 44, justifyContent: 'center' }}>
            <DSText variant="labelStrong" tone="brand">
              Novo objetivo
            </DSText>
          </Press>
        </View>
        {noActiveGoals ? (
          <EmptyState icon="flag" iconColor={c.data.achievement} title="Nenhum objetivo ativo" message="Defina um alvo, como chegar a um peso até uma data, e acompanhe o quanto falta.">
            <SecondaryButton title="Criar objetivo" icon="add" onPress={() => router.push('/goal/edit')} />
          </EmptyState>
        ) : null}
        <WideGrid columns={2}>
          {active.map((goal) => (
            <GoalCard key={goal.id} goal={goal} />
          ))}
        </WideGrid>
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
        ) : null}
        {showClosed ? (
          <WideGrid columns={2}>
            {closed.map((goal) => (
              <GoalCard key={goal.id} goal={goal} />
            ))}
          </WideGrid>
        ) : null}
      </View>

      <View style={{ flexDirection: 'row', gap: 64, alignItems: 'flex-start' }}>
        <View style={{ flex: 1.2, minWidth: 0 }}>
          <Records key={metricCode} label={label} unit={unit} rows={rows} onDelete={onDelete} />
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Sleep />
        </View>
      </View>
    </DSScreen>
  );
}

function MetricRow({ metric: m, selected, onPress }: { metric: Metric; selected: boolean; onPress: () => void }) {
  const { c } = useDS();
  const { last, previous } = m;
  const delta = last?.value != null && previous?.value != null ? signedChange(last.value - previous.value, last.unit ?? m.unit) : null;
  const value = last ? `${formatNumber(last.value)} ${last.unit ?? m.unit}` : '—';
  const when = last ? whenLabel(last.measuredAt) : 'Sem registro';
  return (
    <Press
      onPress={onPress}
      pressedScale={1}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={`${m.name}: ${last ? `${value}, ${when}${delta ? `, ${delta}` : ''}` : 'sem registro'}. Ver evolução`}
      style={{
        minHeight: 76,
        paddingVertical: ds.spacing.md,
        paddingHorizontal: 18,
        borderRadius: 20,
        backgroundColor: selected ? c.layer.raised : 'transparent',
        flexDirection: 'row',
        alignItems: 'center',
        gap: ds.spacing.lg,
      }}>
      <View style={{ width: 7, height: 30, marginLeft: 5, borderRadius: 2, transform: [{ skewX: blade.skew }], backgroundColor: selected ? fixed.pulse.fill : c.border.strong }} />
      <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
        <DSText variant="value">{m.name}</DSText>
        <DSText variant="meta">{when}</DSText>
      </View>
      <View style={{ alignItems: 'flex-end', gap: 2 }}>
        <DSText variant="value" numeric>
          {value}
        </DSText>
        {delta ? (
          <DSText variant="meta" numeric>
            {delta}
          </DSText>
        ) : null}
      </View>
    </Press>
  );
}

/** Valor do ponto escolhido em numeral grande, a variação do período e a linha. */
function Chart({ label, unit, evolution, loading }: { label: string; unit: string; evolution?: Evolution; loading: boolean }) {
  const { c } = useDS();
  const [hover, setHover] = useState<number | null>(null);
  if (loading) return <Skeleton width="100%" height={460} radius={ds.radius.hero} />;
  const points = (evolution?.points ?? []).map((p) => ({ value: p.value ?? 0, time: new Date(p.measuredAt!).getTime(), iso: p.measuredAt! }));
  const at = Math.min(hover ?? points.length - 1, points.length - 1);
  const point = points[at];
  return (
    <View style={{ ...cardSurface(c), borderRadius: ds.radius.hero, padding: 32, gap: ds.spacing.xl, minHeight: 300 }}>
      {point ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: ds.spacing.lg }}>
          <View style={{ gap: 10 }}>
            <DSText variant="overline">{`${label} · ${whenLabel(point.iso).toLowerCase()}`}</DSText>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
              <DSText variant="metricWide" numeric>
                {formatNumber(point.value)}
              </DSText>
              <DSText variant="sectionTitle" tone="secondary">
                {unit}
              </DSText>
            </View>
          </View>
          {points.length > 1 ? (
            <DSText variant="text" tone="secondary" numeric style={{ paddingBottom: 8 }}>
              <DSText variant="value" numeric>
                {signedChange(evolution?.absoluteChange, unit) ?? ''}
              </DSText>
              {` desde ${whenLabel(points[0].iso).toLowerCase()}`}
            </DSText>
          ) : null}
        </View>
      ) : null}
      {points.length > 1 ? (
        <LineChart
          points={points}
          active={at}
          onActive={setHover}
          formatTick={(v) => formatNumber(v)}
          formatDay={formatDay}
          accessibilityLabel={`Evolução de ${label}: de ${formatNumber(points[0].value)} a ${formatNumber(points[points.length - 1].value)} ${unit}`}
        />
      ) : evolution ? (
        <DSText variant="text" tone="secondary">
          {points.length ? 'Com mais um registro, o gráfico aparece.' : `Registre ${label.toLowerCase()} para acompanhar a evolução aqui.`}
        </DSText>
      ) : null}
    </View>
  );
}

function Records({ label, unit, rows, onDelete }: { label: string; unit: string; rows: Measurement[]; onDelete: (m: Measurement) => void }) {
  const { c } = useDS();
  const [all, setAll] = useState(false);
  const shown = all ? rows : rows.slice(0, FIRST_ROWS);
  return (
    <View style={{ gap: ds.spacing.lg }}>
      <DSText variant="sectionTitle" accessibilityRole="header">
        {`Registros · ${label}`}
      </DSText>
      {rows.length ? (
        <DataTable
          accessibilityLabel={`Registros de ${label.toLowerCase()}`}
          columns={[
            { label: 'Data', flex: 1.6 },
            { label: 'Variação', align: 'right' },
            { label, align: 'right', strong: true },
            { label: '', width: 44 },
          ]}
          rows={shown.map((m, i) => {
            const previous = rows[i + 1];
            const delta = previous?.value != null && m.value != null ? signedChange(m.value - previous.value, m.unit ?? unit) : null;
            return {
              key: m.id!,
              cells: [
                whenLabel(m.measuredAt),
                delta ?? '—',
                `${formatNumber(m.value)} ${m.unit ?? unit}`,
                <Press
                  key="delete"
                  onPress={() => onDelete(m)}
                  accessibilityRole="button"
                  accessibilityLabel={`Excluir medição de ${formatDate(m.measuredAt)}`}
                  style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name="delete" size={20} color={c.text.secondary} />
                </Press>,
              ],
            };
          })}
        />
      ) : (
        <DSText variant="text" tone="secondary">
          Nenhum registro ainda.
        </DSText>
      )}
      {rows.length > FIRST_ROWS ? (
        <SecondaryButton title={all ? 'Mostrar menos' : `Ver todos (${rows.length})`} onPress={() => setAll((v) => !v)} style={{ alignSelf: 'flex-start' }} />
      ) : null}
    </View>
  );
}

/** Sono registrado no Diário nos últimos 7 dias: média e uma Lâmina por dia (altura = horas). */
function Sleep() {
  const { c } = useDS();
  const dates = Array.from({ length: 7 }, (_, i) => localDate(i - 6));
  const range = useRecoveryRange(dates[0], dates[6]);
  const nights = lastNights(range.data ?? [], dates);
  const average = averageHours(nights);
  return (
    <View style={{ gap: ds.spacing.xl }}>
      <DSText variant="sectionTitle" accessibilityRole="header">
        Sono
      </DSText>
      {average === undefined ? (
        <DSText variant="text" tone="secondary">
          {range.isPending ? 'Carregando…' : (range.error?.message ?? 'Registre o sono no Diário para ver os últimos 7 dias aqui.')}
        </DSText>
      ) : (
        <>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 14 }}>
            <DSText variant="numberWide" numeric>
              {shortSleep(average)}
            </DSText>
            <DSText variant="label" tone="secondary" style={{ flex: 1 }}>
              em média nos últimos 7 dias
            </DSText>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', maxWidth: 440, paddingRight: 12 }}>
            {nights.map((n, i) => (
              <View
                key={n.date}
                accessible
                accessibilityLabel={`${n.label}: ${n.hours === undefined ? 'sem registro' : shortSleep(n.hours)}`}
                style={{ alignItems: 'center', gap: 10, width: 44 }}>
                <DSText variant="meta" numeric>
                  {n.hours === undefined ? '—' : shortSleep(n.hours)}
                </DSText>
                <View
                  style={{
                    width: 22,
                    height: n.hours === undefined ? 8 : Math.max(8, Math.min(12, n.hours) * 12),
                    borderRadius: blade.radius,
                    transform: [{ skewX: blade.skew }],
                    backgroundColor: n.hours === undefined ? c.layer.raised : i === nights.length - 1 ? fixed.pulse.fill : c.text.primary,
                  }}
                />
                <DSText variant="meta">{n.label}</DSText>
              </View>
            ))}
          </View>
        </>
      )}
    </View>
  );
}
