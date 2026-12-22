import { router } from 'expo-router';
import { View } from 'react-native';

import { MEAL_TYPE, useDailyMeals } from '@/features/nutrition';
import { useMeasurementsOn } from '@/features/progress';
import { useRecoveryOf } from '@/features/recovery';
import { useSessionsOn } from '@/features/training';
import { formatNumber, formatTime } from '@/lib/format';
import { cardSurface, DSText, ds, EmptyState, Icon, Press, SecondaryButton, useDS } from '@/ui/inoveo';
import { radius } from '@/ui/inoveo/tokens';

import { macrosLine, sleepParts } from '../model/day';

/** Resumo do dia sem placa: kcal consumidas, proteína e refeições, separados por fio (ADR 0005 do app). */
export function DaySummary({ date }: { date: string }) {
  const { c } = useDS();
  const d = useDailyMeals(date).data;
  const count = d?.meals?.length ?? 0;
  const withoutKcal = d?.energyKcal?.mealsWithoutValue ?? 0;
  const cells = [
    { value: d?.energyKcal?.total != null ? formatNumber(Math.round(d.energyKcal.total)) : '—', unit: 'kcal', label: 'Consumidas', flex: 1.5 },
    { value: d?.proteinGrams?.total != null ? formatNumber(Math.round(d.proteinGrams.total)) : '—', unit: 'g', label: 'Proteína', flex: 1 },
    { value: String(count), unit: '', label: count === 1 ? 'Refeição' : 'Refeições', flex: 1 },
  ];
  return (
    <View style={{ gap: ds.spacing.sm }}>
      <View style={{ flexDirection: 'row', marginHorizontal: -12 }}>
        {cells.map((cell, i) => (
          <View
            key={cell.label}
            accessible
            accessibilityLabel={`${cell.label}: ${cell.value} ${cell.unit}`.trim()}
            style={{ flex: cell.flex, paddingHorizontal: 12, gap: 6, borderLeftWidth: i > 0 ? 1 : 0, borderLeftColor: c.border.subtle }}>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 3 }}>
              <DSText variant="indicatorSmall" numeric>
                {cell.value}
              </DSText>
              {cell.unit ? <DSText variant="unit" tone="secondary">{cell.unit}</DSText> : null}
            </View>
            <DSText variant="meta">{cell.label}</DSText>
          </View>
        ))}
      </View>
      {withoutKcal ? (
        <DSText variant="meta">{withoutKcal === 1 ? '1 refeição sem calorias informadas.' : `${withoutKcal} refeições sem calorias informadas.`}</DSText>
      ) : null}
    </View>
  );
}

/** Refeições do dia em linhas sem cartão: horário, o que comeu, macros informados e kcal (UC-NU-03). */
export function MealList({ date }: { date: string }) {
  const { c } = useDS();
  const daily = useDailyMeals(date);
  const meals = daily.data?.meals ?? [];
  const add = () => router.push(`/meal/edit?date=${date}`);
  return (
    <View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 6 }}>
        <DSText variant="sectionTitle" accessibilityRole="header">
          Refeições
        </DSText>
        <Press
          onPress={add}
          accessibilityRole="button"
          accessibilityLabel="Adicionar refeição"
          style={{ height: 40, paddingHorizontal: 16, borderRadius: radius.pill, backgroundColor: c.text.primary, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Icon name="add" size={16} color={c.background.primary} />
          <DSText variant="labelStrong" style={{ color: c.background.primary }}>
            Adicionar
          </DSText>
        </Press>
      </View>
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
          <SecondaryButton title="Adicionar refeição" icon="add" onPress={add} />
        </EmptyState>
      ) : null}
      {meals.map((meal) => {
        const type = MEAL_TYPE[meal.type!];
        const macros = macrosLine(meal);
        // Mock "Diário": a segunda linha traz só os macros; sem macros, o tipo (quando a descrição é o título).
        const sub = macros ?? (meal.description ? type : null);
        return (
          <Press
            key={meal.id}
            onPress={() => router.push(`/meal/edit?id=${meal.id}`)}
            pressedScale={1}
            accessibilityRole="button"
            accessibilityLabel={`Editar ${type} das ${formatTime(meal.eatenAt)}`}
            style={{ flexDirection: 'row', gap: 14, paddingVertical: ds.layout.rowPaddingV, borderBottomWidth: 1, borderBottomColor: c.border.subtle }}>
            <DSText variant="meta" numeric style={{ width: 44, lineHeight: 22 }}>
              {formatTime(meal.eatenAt)}
            </DSText>
            <View style={{ flex: 1, minWidth: 0, gap: 3 }}>
              <DSText variant="value" numberOfLines={2}>
                {meal.description || type}
              </DSText>
              {sub ? (
                <DSText variant="meta" numeric>
                  {sub}
                </DSText>
              ) : null}
            </View>
            {meal.energyKcal != null ? (
              <DSText variant="unit" tone="primary" numeric style={{ lineHeight: 22 }}>
                {formatNumber(meal.energyKcal)}
              </DSText>
            ) : null}
          </Press>
        );
      })}
    </View>
  );
}

/** Duas placas do corpo no dia: sono (do registro de recuperação) e peso (medição do dia). */
export function BodyPlates({ date }: { date: string }) {
  const { c } = useDS();
  const recovery = useRecoveryOf(date).data;
  const weight = useMeasurementsOn('BODY_WEIGHT', date).data?.[0];
  const sleep = sleepParts(recovery?.sleepHours ?? undefined);
  const plate = { ...cardSurface(c), flex: 1, padding: ds.spacing.lg, gap: ds.spacing.sm } as const;
  const numeral = (parts: [string, string][]) =>
    parts.length ? (
      <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 2 }}>
        {parts.map(([v, u], i) => (
          <View key={u} style={{ flexDirection: 'row', alignItems: 'baseline', gap: 2, marginLeft: i ? 4 : 0 }}>
            <DSText variant="numberMedium" numeric>
              {v}
            </DSText>
            <DSText variant="label" tone="secondary">
              {u}
            </DSText>
          </View>
        ))}
      </View>
    ) : (
      <DSText variant="numberMedium" tone="secondary">
        —
      </DSText>
    );
  return (
    <View style={{ flexDirection: 'row', gap: 10 }}>
      <View style={plate} accessible accessibilityLabel={`Sono: ${sleep.length ? sleep.map(([v, u]) => `${v} ${u}`).join(' ') : 'sem registro'}`}>
        <DSText variant="labelStrong">Sono</DSText>
        {numeral(sleep)}
        <DSText variant="meta">{sleep.length ? 'Registrado no dia' : 'Registre abaixo'}</DSText>
      </View>
      <Press
        onPress={() => router.setParams({ view: 'progress' })}
        pressedScale={1}
        accessibilityRole="button"
        accessibilityLabel={`Peso: ${weight ? `${formatNumber(weight.value)} ${weight.unit ?? 'kg'}, às ${formatTime(weight.measuredAt)}` : 'sem registro neste dia'}. Abrir Progresso`}
        style={plate}>
        <DSText variant="labelStrong">Peso</DSText>
        {numeral(weight ? [[formatNumber(weight.value), weight.unit ?? 'kg']] : [])}
        <DSText variant="meta" numeric>
          {weight ? `Registrado às ${formatTime(weight.measuredAt)}` : 'Sem registro'}
        </DSText>
      </Press>
    </View>
  );
}

/** Linha "Treino do dia": a sessão do dia (abre o resumo) ou o convite para a aba Treinos. */
export function DayWorkout({ date, isToday }: { date: string; isToday: boolean }) {
  const { c } = useDS();
  const sessions = useSessionsOn(date).data?.items ?? [];
  const first = sessions[0];
  const minutes = first?.durationSeconds != null ? Math.round(first.durationSeconds / 60) : null;
  const sub = first
    ? [first.workoutName ?? 'Treino livre', minutes != null ? `${minutes} min` : null, sessions.length > 1 ? `+${sessions.length - 1}` : null].filter(Boolean).join(' · ')
    : isToday
      ? 'Nenhum treino registrado ainda'
      : 'Nenhum treino neste dia';
  return (
    <Press
      onPress={() => (first ? router.push(`/session/${first.id}`) : router.setParams({ view: 'training' }))}
      pressedScale={1}
      accessibilityRole="button"
      accessibilityLabel={`Treino do dia: ${sub}`}
      style={{ flexDirection: 'row', alignItems: 'center', gap: ds.spacing.md, paddingVertical: ds.spacing.lg, borderTopWidth: 1, borderTopColor: c.border.subtle }}>
      <View style={{ flex: 1, gap: 2 }}>
        <DSText variant="value">Treino do dia</DSText>
        <DSText variant="meta">{sub}</DSText>
      </View>
      <Icon name="chevron-right" size={20} color={c.text.secondary} />
    </Press>
  );
}
