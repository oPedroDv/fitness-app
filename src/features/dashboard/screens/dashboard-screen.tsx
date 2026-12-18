import { router } from 'expo-router';
import { View } from 'react-native';

import { useWeeklyNutrition } from '@/features/nutrition';
import { useRecoveryRange } from '@/features/recovery';
import { usePeriodTotals, useWeeklySummary } from '@/features/training';
import { formatNumber, localDate } from '@/lib/format';
import { Card, cardSurface, DSScreen, DSStackHeader, DSText, ds, EmptyState, Icon, Section, Skeleton, SkeletonGroup, SkeletonText, useContentLoad, useDS } from '@/ui/inoveo';

import { currentMonth, dailyAverage, hoursLabel, sleepAverage, weekLabels } from '../model/dashboard';

const WEEKS = 8;
const compact = (n: number) => (n >= 1000 ? `${formatNumber(Math.round(n / 100) / 10)}k` : formatNumber(Math.round(n)));

/**
 * Painel (protótipo, extra da fase 8): a pessoa comparada a ela mesma nas últimas 8 semanas — sessões por semana,
 * totais do mês, sono médio e média diária de kcal — e, abaixo, a seção de nutrição (decisão do responsável): kcal
 * por semana e média diária de macronutrientes. Só o que foi registrado, sem metas.
 */
export function DashboardScreen() {
  const { c } = useDS();
  const month = currentMonth();
  const training = useWeeklySummary(WEEKS);
  const totals = usePeriodTotals(month.from, month.to);
  const nutrition = useWeeklyNutrition(WEEKS);
  const recovery = useRecoveryRange(localDate(-(WEEKS * 7 - 1)), localDate());
  const weeks = nutrition.data?.weeks ?? [];
  const kcal = dailyAverage(weeks.map((w) => w.energyKcal));
  const macros = [
    { label: 'Proteínas', value: dailyAverage(weeks.map((w) => w.proteinGrams)), color: c.brand.primary },
    { label: 'Carboidratos', value: dailyAverage(weeks.map((w) => w.carbohydrateGrams)), color: c.data.hydration },
    { label: 'Gorduras', value: dailyAverage(weeks.map((w) => w.fatGrams)), color: c.data.achievement },
  ];
  const daysLogged = weeks.reduce((sum, w) => sum + (w.daysLogged ?? 0), 0);
  const trainingLoad = useContentLoad(training.isPending);
  const totalsLoad = useContentLoad(totals.isPending);
  const recoveryLoad = useContentLoad(recovery.isPending);
  const nutritionLoad = useContentLoad(nutrition.isPending);
  const error = training.error ?? totals.error ?? nutrition.error ?? recovery.error;
  const stats = [
    { label: `Sessões em ${month.name}`, value: totals.data ? String(totals.data.sessions ?? 0) : '—', loading: totalsLoad.skeleton },
    { label: `Volume em ${month.name}`, value: totals.data ? `${formatNumber(Math.round((totals.data.volumeKg ?? 0) / 100) / 10)} t` : '—', loading: totalsLoad.skeleton },
    { label: 'Sono médio', value: hoursLabel(sleepAverage(recovery.data ?? [])), loading: recoveryLoad.skeleton },
    { label: 'Média diária', value: kcal == null ? '—' : formatNumber(Math.round(kcal)), unit: kcal == null ? undefined : 'kcal', loading: nutritionLoad.skeleton },
  ];

  return (
    <DSScreen
      padding={ds.layout.screenMargin}
      gap={ds.layout.sectionGap}
      bottomInset={40}
      refreshing={training.isRefetching || nutrition.isRefetching}
      onRefresh={() => Promise.all([training.refetch(), totals.refetch(), nutrition.refetch(), recovery.refetch()])}
      header={<DSStackHeader onBack={() => router.back()} />}>
      <View style={{ gap: ds.layout.groupGap }}>
        <View>
          <DSText accessibilityRole="header" variant="pageTitle">
            Painel
          </DSText>
          <DSText variant="text" tone="secondary" style={{ marginTop: ds.spacing.xs }}>
            Você comparado a você, nas últimas 8 semanas.
          </DSText>
        </View>
        {error ? (
          <DSText variant="meta" tone="error">
            {error.message}
          </DSText>
        ) : null}

        <Card level="hero" style={{ gap: ds.spacing.lg }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Icon name="fitness-center" size={16} color={c.data.training} />
            <DSText variant="overline">Sessões por semana</DSText>
          </View>
          {trainingLoad.skeleton ? (
            <SkeletonGroup style={{ flexDirection: 'row', gap: 6, height: 130, alignItems: 'flex-end' }}>
              {[30, 46, 38, 60, 52, 70, 44, 64].map((h, i) => (
                <Skeleton key={i} height={h} radius={8} style={{ flex: 1, marginBottom: 24 }} />
              ))}
            </SkeletonGroup>
          ) : (
            <WeekBars values={(training.data?.weeks ?? []).map((w) => w.sessions ?? 0)} format={String} unit="sessões" color={c.data.training} />
          )}
        </Card>

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: ds.layout.groupGap }}>
          {stats.map((s) => (
            <View key={s.label} style={{ ...cardSurface(c), padding: ds.layout.cardPadding, flexBasis: '45%', flexGrow: 1 }}>
              <DSText variant="meta" numberOfLines={2}>
                {s.label}
              </DSText>
              {s.loading ? (
                <SkeletonText variant="numberMedium" width="50%" style={{ marginTop: ds.spacing.xs }} />
              ) : (
                <DSText variant="numberMedium" numeric style={{ marginTop: ds.spacing.xs }}>
                  {s.value}
                  {s.unit ? <DSText variant="meta">{` ${s.unit}`}</DSText> : null}
                </DSText>
              )}
            </View>
          ))}
        </View>
      </View>

      <Section title="Nutrição">
        {nutritionLoad.skeleton ? (
          <SkeletonGroup>
            <Card level="standard" style={{ gap: ds.spacing.lg }}>
              <SkeletonText variant="overline" width="60%" />
              <View style={{ flexDirection: 'row', gap: 6, height: 130, alignItems: 'flex-end' }}>
                {[40, 56, 34, 62, 48, 70, 52, 60].map((h, i) => (
                  <Skeleton key={i} height={h} radius={8} style={{ flex: 1, marginBottom: 24 }} />
                ))}
              </View>
            </Card>
          </SkeletonGroup>
        ) : null}
        {nutrition.isSuccess && daysLogged === 0 ? (
          <EmptyState
            icon="restaurant"
            iconColor={c.data.energy}
            title="Sem refeições nas últimas 8 semanas"
            message="Registre as refeições no Diário; as médias de calorias e macronutrientes aparecem aqui."
          />
        ) : null}
        {daysLogged > 0 ? (
          <>
            <Card level="standard" style={{ gap: ds.spacing.lg }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Icon name="local-fire-department" size={16} color={c.data.energy} />
                <DSText variant="overline">Média diária de kcal por semana</DSText>
              </View>
              <WeekBars
                color={c.data.energy}
                values={weeks.map((w) => (w.energyKcal?.days ? (w.energyKcal.total ?? 0) / w.energyKcal.days : 0))}
                format={compact}
                unit="kcal por dia"
              />
            </Card>
            <Card level="standard" style={{ gap: ds.spacing.lg }}>
              <DSText variant="cardTitle">Média diária de macronutrientes</DSText>
              <View style={{ flexDirection: 'row', gap: ds.spacing.sm }}>
                {macros.map((m) => (
                  <View key={m.label} style={{ flex: 1, minWidth: 0 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <View style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: m.color }} />
                      <DSText variant="meta" numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={{ flexShrink: 1 }}>
                        {m.label}
                      </DSText>
                    </View>
                    <DSText variant="cardTitle" numeric style={{ marginTop: ds.spacing.xs }}>
                      {m.value == null ? '—' : `${formatNumber(Math.round(m.value))} g`}
                    </DSText>
                  </View>
                ))}
              </View>
              <DSText variant="meta">
                {`Refeições registradas em ${daysLogged} dos últimos ${WEEKS * 7} dias. As médias contam só os dias com o valor informado.`}
              </DSText>
            </Card>
          </>
        ) : null}
      </Section>
    </DSScreen>
  );
}

/** Barras das semanas (protótipo, "Sessões por semana"): 8 colunas, valor em cima, a atual na cor do tipo de dado. */
function WeekBars({ values, format, unit, color }: { values: number[]; format: (n: number) => string; unit: string; color: string }) {
  const { c } = useDS();
  const max = Math.max(1, ...values);
  const labels = weekLabels(values.length);
  return (
    <View
      accessible
      accessibilityLabel={values.map((v, i) => `${labels[i] === 'atual' ? 'semana atual' : `semana ${i + 1}`}: ${format(v)} ${unit}`).join(', ')}
      style={{ flexDirection: 'row', gap: 6, height: 130, alignItems: 'flex-end' }}>
      {values.map((v, i) => {
        const current = i === values.length - 1;
        return (
          <View key={i} style={{ flex: 1, minWidth: 0, height: '100%', alignItems: 'center', gap: 6 }}>
            <View style={{ flex: 1, width: '100%', justifyContent: 'flex-end', alignItems: 'center', gap: 6 }}>
              <DSText variant="meta" tone={current ? 'primary' : 'secondary'} numeric numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
                {format(v)}
              </DSText>
              <View style={{ width: '100%', height: `${(v / max) * 80}%`, minHeight: 6, borderRadius: 8, backgroundColor: current ? color : c.layer.raised }} />
            </View>
            <DSText variant="meta" tone={current ? 'primary' : 'secondary'} numberOfLines={1}>
              {labels[i]}
            </DSText>
          </View>
        );
      })}
    </View>
  );
}
