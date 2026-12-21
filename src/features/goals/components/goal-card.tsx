import { router } from 'expo-router';
import { View } from 'react-native';

import type { Goal } from '@/api/types';
import { formatDate, formatNumber, formatValue } from '@/lib/format';
import { BladeProgress, cardSurface, DSText, ds, Icon, Press, useDS } from '@/ui/inoveo';

import { useGoalProgress } from '../api';
import { GOAL_STATUS, GOAL_TYPE, goalNote, goalPercent } from '../model/goal';

/**
 * Objetivo (Progresso, Instrumento). Ativo: título e prazo, o valor atual em numeral leve "de" o alvo, a barra em
 * Lâmina e quanto falta; os valores vêm das medições (UC-PG-04, ADR 0014). Encerrado: ícone do status, título e data. Card sem borda (ADR 0004 do app).
 */
export function GoalCard({ goal, static: still }: { goal: Goal; static?: boolean }) {
  const { c } = useDS();
  const progress = useGoalProgress(goal.id!, !!goal.target);
  const p = progress.data;
  const closed = goal.status !== 'ACTIVE';
  const percent = goalPercent(p);
  const unit = p?.unit ?? goal.target?.unit;
  const open = still ? undefined : () => router.push(`/goal/edit?id=${goal.id}`);
  const box = { ...cardSurface(c), padding: ds.layout.cardPadding };

  if (closed) {
    const done = goal.status === 'COMPLETED';
    return (
      <Press
        onPress={open}
        disabled={!open}
        pressedScale={1}
        accessibilityRole={open ? 'button' : undefined}
        accessibilityLabel={`Objetivo ${goal.title}, ${GOAL_STATUS[goal.status!].toLowerCase()}`}
        style={[box, { flexDirection: 'row', alignItems: 'center', gap: 12 }]}>
        <Icon name={done ? 'check-circle' : 'do-not-disturb-on'} size={26} color={done ? c.brand.primary : c.text.secondary} />
        <View style={{ flex: 1, minWidth: 0 }}>
          <DSText variant="text">{goal.title}</DSText>
          <DSText variant="meta" style={{ marginTop: 2 }}>
            {`${GOAL_STATUS[goal.status!]}${goal.closedAt ? ` em ${formatDate(goal.closedAt)}` : ''}`}
          </DSText>
        </View>
      </Press>
    );
  }

  const note = goalNote(p);
  const fallback = goal.target
    ? progress.isPending
      ? ''
      : `Alvo ${formatValue(goal.target.targetValue, unit)} · sem medições desde a criação`
    : GOAL_TYPE[goal.type!];

  return (
    <Press
      onPress={open}
      disabled={!open}
      pressedScale={1}
      accessibilityRole={open ? 'button' : undefined}
      accessibilityLabel={[
        `Objetivo ${goal.title}`,
        goal.deadline ? `até ${formatDayMonth(goal.deadline)}` : undefined,
        p?.hasData ? `${formatValue(p.current?.value, unit)} de ${formatValue(goal.target?.targetValue, unit)}` : undefined,
        note ?? undefined,
      ]
        .filter(Boolean)
        .join(', ')}
      style={[box, { gap: 12 }]}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 12 }}>
        <DSText variant="cardTitle" style={{ flex: 1 }}>
          {goal.title}
        </DSText>
        {goal.deadline ? (
          <DSText variant="meta" numberOfLines={1} style={{ flexShrink: 0 }}>
            {`até ${formatDayMonth(goal.deadline)}`}
          </DSText>
        ) : null}
      </View>
      {p?.hasData && goal.target ? (
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 5 }}>
          <DSText variant="numberLarge" numeric>
            {formatNumber(p.current?.value)}
          </DSText>
          {unit ? (
            <DSText variant="label" tone="secondary">
              {unit}
            </DSText>
          ) : null}
          <DSText variant="label" tone="secondary" numeric style={{ marginLeft: 8 }}>
            {`de ${formatValue(goal.target.targetValue, unit)}`}
          </DSText>
        </View>
      ) : null}
      {percent !== undefined ? <BladeProgress value={percent} max={100} height={10} accessibilityLabel={`${Math.round(percent)}% do caminho até o alvo`} /> : null}
      {note || fallback ? <DSText variant="meta" numeric>{note ?? fallback}</DSText> : null}
    </Press>
  );
}

const dayMonth = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long' });
/** Prazo como no protótipo: "1 de março". */
function formatDayMonth(iso: string): string {
  return dayMonth.format(iso.length === 10 ? new Date(`${iso}T12:00:00`) : new Date(iso));
}
