import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { View } from 'react-native';

import { MEAL_TYPE, useDailyMeals } from '@/features/nutrition';
import { useMeasurementsOn } from '@/features/progress';
import { RecoveryCard } from '@/features/recovery';
import { useSessionsOn } from '@/features/training';
import { formatNumber, formatTime } from '@/lib/format';
import { useNow } from '@/lib/use-now';
import { DataTable, DSScreen, DSText, ds, EmptyState, Icon, Press, SecondaryButton, useDS, WideHeader } from '@/ui/inoveo';

import { type DayEvent, hourOf, placeEvents, rulerStart } from '../model/ruler';
import { DayWorkout } from './diary-parts';

const { fixed, blade } = ds;

/**
 * Diário em tela larga (web; mock "Diário" da página Versão web do canvas): a régua do dia com o que foi registrado na
 * hora em que aconteceu, o resumo em numerais, as refeições em tabela e a recuperação ao lado.
 */
export function DiaryWide({
  switcher,
  date,
  isToday,
  heading,
  onMove,
  onToday,
}: {
  switcher?: ReactNode;
  date: string;
  isToday: boolean;
  heading: { title: string; subtitle: string };
  onMove: (days: number) => void;
  onToday: () => void;
}) {
  const { c } = useDS();
  const arrow = (label: string, icon: 'chevron-left' | 'chevron-right', onPress: () => void, disabled = false) => (
    <Press
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      style={{ width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: c.layer.raised, opacity: disabled ? 0.4 : 1 }}>
      <Icon name={icon} size={24} color={c.text.primary} />
    </Press>
  );
  return (
    <DSScreen padding={ds.wide.margin} gap={44} bottomInset={72} maxWidth={ds.wide.content}>
      <WideHeader
        title={
          <View accessible accessibilityRole="header" accessibilityLabel={`${heading.title}, ${heading.subtitle}`} style={{ gap: 2 }}>
            <DSText variant="pageTitle" numberOfLines={1}>
              {heading.title}
            </DSText>
            <DSText variant="label" tone="secondary">
              {heading.subtitle}
            </DSText>
          </View>
        }
        center={switcher}
        right={
          <>
            {isToday ? null : <SecondaryButton title="Hoje" accessibilityLabel="Voltar para hoje" onPress={onToday} />}
            {arrow('Dia anterior', 'chevron-left', () => onMove(-1))}
            {arrow('Próximo dia', 'chevron-right', () => onMove(1), isToday)}
          </>
        }
      />
      <DayRuler date={date} isToday={isToday} />
      <Summary date={date} />
      <View style={{ flexDirection: 'row', gap: 56, alignItems: 'flex-start' }}>
        <View style={{ flex: 1, minWidth: 0, gap: ds.spacing.xl }}>
          <Meals date={date} />
          <DayWorkout date={date} isToday={isToday} />
        </View>
        <View style={{ width: 360 }}>
          <RecoveryCard key={date} date={date} />
        </View>
      </View>
    </DSScreen>
  );
}

/** Régua de 6h a 24h com peso, refeições e treinos do dia; hoje, também o "Agora". */
function DayRuler({ date, isToday }: { date: string; isToday: boolean }) {
  const { c } = useDS();
  const [width, setWidth] = useState(0);
  const now = useNow(60_000);
  const meals = useDailyMeals(date).data?.meals ?? [];
  const weight = useMeasurementsOn('BODY_WEIGHT', date).data?.[0];
  const sessions = useSessionsOn(date).data?.items ?? [];

  const events: DayEvent[] = [
    ...(weight?.measuredAt
      ? [{ key: 'weight', kind: 'weight' as const, title: `Peso ${formatNumber(weight.value)} ${weight.unit ?? 'kg'}`, detail: formatTime(weight.measuredAt), hour: hourOf(new Date(weight.measuredAt)) }]
      : []),
    ...meals.flatMap((m) =>
      m.eatenAt
        ? [
            {
              key: `meal-${m.id}`,
              kind: 'meal' as const,
              title: MEAL_TYPE[m.type!],
              detail: [formatTime(m.eatenAt), m.energyKcal != null ? `${formatNumber(m.energyKcal)} kcal` : null].filter(Boolean).join(' · '),
              hour: hourOf(new Date(m.eatenAt)),
            },
          ]
        : [],
    ),
    ...sessions.flatMap((s) => {
      if (!s.startedAt) return [];
      const hour = hourOf(new Date(s.startedAt));
      const minutes = Math.round((s.durationSeconds ?? 0) / 60);
      return [
        {
          key: `session-${s.id}`,
          kind: 'workout' as const,
          title: s.workoutName ?? 'Treino livre',
          detail: [formatTime(s.startedAt), minutes ? `${minutes} min` : null].filter(Boolean).join(' · '),
          hour,
          until: hour + minutes / 60,
        },
      ];
    }),
    ...(isToday ? [{ key: 'now', kind: 'now' as const, title: 'Agora', detail: formatTime(new Date(now).toISOString()), hour: hourOf(new Date(now)) }] : []),
  ];
  const { items, lanes } = placeEvents(events, width || ds.wide.content, 156);
  const start = rulerStart(events);
  const line = lanes * 46 + 50;
  const quarters = (24 - start) * 4;
  const x = (hour: number) => ((hour - start) / (24 - start)) * width;
  const hours = Array.from({ length: (24 - start) / 3 + 1 }, (_, i) => start + i * 3);

  return (
    <View
      role="region"
      aria-label="Régua do dia"
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      style={{ height: line + 34 }}>
      {width ? (
        <>
          <View importantForAccessibility="no-hide-descendants" aria-hidden>
            {Array.from({ length: quarters + 1 }, (_, i) => {
              const tall = i % 12 === 0 ? 26 : i % 4 === 0 ? 14 : 8;
              return <View key={i} style={{ position: 'absolute', left: (i / quarters) * (width - 1), top: line - tall, width: 1, height: tall, backgroundColor: c.border.strong }} />;
            })}
            <View style={{ position: 'absolute', left: 0, right: 0, top: line, height: 1, backgroundColor: c.border.strong }} />
            {hours.map((h) => (
              <DSText
                key={h}
                variant="meta"
                numeric
                style={{
                  position: 'absolute',
                  top: line + 10,
                  width: 40,
                  left: h === start ? 0 : h === 24 ? width - 40 : x(h) - 20,
                  textAlign: h === start ? 'left' : h === 24 ? 'right' : 'center',
                }}>
                {`${h}h`}
              </DSText>
            ))}
            {items.map((e) => (
              <View
                key={e.key}
                style={{
                  position: 'absolute',
                  left: e.x - (e.width ? 0 : 4),
                  top: line - (e.kind === 'workout' ? 38 : 44),
                  width: Math.max(9, e.width),
                  height: e.kind === 'workout' ? 38 : 44,
                  borderRadius: 3,
                  transform: [{ skewX: blade.skew }],
                  backgroundColor: e.kind === 'now' ? fixed.pulse.fill : c.text.primary,
                }}
              />
            ))}
          </View>
          {items.map((e) => (
            <View key={e.key} accessible accessibilityLabel={`${e.title}, ${e.detail}`} style={{ position: 'absolute', left: e.labelX, top: e.lane * 46, width: 150, gap: 2 }}>
              <DSText variant="labelStrong" tone={e.kind === 'now' ? 'brand' : 'primary'} numberOfLines={1}>
                {e.title}
              </DSText>
              <DSText variant="meta" numeric numberOfLines={1}>
                {e.detail}
              </DSText>
            </View>
          ))}
        </>
      ) : null}
    </View>
  );
}

/** Calorias, macros e peso do dia em numerais leves, separados por fio. */
function Summary({ date }: { date: string }) {
  const { c } = useDS();
  const d = useDailyMeals(date).data;
  const weight = useMeasurementsOn('BODY_WEIGHT', date).data?.[0];
  const withoutKcal = d?.energyKcal?.mealsWithoutValue ?? 0;
  const whole = (v?: number | null) => (v != null ? formatNumber(Math.round(v)) : '—');
  const cells = [
    { value: whole(d?.energyKcal?.total), unit: 'kcal', label: 'Consumidas' },
    { value: whole(d?.proteinGrams?.total), unit: 'g', label: 'Proteína' },
    { value: whole(d?.carbohydrateGrams?.total), unit: 'g', label: 'Carboidratos' },
    { value: whole(d?.fatGrams?.total), unit: 'g', label: 'Gorduras' },
    { value: weight ? formatNumber(weight.value) : '—', unit: weight?.unit ?? 'kg', label: 'Peso' },
  ];
  return (
    <View style={{ gap: ds.spacing.lg }}>
      <View style={{ flexDirection: 'row' }}>
        {cells.map((cell, i) => (
          <View
            key={cell.label}
            accessible
            accessibilityLabel={`${cell.label}: ${cell.value === '—' ? 'sem registro' : `${cell.value} ${cell.unit}`}`}
            style={{ flex: i ? 1 : 1.25, minWidth: 0, gap: 8, paddingLeft: i ? 20 : 0, borderLeftWidth: i ? 1 : 0, borderLeftColor: c.border.subtle }}>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 5 }}>
              <DSText variant="numberWide" numeric>
                {cell.value}
              </DSText>
              {cell.value === '—' ? null : (
                <DSText variant="text" tone="secondary">
                  {cell.unit}
                </DSText>
              )}
            </View>
            <DSText variant="label" tone="secondary">
              {cell.label}
            </DSText>
          </View>
        ))}
      </View>
      {withoutKcal ? (
        <DSText variant="meta">{withoutKcal === 1 ? '1 refeição sem calorias informadas.' : `${withoutKcal} refeições sem calorias informadas.`}</DSText>
      ) : null}
    </View>
  );
}

/** Refeições em tabela; a linha abre a edição. */
function Meals({ date }: { date: string }) {
  const { c } = useDS();
  const daily = useDailyMeals(date);
  const meals = daily.data?.meals ?? [];
  const add = () => router.push(`/meal/edit?date=${date}`);
  const grams = (v?: number | null) => (v != null ? `${formatNumber(v)} g` : '—');
  return (
    <View style={{ gap: ds.spacing.lg }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <DSText variant="sectionTitle" accessibilityRole="header">
          Refeições
        </DSText>
        <Press
          onPress={add}
          accessibilityRole="button"
          accessibilityLabel="Adicionar refeição"
          style={{ height: 44, paddingLeft: 16, paddingRight: 20, borderRadius: 22, backgroundColor: c.text.primary, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Icon name="add" size={18} color={c.background.primary} />
          <DSText variant="labelStrong" style={{ color: c.background.primary }}>
            Adicionar refeição
          </DSText>
        </Press>
      </View>
      {daily.error ? (
        <DSText variant="meta" tone="error">
          {daily.error.message}
        </DSText>
      ) : null}
      {daily.isSuccess && !meals.length ? (
        <EmptyState
          icon="restaurant"
          iconColor={c.data.energy}
          title="Nenhuma refeição neste dia"
          message="Registre o que comeu, com ou sem calorias. O total do dia soma só o que você informar."
        />
      ) : null}
      {meals.length ? (
        <DataTable
          accessibilityLabel="Refeições do dia"
          columns={[
            { label: 'Hora', width: 48 },
            { label: 'Refeição', flex: 2.4 },
            { label: 'Proteína', align: 'right' },
            { label: 'Carbo.', align: 'right' },
            { label: 'Gordura', align: 'right' },
            { label: 'kcal', align: 'right', strong: true, flex: 0.8 },
          ]}
          rows={meals.map((meal) => {
            const type = MEAL_TYPE[meal.type!];
            return {
              key: meal.id!,
              cells: [
                formatTime(meal.eatenAt),
                <View key="meal" style={{ gap: 2, paddingVertical: 6 }}>
                  <DSText variant="value" numberOfLines={2}>
                    {meal.description || type}
                  </DSText>
                  {meal.description ? <DSText variant="meta">{type}</DSText> : null}
                </View>,
                grams(meal.proteinGrams),
                grams(meal.carbohydrateGrams),
                grams(meal.fatGrams),
                meal.energyKcal != null ? formatNumber(meal.energyKcal) : '—',
              ],
              onPress: () => router.push(`/meal/edit?id=${meal.id}`),
              accessibilityLabel: `Editar ${type} das ${formatTime(meal.eatenAt)}`,
            };
          })}
        />
      ) : null}
    </View>
  );
}
