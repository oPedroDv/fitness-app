import { useState, type ReactNode } from 'react';
import { View } from 'react-native';

import { DayTotalCard, MealsSection } from '@/features/nutrition';
import { RecoveryCard } from '@/features/recovery';
import { formatDate, localDate } from '@/lib/format';
import { DSScreen, DSText, ds, Icon, Press, useDS } from '@/ui/inoveo';
import { radius } from '@/ui/inoveo/tokens';

function dayTitle(offset: number, date: string): string {
  if (offset === 0) return 'Hoje';
  if (offset === -1) return 'Ontem';
  const weekday = new Date(`${date}T12:00:00`).toLocaleDateString('pt-BR', { weekday: 'long' });
  return weekday.charAt(0).toUpperCase() + weekday.slice(1);
}

/**
 * Aba Diário (protótipo): alimentação e recuperação de um dia; sem dias futuros (RN-NU-02, RN-RC-01). O total do dia é
 * o card de destaque; refeições e recuperação são seções (ADR 0004 do app).
 */
export function DiaryScreen({ switcher }: { switcher?: ReactNode } = {}) {
  const { c } = useDS();
  const [offset, setOffset] = useState(0);
  const date = localDate(offset);
  const isToday = offset === 0;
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
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            backgroundColor: c.layer.card,
            boxShadow: c.layer.shadow || undefined,
            borderRadius: radius.pill,
            padding: ds.spacing.xs,
          }}>
          {arrow('Dia anterior', 'chevron-left', () => setOffset((o) => o - 1))}
          <View style={{ alignItems: 'center' }} accessible accessibilityRole="header" accessibilityLabel={`${dayTitle(offset, date)}, ${formatDate(date)}`}>
            <DSText variant="cardTitle">{dayTitle(offset, date)}</DSText>
            <DSText variant="meta" numeric>
              {formatDate(date)}
            </DSText>
          </View>
          {arrow('Próximo dia', 'chevron-right', () => setOffset((o) => o + 1), isToday)}
        </View>
        <DayTotalCard date={date} />
      </View>
      <MealsSection date={date} />
      <RecoveryCard key={date} date={date} />
    </DSScreen>
  );
}
