import { useState, type ReactNode } from 'react';
import { View } from 'react-native';

import { RecoveryCard } from '@/features/recovery';
import { localDate } from '@/lib/format';
import { DSScreen, DSText, ds, Icon, Press, useDS, useWideLayout } from '@/ui/inoveo';

import { BodyPlates, DaySummary, DayWorkout, MealList } from '../components/diary-parts';
import { DiaryWide } from '../components/diary-wide';
import { dayHeading } from '../model/day';

/**
 * Diário (Instrumento, ADR 0005 do app): um dia por vez, sem dias futuros (RN-NU-02, RN-RC-01). O resumo do dia em
 * numerais leves sem placa, refeições em linhas, sono e peso em duas placas, o treino do dia e o registro de
 * recuperação. Em tela larga (web), o mesmo dia em `DiaryWide`.
 */
export function DiaryScreen({ switcher }: { switcher?: ReactNode } = {}) {
  const { c } = useDS();
  const wide = useWideLayout();
  const [offset, setOffset] = useState(0);
  const date = localDate(offset);
  const isToday = offset === 0;
  const heading = dayHeading(offset, date);
  if (wide) return <DiaryWide switcher={switcher} date={date} isToday={isToday} heading={heading} onMove={(days) => setOffset((o) => Math.min(0, o + days))} onToday={() => setOffset(0)} />;

  const arrow = (label: string, icon: 'chevron-left' | 'chevron-right', onPress: () => void, disabled = false) => (
    <Press
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', opacity: disabled ? 0.3 : 1 }}>
      <Icon name={icon} size={24} color={c.text.primary} />
    </Press>
  );

  return (
    <DSScreen padding={ds.layout.screenMargin} gap={ds.layout.sectionGap}>
      <View style={{ gap: ds.layout.groupGap }}>
        <DSText accessibilityRole="header" variant="pageTitle" style={{ paddingVertical: ds.spacing.xs }}>
          Diário
        </DSText>
        {switcher}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: ds.spacing.sm }}>
          {arrow('Dia anterior', 'chevron-left', () => setOffset((o) => o - 1))}
          <View style={{ alignItems: 'center', gap: 2 }} accessible accessibilityRole="header" accessibilityLabel={`${heading.title}, ${heading.subtitle}`}>
            <DSText variant="greeting">{heading.title}</DSText>
            <DSText variant="label" tone="secondary">
              {heading.subtitle}
            </DSText>
          </View>
          {arrow('Próximo dia', 'chevron-right', () => setOffset((o) => o + 1), isToday)}
        </View>
      </View>
      <DaySummary date={date} />
      <MealList date={date} />
      <View>
        <BodyPlates date={date} />
        <View style={{ height: ds.spacing.lg }} />
        <DayWorkout date={date} isToday={isToday} />
      </View>
      <RecoveryCard key={date} date={date} />
    </DSScreen>
  );
}
