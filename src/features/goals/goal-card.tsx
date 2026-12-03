import { router } from 'expo-router';

import type { Goal } from '@/api/types';
import { formatValue } from '@/lib/format';
import { GOAL_TYPE, label } from '@/lib/labels';
import { Body, Card, Muted } from '@/ui/components';

import { useGoalProgress } from './api';

/** Objetivo com valores inicial, atual e alvo (UC-PG-04) — apenas dados, sem avaliação (RN-PG-04). */
export function GoalCard({ goal }: { goal: Goal }) {
  const progress = useGoalProgress(goal.id!, !!goal.target);
  const p = progress.data;
  return (
    <Card onPress={() => router.push(`/goal/${goal.id}`)} label={`Objetivo ${goal.title}`}>
      <Body style={{ fontWeight: '600' }}>{goal.title}</Body>
      <Muted>{label(GOAL_TYPE, goal.type)}</Muted>
      {goal.target ? (
        p?.hasData ? (
          <Muted>
            Início {formatValue(p.initial?.value, p.unit)} · Atual {formatValue(p.current?.value, p.unit)} · Meta{' '}
            {formatValue(p.targetValue, p.unit)}
          </Muted>
        ) : (
          <Muted>Meta {formatValue(goal.target.targetValue, goal.target.unit)} · sem medições desde a criação</Muted>
        )
      ) : null}
    </Card>
  );
}
