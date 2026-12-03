import { router, Stack, useLocalSearchParams } from 'expo-router';

import { useCloseGoal, useGoal, useGoalProgress } from '@/features/goals/api';
import { formatDate, formatValue } from '@/lib/format';
import { GOAL_STATUS, GOAL_TYPE, label } from '@/lib/labels';
import { Body, Button, Card, ErrorBanner, Loading, Muted, Screen, Title } from '@/ui/components';
import { confirm } from '@/ui/confirm';

/** UC-GO-03/04/05 e UC-PG-04: detalhe, acompanhamento e encerramento do objetivo. */
export default function GoalDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const goal = useGoal(id);
  const progress = useGoalProgress(id);
  const close = useCloseGoal(id);

  if (goal.isPending) return <Loading />;
  if (goal.isError) return <Screen><ErrorBanner message={goal.error.message} /></Screen>;
  const g = goal.data;
  const p = progress.data;
  const active = g.status === 'ACTIVE';

  const closeAs = async (action: 'complete' | 'abandon') => {
    const ok = await confirm(
      action === 'complete' ? 'Concluir objetivo' : 'Abandonar objetivo',
      'Objetivos encerrados não podem ser editados nem reabertos.',
      action === 'complete' ? 'Concluir' : 'Abandonar',
    );
    if (ok) close.mutate(action);
  };

  return (
    <Screen>
      <Stack.Screen options={{ title: 'Objetivo' }} />
      <Title>{g.title}</Title>
      <Muted>
        {label(GOAL_TYPE, g.type)} · {label(GOAL_STATUS, g.status)}
        {g.deadline ? ` · prazo ${formatDate(g.deadline)}` : ''}
        {g.closedAt ? ` · encerrado em ${formatDate(g.closedAt)}` : ''}
      </Muted>
      {g.description ? <Body>{g.description}</Body> : null}

      {g.target ? (
        <Card>
          <Body style={{ fontWeight: '600' }}>Meta: {formatValue(g.target.targetValue, g.target.unit)}</Body>
          {p?.hasData ? (
            <>
              <Muted>
                Inicial: {formatValue(p.initial?.value, p.unit)} em {formatDate(p.initial?.measuredAt)}
              </Muted>
              <Muted>
                Atual: {formatValue(p.current?.value, p.unit)} em {formatDate(p.current?.measuredAt)}
              </Muted>
            </>
          ) : (
            <Muted>Ainda não há medições desta métrica desde a criação do objetivo. Registre na aba Progresso.</Muted>
          )}
        </Card>
      ) : null}

      <ErrorBanner message={close.error?.message ?? progress.error?.message} />
      {active ? (
        <>
          <Button title="Editar" variant="secondary" onPress={() => router.push(`/goal/edit?id=${id}`)} />
          <Button title="Marcar como concluído" onPress={() => closeAs('complete')} loading={close.isPending} />
          <Button title="Abandonar" variant="link" onPress={() => closeAs('abandon')} />
        </>
      ) : null}
    </Screen>
  );
}
