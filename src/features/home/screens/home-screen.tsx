import { router } from 'expo-router';
import { Pressable, View } from 'react-native';

import { useAccount } from '@/features/account';
import { GoalCard, useGoals } from '@/features/goals';
import { useDailyMeals } from '@/features/nutrition';
import { useRecoveryOf } from '@/features/recovery';
import { clock, progressText, sessionProgress, useCurrentSession, useStartSession } from '@/features/training';
import { formatNumber, localDate } from '@/lib/format';
import { useNow } from '@/lib/use-now';
import { Button, Card, Empty, Eyebrow, FieldError, H1, ProgressBar, radius, Screen, Section, T, useColors } from '@/ui';

function greeting(hour: number) {
  if (hour < 12) return 'Bom dia';
  if (hour < 18) return 'Boa tarde';
  return 'Boa noite';
}

function todayLabel(date: Date) {
  const weekday = date.toLocaleDateString('pt-BR', { weekday: 'long' });
  return `${weekday.charAt(0).toUpperCase()}${weekday.slice(1)}, ${date.toLocaleDateString('pt-BR')}`;
}

/** Início: sessão em andamento, resumo do dia e objetivos ativos. */
export function HomeScreen() {
  const c = useColors();
  const account = useAccount();
  const current = useCurrentSession();
  const goals = useGoals(['ACTIVE']);
  const today = localDate();
  const meals = useDailyMeals(today);
  const recovery = useRecoveryOf(today);
  const start = useStartSession();
  const now = useNow(1000);
  const session = current.data;
  const refresh = () => Promise.all([account.refetch(), current.refetch(), goals.refetch(), meals.refetch(), recovery.refetch()]);
  const firstName = account.data?.displayName?.split(' ')[0];
  const progress = session ? sessionProgress(session) : undefined;

  const r = recovery.data;
  const mealCount = meals.data?.meals?.length ?? 0;
  const summary = [
    {
      title: 'Alimentação',
      value: meals.data?.energyKcal?.total != null ? `${formatNumber(meals.data.energyKcal.total)} kcal` : '—',
      detail: mealCount ? `${mealCount} ${mealCount === 1 ? 'refeição' : 'refeições'}` : 'Nada registrado',
    },
    {
      title: 'Sono',
      value: r?.sleepHours != null ? `${formatNumber(r.sleepHours)} h` : '—',
      detail: r?.sleepQuality ? `Qualidade ${r.sleepQuality} de 5` : 'Não informado',
    },
    {
      title: 'Recuperação',
      value: r?.recoveryPerception ? `${r.recoveryPerception} de 5` : '—',
      detail: r?.restDay ? 'Dia de descanso' : r ? 'Registrado' : 'Não informado',
    },
  ];

  return (
    <Screen refreshing={account.isRefetching || current.isRefetching} onRefresh={refresh} contentStyle={{ paddingTop: 8 }}>
      <View style={{ gap: 4 }}>
        <Eyebrow>{todayLabel(new Date(now))}</Eyebrow>
        <H1>
          {greeting(new Date(now).getHours())}
          {firstName ? `, ${firstName}` : ''}
        </H1>
      </View>

      {session && progress ? (
        <Card gap={10}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: c.accent2 }} />
            <T variant="label" color="muted" numeric>
              Sessão em andamento · {clock(session.startedAt ? (now - new Date(session.startedAt).getTime()) / 1000 : 0)}
            </T>
          </View>
          <T variant="cardTitle">{session.workoutName ?? 'Treino livre'}</T>
          <T variant="bodySm" color="muted">{progressText(progress)}</T>
          {progress.total ? <ProgressBar percent={(progress.done / progress.total) * 100} tone="accent" label="Exercícios concluídos" /> : null}
          <Button title="Continuar" height="sm" onPress={() => router.push(`/session/${session.id}`)} style={{ marginTop: 4 }} />
        </Card>
      ) : (
        <Card gap={12}>
          <T variant="bodySm" color="muted">Nenhuma sessão em andamento.</T>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Button
              title="Treino livre"
              height="sm"
              flex
              loading={start.isPending}
              onPress={() => start.mutate({}, { onSuccess: (s) => s.id && router.push(`/session/${s.id}`) })}
            />
            <Button title="Ver planos" height="sm" variant="secondary" flex onPress={() => router.push('/training')} />
          </View>
          <FieldError message={start.error?.message} />
        </Card>
      )}

      <Section title="Resumo do dia" action="Abrir diário" onAction={() => router.push('/diary')}>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {summary.map((item) => (
            <Pressable
              key={item.title}
              onPress={() => router.push('/diary')}
              accessibilityRole="button"
              accessibilityLabel={`${item.title}: ${item.value}, ${item.detail}. Abrir diário`}
              style={({ pressed }) => ({
                flex: 1,
                minHeight: 112,
                backgroundColor: c.surface,
                borderWidth: 1,
                borderColor: c.line,
                borderRadius: radius.card,
                padding: 14,
                justifyContent: 'space-between',
                opacity: pressed ? 0.85 : 1,
              })}>
              <Eyebrow>{item.title}</Eyebrow>
              <View>
                <T variant="h2" size={18} numeric numberOfLines={1} adjustsFontSizeToFit>{item.value}</T>
                <T variant="small" size={12} color="muted" numberOfLines={2}>{item.detail}</T>
              </View>
            </Pressable>
          ))}
        </View>
      </Section>

      <Section title="Objetivos ativos" action="Ver todos" onAction={() => router.push('/progress')}>
        <FieldError message={goals.error?.message} />
        {goals.data?.items?.length ? (
          goals.data.items.slice(0, 3).map((goal) => <GoalCard key={goal.id} goal={goal} compact />)
        ) : goals.isSuccess ? (
          <Empty>Defina um objetivo em Progresso para acompanhar sua evolução.</Empty>
        ) : null}
      </Section>
    </Screen>
  );
}
