import { router } from 'expo-router';
import { View } from 'react-native';

import type { Goal } from '@/api/types';
import { formatDate, formatValue } from '@/lib/format';
import { Card, Eyebrow, ProgressBar, T, useColors } from '@/ui';

import { useGoalProgress } from '../api';
import { GOAL_STATUS, GOAL_TYPE, goalPercent } from '../model/goal';

/** Objetivo: Início | Atual | Meta a partir das medições (UC-PG-04). Encerrado: card tracejado. */
export function GoalCard({ goal, compact, static: still }: { goal: Goal; compact?: boolean; static?: boolean }) {
  const c = useColors();
  const progress = useGoalProgress(goal.id!, !!goal.target);
  const p = progress.data;
  const closed = goal.status !== 'ACTIVE';
  const percent = goalPercent(p);
  const unit = p?.unit ?? goal.target?.unit;
  const meta = closed
    ? `${GOAL_STATUS[goal.status!]}${goal.closedAt ? ` em ${formatDate(goal.closedAt)}` : ''}`
    : [GOAL_TYPE[goal.type!], goal.deadline ? `até ${formatDate(goal.deadline)}` : undefined].filter(Boolean).join(' · ');

  return (
    <Card
      onPress={still ? undefined : () => router.push(`/goal/edit?id=${goal.id}`)}
      label={`Objetivo ${goal.title}`}
      gap={10}
      style={closed ? { borderStyle: 'dashed', backgroundColor: 'transparent' } : undefined}>
      <View style={{ gap: 2 }}>
        <T weight="bold" size={17} color={closed ? 'muted' : 'text'}>{goal.title}</T>
        <T variant="small" color="muted">{meta}</T>
      </View>
      {goal.target ? (
        compact ? (
          <T variant="bodySm" numeric>
            Atual {formatValue(p?.current?.value, unit)} · Meta {formatValue(goal.target.targetValue, unit)}
          </T>
        ) : (
          <View style={{ flexDirection: 'row' }}>
            {[
              ['Início', p?.initial?.value],
              ['Atual', p?.current?.value],
              ['Meta', goal.target.targetValue],
            ].map(([label, value], i) => (
              <View key={label as string} style={{ flex: 1, gap: 2, borderLeftWidth: i ? 1 : 0, borderLeftColor: c.line, paddingLeft: i ? 12 : 0 }}>
                <Eyebrow>{label as string}</Eyebrow>
                <T weight="extrabold" size={18} numeric color={i === 1 ? 'text' : 'muted'}>
                  {formatValue(value as number | undefined, unit)}
                </T>
              </View>
            ))}
          </View>
        )
      ) : null}
      {goal.target && !p?.hasData && !progress.isPending ? (
        <T variant="small" color="muted">Sem medições desde a criação. Registre em Progresso.</T>
      ) : null}
      {percent !== undefined && !closed ? <ProgressBar percent={percent} label={`Andamento de ${goal.title}`} /> : null}
    </Card>
  );
}
