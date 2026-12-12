import { router } from 'expo-router';
import { View } from 'react-native';

import { formatNumber, formatTime } from '@/lib/format';
import { DSText, PillButton, Press, RadialTint, useDS } from '@/ui/inoveo';
import { fontFamily } from '@/ui/inoveo/tokens';

import { useDailyMeals } from '../api';
import { MEAL_TYPE } from '../model/meal';

/**
 * UC-NU-02/03 no protótipo (Diário): total do dia com a barra de macros e a lista de refeições. Só soma o que foi
 * informado, sem metas (RN-NU-03, decisão da fase 0).
 */
export function MealsSection({ date }: { date: string }) {
  const { c } = useDS();
  const daily = useDailyMeals(date);
  const d = daily.data;
  const meals = d?.meals ?? [];
  const macros = [
    { label: 'Proteínas', total: d?.proteinGrams?.total ?? 0, color: c.brand.primary },
    { label: 'Carboidratos', total: d?.carbohydrateGrams?.total ?? 0, color: c.data.hydration },
    { label: 'Gorduras', total: d?.fatGrams?.total ?? 0, color: c.text.secondary },
  ];
  const grams = macros.reduce((sum, m) => sum + m.total, 0);
  const withoutKcal = d?.energyKcal?.mealsWithoutValue ?? 0;
  const add = () => router.push(`/meal/edit?date=${date}`);

  return (
    <>
      <View style={{ backgroundColor: c.surface.primary, borderWidth: 1, borderColor: c.border.subtle, borderRadius: 24, padding: 20, gap: 16, overflow: 'hidden' }}>
        <RadialTint id="dayTint" />
        <View>
          <DSText tone="secondary" style={{ fontFamily: fontFamily[600], fontSize: 14 }}>Total do dia</DSText>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6, marginTop: 2 }}>
            <DSText numeric style={{ fontFamily: fontFamily[800], fontSize: 42, letterSpacing: -1.26, lineHeight: 48 }}>
              {d?.energyKcal?.total != null ? formatNumber(d.energyKcal.total) : '—'}
            </DSText>
            <DSText tone="secondary" style={{ fontFamily: fontFamily[700], fontSize: 16 }}>kcal</DSText>
          </View>
          {withoutKcal ? (
            <DSText tone="secondary" style={{ fontSize: 13, marginTop: 2 }}>
              {withoutKcal === 1 ? '1 refeição sem calorias informadas' : `${withoutKcal} refeições sem calorias informadas`}
            </DSText>
          ) : null}
        </View>
        <View
          accessible
          accessibilityLabel={macros.map((m) => `${m.label} ${formatNumber(m.total)} gramas`).join(', ')}
          style={{ flexDirection: 'row', height: 10, borderRadius: 5, overflow: 'hidden', gap: grams ? 3 : 0, backgroundColor: c.surface.elevated }}>
          {grams ? macros.map((m) => (m.total ? <View key={m.label} style={{ flex: m.total, backgroundColor: m.color }} /> : null)) : null}
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {macros.map((m) => (
            <View key={m.label} style={{ flex: 1, minWidth: 0 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <View style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: m.color }} />
                <DSText numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={{ fontFamily: fontFamily[600], fontSize: 12, color: c.text.secondary, flexShrink: 1 }}>{m.label}</DSText>
              </View>
              <DSText numeric style={{ fontFamily: fontFamily[800], fontSize: 18, marginTop: 4 }}>{`${formatNumber(m.total)} g`}</DSText>
            </View>
          ))}
        </View>
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 6 }}>
        <DSText accessibilityRole="header" style={{ fontFamily: fontFamily[800], fontSize: 19 }}>Refeições</DSText>
        <PillButton title="Registrar" accessibilityLabel="Registrar refeição" onPress={add} />
      </View>
      {daily.error ? <DSText variant="caption" tone="error">{daily.error.message}</DSText> : null}
      {daily.isSuccess && meals.length === 0 ? (
        <Press
          onPress={add}
          pressedScale={1}
          accessibilityRole="button"
          accessibilityLabel="Nenhuma refeição neste dia. Toque para registrar."
          style={{ padding: 28, borderWidth: 1, borderStyle: 'dashed', borderColor: c.border.subtle, borderRadius: 20 }}>
          <DSText tone="secondary" style={{ fontSize: 14, textAlign: 'center' }}>Nenhuma refeição neste dia. Toque para registrar.</DSText>
        </Press>
      ) : null}
      {meals.length ? (
        <View style={{ backgroundColor: c.surface.primary, borderWidth: 1, borderColor: c.border.subtle, borderRadius: 22, overflow: 'hidden' }}>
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
                gap: 12,
                paddingVertical: 14,
                paddingHorizontal: 16,
                borderBottomWidth: i < meals.length - 1 ? 1 : 0,
                borderBottomColor: c.border.subtle,
              }}>
              <DSText numeric style={{ width: 52, fontFamily: fontFamily[700], fontSize: 13, color: c.text.secondary }}>
                {formatTime(meal.eatenAt)}
              </DSText>
              <View style={{ flex: 1, minWidth: 0 }}>
                <DSText style={{ fontFamily: fontFamily[700], fontSize: 15 }}>{MEAL_TYPE[meal.type!]}</DSText>
                <DSText numberOfLines={1} style={{ fontSize: 12, color: c.text.tertiary, marginTop: 2 }}>{meal.description}</DSText>
              </View>
              {meal.energyKcal != null ? (
                <DSText numeric style={{ fontFamily: fontFamily[800], fontSize: 14 }}>{`${formatNumber(meal.energyKcal)} kcal`}</DSText>
              ) : null}
            </Press>
          ))}
        </View>
      ) : null}
    </>
  );
}
