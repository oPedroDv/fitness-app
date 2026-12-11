import { router } from 'expo-router';
import { View } from 'react-native';

import type { Goal } from '@/api/types';
import { formatDate, formatValue } from '@/lib/format';
import { DSText, Icon, LinearProgress, Press, useDS } from '@/ui/inoveo';
import { fontFamily } from '@/ui/inoveo/tokens';

import { useGoalProgress } from '../api';
import { GOAL_STATUS, GOAL_TYPE, goalPercent } from '../model/goal';

/**
 * Objetivo no protótipo (Progresso). Ativo: título, % em marca, barra e "atual · alvo" com o prazo; os valores vêm das
 * medições (UC-PG-04, ADR 0014). Encerrado: ícone do status, título e data.
 */
export function GoalCard({ goal, static: still }: { goal: Goal; static?: boolean }) {
  const { c } = useDS();
  const progress = useGoalProgress(goal.id!, !!goal.target);
  const p = progress.data;
  const closed = goal.status !== 'ACTIVE';
  const percent = goalPercent(p);
  const unit = p?.unit ?? goal.target?.unit;
  const open = still ? undefined : () => router.push(`/goal/edit?id=${goal.id}`);
  const box = {
    backgroundColor: c.surface.primary,
    borderWidth: 1,
    borderColor: c.border.subtle,
    borderRadius: 20,
    padding: 16,
  } as const;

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
          <DSText style={{ fontFamily: fontFamily[700], fontSize: 15 }}>{goal.title}</DSText>
          <DSText variant="caption" tone="secondary" style={{ marginTop: 2 }}>
            {`${GOAL_STATUS[goal.status!]}${goal.closedAt ? ` em ${formatDate(goal.closedAt)}` : ''}`}
          </DSText>
        </View>
      </Press>
    );
  }

  const sub = goal.target
    ? p?.hasData
      ? `${formatValue(p.current?.value, unit)} agora · alvo ${formatValue(goal.target.targetValue, unit)}`
      : progress.isPending
        ? ''
        : `Alvo ${formatValue(goal.target.targetValue, unit)} · sem medições desde a criação`
    : GOAL_TYPE[goal.type!];

  return (
    <Press
      onPress={open}
      disabled={!open}
      pressedScale={1}
      accessibilityRole={open ? 'button' : undefined}
      accessibilityLabel={`Objetivo ${goal.title}${percent !== undefined ? `, ${Math.round(percent)}%` : ''}`}
      style={[box, { gap: 10 }]}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 10 }}>
        <DSText style={{ flex: 1, fontFamily: fontFamily[700], fontSize: 16 }}>{goal.title}</DSText>
        {percent !== undefined ? (
          <DSText numeric style={{ fontFamily: fontFamily[800], fontSize: 15, color: c.brand.primary }}>
            {`${Math.round(percent)}%`}
          </DSText>
        ) : null}
      </View>
      {percent !== undefined ? <LinearProgress percent={percent} /> : null}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 10 }}>
        <DSText variant="caption" tone="secondary" numeric style={{ flexShrink: 1 }}>{sub}</DSText>
        {goal.deadline ? (
          <DSText variant="caption" tone="secondary" numeric numberOfLines={1} style={{ flexShrink: 0 }}>{`até ${formatDate(goal.deadline)}`}</DSText>
        ) : null}
      </View>
    </Press>
  );
}
