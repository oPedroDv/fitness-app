import { router } from 'expo-router';
import { View } from 'react-native';

import { formatNumber, formatTime } from '@/lib/format';
import { Card, Empty, Eyebrow, FieldError, ListRow, Muted, Section, T } from '@/ui';

import { useDailyMeals } from '../api';
import { MEAL_TYPE } from '../model/meal';

/** UC-NU-02/03: soma do que foi informado no dia (sem metas — RN-NU-03) e lista de refeições. */
export function MealsSection({ date }: { date: string }) {
  const daily = useDailyMeals(date);
  const d = daily.data;
  const meals = d?.meals ?? [];
  const macros = [
    { label: 'Proteínas', total: d?.proteinGrams },
    { label: 'Carboidratos', total: d?.carbohydrateGrams },
    { label: 'Gorduras', total: d?.fatGrams },
  ];
  const withoutKcal = d?.energyKcal?.mealsWithoutValue ?? 0;

  return (
    <>
      <Card gap={10}>
        <Eyebrow>Total informado</Eyebrow>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
          <T variant="total" numeric>{d?.energyKcal?.total != null ? formatNumber(d.energyKcal.total) : '—'}</T>
          <T variant="h2" size={18} color="muted">kcal</T>
        </View>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          {macros.map(({ label, total }) => (
            <View key={label} style={{ flex: 1 }}>
              <T variant="small" color="muted">{label}</T>
              <T weight="bold" numeric>{total?.total != null ? `${formatNumber(total.total)} g` : '—'}</T>
            </View>
          ))}
        </View>
        {withoutKcal ? (
          <Muted size={13}>
            {withoutKcal} {withoutKcal === 1 ? 'refeição sem calorias informadas' : 'refeições sem calorias informadas'}.
          </Muted>
        ) : null}
      </Card>

      <Section title="Refeições" action="+ Adicionar" onAction={() => router.push(`/meal/edit?date=${date}`)} gap={0}>
        <FieldError message={daily.error?.message} />
        {daily.isSuccess && meals.length === 0 ? <Empty>Nenhuma refeição registrada neste dia.</Empty> : null}
        {meals.map((meal) => (
          <ListRow key={meal.id} onPress={() => router.push(`/meal/edit?id=${meal.id}`)} label={`Editar ${MEAL_TYPE[meal.type!]} das ${formatTime(meal.eatenAt)}`}>
            <View style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
              <View style={{ flex: 1, gap: 2 }}>
                <Eyebrow>{MEAL_TYPE[meal.type!]} · {formatTime(meal.eatenAt)}</Eyebrow>
                <T variant="bodySm" numberOfLines={2}>{meal.description}</T>
              </View>
              {meal.energyKcal != null ? <T weight="bold" size={15} numeric>{formatNumber(meal.energyKcal)} kcal</T> : null}
            </View>
          </ListRow>
        ))}
      </Section>
    </>
  );
}
