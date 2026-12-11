import { router } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import type { PlanSummary } from '@/api/types';
import { formatDuration } from '@/lib/format';
import { useNow } from '@/lib/use-now';
import { DSScreen, DSText, EmptyState, Icon, IconButton, Press, PrimaryButton, RadialTint, useDS } from '@/ui/inoveo';
import { fixed, fontFamily, radius } from '@/ui/inoveo/tokens';

import { useCurrentSession, usePlan, usePlans, useSessionHistory, useStartSession } from '../api';
import { clock, progressText, sessionProgress } from '../model/session-draft';

const sectionTitle = { fontFamily: fontFamily[800], fontSize: 19 } as const;

/** Aba Treino (protótipo, estilo "Rotas"): sessão em andamento ou treino livre, planos e histórico (UC-TR-03..14). */
export function TrainingScreen() {
  const { c } = useDS();
  const current = useCurrentSession();
  const plans = usePlans();
  const history = useSessionHistory();
  const start = useStartSession();
  const now = useNow(1000);
  const session = current.data;

  const begin = (origin: { planId?: string; workoutId?: string }) =>
    start.mutate(origin, { onSuccess: (s) => s.id && router.push(`/session/${s.id}`) });
  const elapsed = clock(session?.startedAt ? (now - new Date(session.startedAt).getTime()) / 1000 : 0);
  const sessions = history.data?.items ?? [];

  return (
    <DSScreen
      padding={20}
      gap={16}
      refreshing={plans.isRefetching || history.isRefetching}
      onRefresh={() => Promise.all([current.refetch(), plans.refetch(), history.refetch()])}>
      <DSText accessibilityRole="header" variant="titlePage" style={{ paddingVertical: 4 }}>
        Treino
      </DSText>

      {session ? (
        <Press
          onPress={() => router.push(`/session/${session.id}`)}
          accessibilityRole="button"
          accessibilityLabel={`Sessão em andamento, ${session.workoutName ?? 'Treino livre'}, ${elapsed}. Continuar`}
          style={{
            borderRadius: 22,
            borderWidth: 1,
            borderColor: c.border.subtle,
            backgroundColor: c.surface.primary,
            overflow: 'hidden',
            padding: 18,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 14,
          }}>
          <RadialTint id="activeTint" />
          <View style={{ flex: 1, minWidth: 0 }}>
            <DSText numeric style={{ fontFamily: fontFamily[700], fontSize: 13, color: c.brand.primary }}>
              {`Em andamento · ${elapsed}`}
            </DSText>
            <DSText numberOfLines={1} style={{ fontFamily: fontFamily[800], fontSize: 20, marginTop: 4 }}>
              {session.workoutName ?? 'Treino livre'}
            </DSText>
            <DSText tone="secondary" style={{ fontSize: 13, marginTop: 2 }}>
              {progressText(sessionProgress(session))}
            </DSText>
          </View>
          <View style={{ width: 50, height: 50, borderRadius: 25, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
            <Svg width="100%" height="100%" style={{ position: 'absolute' }}>
              <Defs>
                <LinearGradient id="playGrad" x1="0" y1="0" x2="0" y2="1">
                  <Stop offset="0" stopColor={fixed.primaryGradient[0]} />
                  <Stop offset="1" stopColor={fixed.primaryGradient[1]} />
                </LinearGradient>
              </Defs>
              <Rect width="100%" height="100%" fill="url(#playGrad)" />
            </Svg>
            <Icon name="play-arrow" size={26} color={c.text.onBrand} />
          </View>
        </Press>
      ) : (
        <PrimaryButton
          title="Iniciar treino livre"
          icon="add"
          loading={start.isPending && !start.variables?.workoutId}
          loadingTitle="Preparando…"
          onPress={() => begin({})}
        />
      )}
      {start.error ? (
        <DSText variant="caption" tone="error">
          {start.error.message}
        </DSText>
      ) : null}

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 }}>
        <DSText accessibilityRole="header" style={sectionTitle}>
          Meus planos
        </DSText>
        <Press
          onPress={() => router.push('/plan/edit')}
          accessibilityRole="button"
          accessibilityLabel="Novo plano"
          style={{ height: 36, paddingHorizontal: 14, borderRadius: radius.pill, backgroundColor: c.surface.elevated, flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <Icon name="add" size={18} color={c.text.primary} />
          <DSText style={{ fontFamily: fontFamily[700], fontSize: 13 }}>Novo</DSText>
        </Press>
      </View>
      {plans.error ? (
        <DSText variant="caption" tone="error">
          {plans.error.message}
        </DSText>
      ) : null}
      {plans.data?.items?.length === 0 ? (
        <EmptyState message="Monte seu primeiro plano de treino.">
          <PrimaryButton size="md" title="Novo plano" onPress={() => router.push('/plan/edit')} style={{ paddingHorizontal: 22 }} />
        </EmptyState>
      ) : null}
      {plans.data?.items?.map((plan) => (
        <PlanCard
          key={plan.id}
          plan={plan}
          canStart={!session}
          starting={start.isPending ? start.variables?.workoutId : undefined}
          onStart={(workoutId) => begin({ planId: plan.id, workoutId })}
        />
      ))}

      <DSText accessibilityRole="header" style={[sectionTitle, { marginTop: 8 }]}>
        Histórico
      </DSText>
      {history.error ? (
        <DSText variant="caption" tone="error">
          {history.error.message}
        </DSText>
      ) : null}
      {history.isSuccess && sessions.length === 0 ? <EmptyState message="Suas sessões concluídas aparecem aqui." /> : null}
      {sessions.length ? (
        <View style={{ borderRadius: 22, borderWidth: 1, borderColor: c.border.subtle, backgroundColor: c.surface.primary, overflow: 'hidden' }}>
          {sessions.map((s, i) => {
            const date = s.startedAt ? new Date(s.startedAt) : undefined;
            const weekday = date?.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '') ?? '';
            const label = date
              ? `${weekday.charAt(0).toUpperCase()}${weekday.slice(1)}, ${date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}`
              : '';
            const meta = [formatDuration(s.durationSeconds), `${s.exerciseCount} ${s.exerciseCount === 1 ? 'exercício' : 'exercícios'}`, s.correctedAt ? 'corrigida' : undefined]
              .filter(Boolean)
              .join(' · ');
            const name = s.workoutName ?? 'Treino livre';
            return (
              <Press
                key={s.id}
                onPress={() => router.push(`/session/${s.id}`)}
                accessibilityRole="button"
                accessibilityLabel={`${name}, ${label}, ${meta}`}
                pressedScale={1}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 12,
                  paddingVertical: 14,
                  paddingHorizontal: 16,
                  borderBottomWidth: i < sessions.length - 1 ? 1 : 0,
                  borderBottomColor: c.border.subtle,
                }}>
                <View style={{ width: 42, height: 42, borderRadius: 12, backgroundColor: c.surface.elevated, alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name="fitness-center" size={22} color={c.brand.primary} />
                </View>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <DSText numberOfLines={1} style={{ fontFamily: fontFamily[700], fontSize: 15 }}>
                    {name}
                  </DSText>
                  <DSText variant="caption" tone="secondary" style={{ marginTop: 2 }}>
                    {[label, s.planName].filter(Boolean).join(' · ')}
                  </DSText>
                  <DSText variant="caption" tone="tertiary" numeric style={{ marginTop: 1 }}>
                    {meta}
                  </DSText>
                </View>
                <Icon name="chevron-right" size={22} color={c.text.tertiary} />
              </Press>
            );
          })}
        </View>
      ) : null}
    </DSScreen>
  );
}

/** Card do plano (protótipo): nome, nº de treinos e editar; cada treino com seus exercícios e "Iniciar". */
function PlanCard({
  plan,
  canStart,
  starting,
  onStart,
}: {
  plan: PlanSummary;
  canStart: boolean;
  starting?: string;
  onStart: (workoutId: string) => void;
}) {
  const { c } = useDS();
  const detail = usePlan(plan.id);
  const workouts = detail.data?.workouts ?? [];
  return (
    <View style={{ borderRadius: 22, borderWidth: 1, borderColor: c.border.subtle, backgroundColor: c.surface.primary, overflow: 'hidden' }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 16, paddingRight: 16, paddingBottom: 10, paddingLeft: 18 }}>
        <View style={{ flex: 1, minWidth: 0 }}>
          <DSText numberOfLines={1} style={{ fontFamily: fontFamily[800], fontSize: 17 }}>
            {plan.name}
          </DSText>
          <DSText variant="caption" tone="secondary" style={{ marginTop: 2 }}>
            {`${plan.workoutCount} ${plan.workoutCount === 1 ? 'treino' : 'treinos'}`}
          </DSText>
        </View>
        <IconButton icon="edit" accessibilityLabel={`Editar ${plan.name}`} onPress={() => router.push(`/plan/edit?id=${plan.id}`)} />
      </View>
      {workouts.length === 0 && !detail.isPending ? (
        <DSText variant="caption" tone="secondary" style={{ paddingHorizontal: 18, paddingBottom: 14 }}>
          Este plano ainda não tem treinos.
        </DSText>
      ) : null}
      {workouts.map((workout) => {
        const items = workout.exercises ?? [];
        const names = items.slice(0, 2).map((e) => e.exerciseName).join(', ') + (items.length > 2 ? '…' : '');
        const meta = items.length ? `${items.length} ${items.length === 1 ? 'exercício' : 'exercícios'} · ${names}` : 'Sem exercícios';
        const loading = starting === workout.id;
        return (
          <View
            key={workout.id}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingRight: 16, paddingLeft: 18, borderTopWidth: 1, borderTopColor: c.border.subtle }}>
            <View style={{ flex: 1, minWidth: 0 }}>
              <DSText numberOfLines={1} style={{ fontFamily: fontFamily[700], fontSize: 15 }}>
                {workout.name}
              </DSText>
              <DSText variant="caption" tone="secondary" numberOfLines={1} style={{ marginTop: 2 }}>
                {meta}
              </DSText>
            </View>
            {canStart ? (
              <Press
                onPress={() => !starting && onStart(workout.id!)}
                accessibilityRole="button"
                accessibilityLabel={`Iniciar ${workout.name}`}
                accessibilityState={{ busy: loading }}
                style={{ height: 38, paddingHorizontal: 14, borderRadius: radius.pill, backgroundColor: c.brand.soft, flexDirection: 'row', alignItems: 'center', gap: 2 }}>
                {loading ? <ActivityIndicator size="small" color={c.brand.primary} /> : <Icon name="play-arrow" size={18} color={c.brand.primary} />}
                <DSText style={{ fontFamily: fontFamily[800], fontSize: 13, color: c.brand.primary }}>Iniciar</DSText>
              </Press>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}
