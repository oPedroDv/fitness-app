import { router } from 'expo-router';
import { View } from 'react-native';

import { formatNumber, formatTime } from '@/lib/format';
import { Card, DSText, ds, EmptyState, Icon, PillButton, Press, SecondaryButton, Section, useDS } from '@/ui/inoveo';

import { useDailyMeals } from '../api';
import { MEAL_TYPE } from '../model/meal';

/**
 * UC-NU-02 no protótipo (Diário): total do dia com a barra de macros, no card de destaque (ADR 0004 do app). Só soma o
 * que foi informado, sem metas (RN-NU-03, decisão da fase 0).
 */
export function DayTotalCard({ date }: { date: string }) {
  const { c } = useDS();
  const daily = useDailyMeals(date);
  const d = daily.data;
  const macros = [
    { label: 'Proteínas', total: d?.proteinGrams?.total ?? 0, color: c.brand.primary },
    { label: 'Carboidratos', total: d?.carbohydrateGrams?.total ?? 0, color: c.data.hydration },
    { label: 'Gorduras', total: d?.fatGrams?.total ?? 0, color: c.data.achievement },
  ];
  const grams = macros.reduce((sum, m) => sum + m.total, 0);
  const withoutKcal = d?.energyKcal?.mealsWithoutValue ?? 0;

  return (
    <Card level="hero" style={{ gap: ds.spacing.lg }}>
      <View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Icon name="local-fire-department" size={16} color={c.data.energy} />
          <DSText variant="overline">Total do dia</DSText>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6, marginTop: ds.spacing.xs }}>
          <DSText variant="numberLarge" numeric>
            {d?.energyKcal?.total != null ? formatNumber(d.energyKcal.total) : '—'}
          </DSText>
          <DSText variant="cardTitle" tone="secondary">
            kcal
          </DSText>
        </View>
        {withoutKcal ? (
          <DSText variant="meta" style={{ marginTop: 2 }}>
            {withoutKcal === 1 ? '1 refeição sem calorias informadas' : `${withoutKcal} refeições sem calorias informadas`}
          </DSText>
        ) : null}
      </View>
      <View
        accessible
        accessibilityLabel={macros.map((m) => `${m.label} ${formatNumber(m.total)} gramas`).join(', ')}
        style={{ flexDirection: 'row', height: 10, borderRadius: 5, overflow: 'hidden', gap: grams ? 3 : 0, backgroundColor: c.layer.raised }}>
        {grams ? macros.map((m) => (m.total ? <View key={m.label} style={{ flex: m.total, backgroundColor: m.color }} /> : null)) : null}
      </View>
      <View style={{ flexDirection: 'row', gap: ds.spacing.sm }}>
        {macros.map((m) => (
          <View key={m.label} style={{ flex: 1, minWidth: 0 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <View style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: m.color }} />
              <DSText variant="meta" numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={{ flexShrink: 1 }}>
                {m.label}
              </DSText>
            </View>
            <DSText variant="cardTitle" numeric style={{ marginTop: ds.spacing.xs }}>{`${formatNumber(m.total)} g`}</DSText>
          </View>
        ))}
      </View>
    </Card>
  );
}

/** UC-NU-03 no protótipo (Diário): as refeições do dia, em lista; o vazio convida a registrar a primeira. */
export function MealsSection({ date }: { date: string }) {
  const { c } = useDS();
  const daily = useDailyMeals(date);
  const meals = daily.data?.meals ?? [];
  const add = () => router.push(`/meal/edit?date=${date}`);

  return (
    <Section title="Refeições" accessory={<PillButton title="Registrar" accessibilityLabel="Registrar refeição" onPress={add} />}>
      {daily.error ? (
        <DSText variant="meta" tone="error">
          {daily.error.message}
        </DSText>
      ) : null}
      {daily.isSuccess && meals.length === 0 ? (
        <EmptyState
          icon="restaurant"
          iconColor={c.data.energy}
          title="Nenhuma refeição neste dia"
          message="Registre o que comeu, com ou sem calorias. O total do dia soma só o que você informar.">
          <SecondaryButton title="Registrar refeição" icon="add" onPress={add} />
        </EmptyState>
      ) : null}
      {meals.length ? (
        <Card level="list">
          {meals.map((meal, i) => (
            <Press
              key={meal.id}
              onPress={() => router.push(`/meal/edit?id=${meal.id}`)}
              pressedScale={1}
              accessibilityRole="button"
              accessibilityLabel={`Editar ${MEAL_TYPE[meal.type!]} das ${formatTime(meal.eatenAt)}`}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: ds.spacing.md,
                minHeight: 56,
                paddingVertical: ds.layout.rowPaddingV,
                paddingHorizontal: ds.layout.rowPaddingH,
                borderTopWidth: i > 0 ? 1 : 0,
                borderTopColor: c.border.subtle,
              }}>
              <DSText variant="meta" numeric style={{ width: 52 }}>
                {formatTime(meal.eatenAt)}
              </DSText>
              <View style={{ flex: 1, minWidth: 0 }}>
                <DSText variant="text">{MEAL_TYPE[meal.type!]}</DSText>
                {meal.description ? (
                  <DSText variant="meta" numberOfLines={1} style={{ marginTop: 2 }}>
                    {meal.description}
                  </DSText>
                ) : null}
              </View>
              {meal.energyKcal != null ? (
                <DSText variant="text" numeric>{`${formatNumber(meal.energyKcal)} kcal`}</DSText>
              ) : null}
            </Press>
          ))}
        </Card>
      ) : null}
    </Section>
  );
}
