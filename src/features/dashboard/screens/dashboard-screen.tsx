import { router } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';

import { useWeeklyNutrition } from '@/features/nutrition';
import { useRecoveryRange } from '@/features/recovery';
import { usePeriodTotals, useWeeklySummary } from '@/features/training';
import { formatNumber, localDate } from '@/lib/format';
import { DSScreen, DSStackHeader, DSText, RadialTint, useDS } from '@/ui/inoveo';
import { fontFamily } from '@/ui/inoveo/tokens';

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
    { label: 'Gorduras', value: dailyAverage(weeks.map((w) => w.fatGrams)), color: c.text.secondary },
  ];
  const daysLogged = weeks.reduce((sum, w) => sum + (w.daysLogged ?? 0), 0);
  const loading = training.isPending || nutrition.isPending;
  const error = training.error ?? totals.error ?? nutrition.error ?? recovery.error;
  const card = { backgroundColor: c.surface.primary, borderWidth: 1, borderColor: c.border.subtle } as const;
  const stats = [
    { label: `Sessões em ${month.name}`, value: totals.data ? String(totals.data.sessions ?? 0) : '—' },
    { label: `Volume em ${month.name}`, value: totals.data ? `${formatNumber(Math.round((totals.data.volumeKg ?? 0) / 100) / 10)} t` : '—' },
    { label: 'Sono médio', value: hoursLabel(sleepAverage(recovery.data ?? [])) },
    { label: 'Média diária', value: kcal == null ? '—' : formatNumber(Math.round(kcal)), unit: kcal == null ? undefined : 'kcal' },
  ];

  return (
    <DSScreen
      padding={20}
      gap={16}
      bottomInset={40}
      refreshing={training.isRefetching || nutrition.isRefetching}
      onRefresh={() => Promise.all([training.refetch(), totals.refetch(), nutrition.refetch(), recovery.refetch()])}
      header={<DSStackHeader onBack={() => router.back()} />}>
      <View>
        <DSText accessibilityRole="header" style={{ fontFamily: fontFamily[800], fontSize: 28, letterSpacing: -0.56, lineHeight: 32 }}>
          Painel
        </DSText>
        <DSText tone="secondary" style={{ fontSize: 14, marginTop: 4 }}>
          Você comparado a você, nas últimas 8 semanas.
        </DSText>
      </View>
      {error ? <DSText variant="caption" tone="error">{error.message}</DSText> : null}
      {loading ? <ActivityIndicator color={c.brand.primary} /> : null}

      <View style={[card, { borderRadius: 24, padding: 20, gap: 14, overflow: 'hidden' }]}>
        <RadialTint id="dashTint" />
        <DSText tone="secondary" style={{ fontFamily: fontFamily[600], fontSize: 14 }}>Sessões por semana</DSText>
        <WeekBars values={(training.data?.weeks ?? []).map((w) => w.sessions ?? 0)} format={String} unit="sessões" />
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {stats.map((s) => (
          <View key={s.label} style={[card, { borderRadius: 20, padding: 16, flexBasis: '47%', flexGrow: 1 }]}>
            <DSText numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={{ fontFamily: fontFamily[700], fontSize: 12, color: c.text.secondary }}>
              {s.label}
            </DSText>
            <DSText numeric style={{ fontFamily: fontFamily[800], fontSize: 24, marginTop: 6 }}>
              {s.value}
              {s.unit ? <DSText tone="secondary" style={{ fontFamily: fontFamily[700], fontSize: 14 }}>{` ${s.unit}`}</DSText> : null}
            </DSText>
          </View>
        ))}
      </View>

      <DSText accessibilityRole="header" style={{ fontFamily: fontFamily[800], fontSize: 19, marginTop: 8 }}>Nutrição</DSText>
      {nutrition.isSuccess && daysLogged === 0 ? (
        <View style={{ padding: 24, borderWidth: 1, borderStyle: 'dashed', borderColor: c.border.subtle, borderRadius: 20 }}>
          <DSText tone="secondary" style={{ fontSize: 14, textAlign: 'center' }}>
            Nenhuma refeição nas últimas 8 semanas. Registre no Diário para ver suas médias.
          </DSText>
        </View>
      ) : null}
      {daysLogged > 0 ? (
        <>
          <View style={[card, { borderRadius: 24, padding: 20, gap: 14 }]}>
            <DSText tone="secondary" style={{ fontFamily: fontFamily[600], fontSize: 14 }}>Média diária de kcal por semana</DSText>
            <WeekBars
              values={weeks.map((w) => (w.energyKcal?.days ? (w.energyKcal.total ?? 0) / w.energyKcal.days : 0))}
              format={compact}
              unit="kcal por dia"
            />
          </View>
          <View style={[card, { borderRadius: 22, padding: 16, gap: 14 }]}>
            <DSText style={{ fontFamily: fontFamily[700], fontSize: 15 }}>Média diária de macronutrientes</DSText>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {macros.map((m) => (
                <View key={m.label} style={{ flex: 1, minWidth: 0 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <View style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: m.color }} />
                    <DSText numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={{ fontFamily: fontFamily[600], fontSize: 12, color: c.text.secondary, flexShrink: 1 }}>
                      {m.label}
                    </DSText>
                  </View>
                  <DSText numeric style={{ fontFamily: fontFamily[800], fontSize: 18, marginTop: 4 }}>
                    {m.value == null ? '—' : `${formatNumber(Math.round(m.value))} g`}
                  </DSText>
                </View>
              ))}
            </View>
            <DSText variant="caption" tone="tertiary">
              {`Refeições registradas em ${daysLogged} dos últimos ${WEEKS * 7} dias. As médias contam só os dias com o valor informado.`}
            </DSText>
          </View>
        </>
      ) : null}
    </DSScreen>
  );
}

/** Barras das semanas (protótipo, "Sessões por semana"): 8 colunas, valor em cima, a atual em `brand.primary`. */
function WeekBars({ values, format, unit }: { values: number[]; format: (n: number) => string; unit: string }) {
  const { c } = useDS();
  const max = Math.max(1, ...values);
  const labels = weekLabels(values.length);
  return (
    <View
      accessible
      accessibilityLabel={values.map((v, i) => `${labels[i] === 'atual' ? 'semana atual' : `semana ${i + 1}`}: ${format(v)} ${unit}`).join(', ')}
      style={{ flexDirection: 'row', gap: 8, height: 130, alignItems: 'flex-end' }}>
      {values.map((v, i) => {
        const current = i === values.length - 1;
        return (
          <View key={i} style={{ flex: 1, minWidth: 0, height: '100%', alignItems: 'center', gap: 6 }}>
            <View style={{ flex: 1, width: '100%', justifyContent: 'flex-end', alignItems: 'center', gap: 6 }}>
              <DSText numeric numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} style={{ fontFamily: fontFamily[800], fontSize: 11, color: c.text.secondary }}>
                {format(v)}
              </DSText>
              <View style={{ width: '100%', height: `${(v / max) * 80}%`, minHeight: 6, borderRadius: 8, backgroundColor: current ? c.brand.primary : c.surface.elevated }} />
            </View>
            <DSText style={{ fontFamily: fontFamily[700], fontSize: 10, color: c.text.tertiary }}>{labels[i]}</DSText>
          </View>
        );
      })}
    </View>
  );
}
