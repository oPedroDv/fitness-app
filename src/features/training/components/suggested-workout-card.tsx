import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { ApiError } from '@/api/errors';
import { Card, DSText, ds, Skeleton, SkeletonGroup, SkeletonText, TextButton, useContentLoad, useDS } from '@/ui/inoveo';

import { useWorkoutSuggestion } from '../api';
import { describePlanned } from '../model/recording';
import { FAMILY_LABEL, REALITY_LABEL } from '../model/templates';
import { StartPill } from './start-pill';

/**
 * Treino sugerido pelo questionário inicial, sempre à mão na aba Treino (UC-TR-18, UC-TR-19). Acompanha as respostas:
 * mudou o objetivo em Conta, muda o treino. Sem treino disponível (404), o card não aparece; com restrição médica, leva
 * à confirmação da liberação (OB-08). Card padrão com ações neutras (ADR 0004 do app).
 */
export function SuggestedWorkoutCard({ canStart, starting, onStart }: { canStart: boolean; starting: boolean; onStart: (templateId: string) => void }) {
  const { c } = useDS();
  const suggestion = useWorkoutSuggestion();
  const [open, setOpen] = useState(false);
  const error = suggestion.error instanceof ApiError ? suggestion.error : undefined;
  const load = useContentLoad(suggestion.isPending);
  const kicker = <DSText variant="overline">Seu treino sugerido</DSText>;

  if (error?.code === 'medical_clearance_required') {
    return (
      <Card level="standard" style={{ paddingBottom: ds.spacing.sm, gap: ds.spacing.xs }}>
        {kicker}
        <DSText variant="text" tone="secondary">
          Aparece aqui depois da liberação de um médico ou fisioterapeuta.
        </DSText>
        <TextButton title="Confirmar liberação" icon="chevron-right" onPress={() => router.push('/onboarding')} />
      </Card>
    );
  }
  if (load.skeleton) return <SuggestedWorkoutSkeleton />;
  const workout = suggestion.data;
  if (!workout?.id) return null;

  const exercises = workout.exercises ?? [];
  const meta = [
    workout.goal ? FAMILY_LABEL[workout.goal] : undefined,
    workout.reality ? REALITY_LABEL[workout.reality] : undefined,
    workout.estimatedMinutes ? `cerca de ${workout.estimatedMinutes} min` : undefined,
    `${exercises.length} ${exercises.length === 1 ? 'exercício' : 'exercícios'}`,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <Card level="list">
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: ds.spacing.md, paddingTop: ds.spacing.lg, paddingHorizontal: ds.spacing.lg, paddingBottom: ds.spacing.md }}>
        <View style={{ flex: 1, minWidth: 0 }}>
          {kicker}
          <DSText variant="cardTitle" numberOfLines={1} style={{ marginTop: ds.spacing.xs }}>
            {workout.name}
          </DSText>
          <DSText variant="meta" style={{ marginTop: 2 }}>
            {meta}
          </DSText>
        </View>
        {canStart ? <StartPill label={`Iniciar ${workout.name}`} loading={starting} onPress={() => !starting && onStart(workout.id!)} /> : null}
      </View>
      {open ? (
        <View style={{ gap: ds.spacing.sm, paddingHorizontal: ds.spacing.lg, paddingVertical: ds.spacing.md, borderTopWidth: 1, borderTopColor: c.border.subtle }}>
          {exercises.map((e, i) => (
            <View key={`${e.exerciseId}-${i}`} style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
              <DSText variant="meta" numeric style={{ width: 18 }}>
                {i + 1}
              </DSText>
              <DSText variant="text" style={{ flex: 1 }}>
                {e.exerciseName}
              </DSText>
              <DSText variant="meta" numeric>
                {describePlanned(e.planned)}
              </DSText>
            </View>
          ))}
        </View>
      ) : null}
      <View
        style={{
          paddingHorizontal: ds.spacing.lg,
          paddingBottom: ds.spacing.md,
          gap: 2,
          borderTopWidth: open ? 0 : 1,
          borderTopColor: c.border.subtle,
          paddingTop: open ? 0 : ds.spacing.xs,
        }}>
        <TextButton
          title={open ? 'Ocultar exercícios' : 'Ver exercícios'}
          icon={open ? 'expand-less' : 'expand-more'}
          onPress={() => setOpen(!open)}
        />
        <DSText variant="meta">
          {workout.provisional ? 'Prévia: treino provisório, sem revisão profissional. ' : ''}Respeite seus limites; se sentir dor, pare.
        </DSText>
      </View>
    </Card>
  );
}

/** Treino sugerido no esqueleto (microinteração 5): cabeçalho com a pílula "Iniciar" e o rodapé com o aviso. */
function SuggestedWorkoutSkeleton() {
  const { c } = useDS();
  return (
    <SkeletonGroup>
      <Card level="list">
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: ds.spacing.md, paddingTop: ds.spacing.lg, paddingHorizontal: ds.spacing.lg, paddingBottom: ds.spacing.md }}>
          <View style={{ flex: 1, minWidth: 0 }}>
            <SkeletonText variant="overline" width={130} />
            <SkeletonText variant="cardTitle" width="60%" style={{ marginTop: ds.spacing.xs }} />
            <SkeletonText variant="meta" width="90%" style={{ marginTop: 2 }} />
            <SkeletonText variant="meta" width="40%" />
          </View>
          <Skeleton width={84} height={38} radius={ds.radius.pill} />
        </View>
        <View style={{ paddingHorizontal: ds.spacing.lg, paddingBottom: ds.spacing.md, paddingTop: ds.spacing.xs, gap: 2, borderTopWidth: 1, borderTopColor: c.border.subtle }}>
          <SkeletonText variant="text" width={120} style={{ height: 44 }} />
          <SkeletonText variant="meta" width="95%" />
          <SkeletonText variant="meta" width="60%" />
        </View>
      </Card>
    </SkeletonGroup>
  );
}
