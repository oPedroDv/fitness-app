import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { MealsSection } from '@/features/nutrition';
import { RecoveryCard } from '@/features/recovery';
import { formatDate, localDate } from '@/lib/format';
import { Muted, radius, Screen, T, useColors } from '@/ui';

function dayTitle(offset: number, date: string): string {
  if (offset === 0) return 'Hoje';
  if (offset === -1) return 'Ontem';
  const weekday = new Date(`${date}T12:00:00`).toLocaleDateString('pt-BR', { weekday: 'long' });
  return weekday.charAt(0).toUpperCase() + weekday.slice(1);
}

/** Aba Diário: alimentação e recuperação de um dia; sem dias futuros (RN-NU-02, RN-RC-01). */
export function DiaryScreen() {
  const c = useColors();
  const [offset, setOffset] = useState(0);
  const date = localDate(offset);
  const isToday = offset === 0;
  const arrow = (label: string, glyph: string, onPress: () => void, disabled = false) => (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      style={{
        width: 48,
        height: 48,
        borderRadius: radius.control,
        borderWidth: 1,
        borderColor: c.line,
        backgroundColor: c.surface,
        alignItems: 'center',
        justifyContent: 'center',
        opacity: disabled ? 0.35 : 1,
      }}>
      <T size={22} weight="bold">{glyph}</T>
    </Pressable>
  );

  return (
    <Screen>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        {arrow('Dia anterior', '‹', () => setOffset((o) => o - 1))}
        <View style={{ flex: 1, alignItems: 'center' }}>
          <T variant="h1" size={26} accessibilityRole="header">{dayTitle(offset, date)}</T>
          <Muted size={14}>{formatDate(date)}</Muted>
        </View>
        {arrow('Próximo dia', '›', () => setOffset((o) => o + 1), isToday)}
      </View>
      <MealsSection date={date} />
      <RecoveryCard key={date} date={date} />
    </Screen>
  );
}
