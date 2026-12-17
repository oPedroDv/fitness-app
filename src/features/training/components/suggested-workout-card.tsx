import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { ApiError } from '@/api/errors';
import { DSText, TextButton, useDS } from '@/ui/inoveo';
import { fontFamily } from '@/ui/inoveo/tokens';

import { useWorkoutSuggestion } from '../api';
import { describePlanned } from '../model/recording';
import { FAMILY_LABEL, REALITY_LABEL } from '../model/templates';
import { StartPill } from './start-pill';

/**
 * Treino sugerido pelo questionário inicial, sempre à mão na aba Treino (UC-TR-18, UC-TR-19). Acompanha as respostas:
 * mudou o objetivo em Conta, muda o treino. Sem treino disponível (404), o card não aparece; com restrição médica, leva
 * à confirmação da liberação (OB-08).
 */
export function SuggestedWorkoutCard({ canStart, starting, onStart }: { canStart: boolean; starting: boolean; onStart: (templateId: string) => void }) {
  const { c } = useDS();
  const suggestion = useWorkoutSuggestion();
  const [open, setOpen] = useState(false);
  const error = suggestion.error instanceof ApiError ? suggestion.error : undefined;
  const box = { borderRadius: 22, borderWidth: 1, borderColor: c.border.subtle, backgroundColor: c.surface.primary, overflow: 'hidden' } as const;
  const kicker = (
    <DSText style={{ fontFamily: fontFamily[700], fontSize: 13, color: c.brand.primary }}>Seu treino sugerido</DSText>
  );

  if (error?.code === 'medical_clearance_required') {
    return (
      <View style={[box, { paddingTop: 16, paddingHorizontal: 18, paddingBottom: 8, gap: 4 }]}>
        {kicker}
        <DSText tone="secondary" style={{ fontSize: 14, lineHeight: 20 }}>
          Aparece aqui depois da liberação de um médico ou fisioterapeuta.
        </DSText>
        <TextButton title="Confirmar liberação" onPress={() => router.push('/onboarding')} />
      </View>
    );
  }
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
    <View style={box}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingTop: 16, paddingRight: 16, paddingBottom: 10, paddingLeft: 18 }}>
        <View style={{ flex: 1, minWidth: 0 }}>
          {kicker}
          <DSText numberOfLines={1} style={{ fontFamily: fontFamily[800], fontSize: 17, marginTop: 4 }}>
            {workout.name}
          </DSText>
          <DSText variant="caption" tone="secondary" style={{ marginTop: 2 }}>
            {meta}
          </DSText>
        </View>
        {canStart ? <StartPill label={`Iniciar ${workout.name}`} loading={starting} onPress={() => !starting && onStart(workout.id!)} /> : null}
      </View>
      {open ? (
        <View style={{ gap: 8, paddingHorizontal: 18, paddingVertical: 12, borderTopWidth: 1, borderTopColor: c.border.subtle }}>
          {exercises.map((e, i) => (
            <View key={`${e.exerciseId}-${i}`} style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
              <DSText variant="caption" tone="tertiary" numeric style={{ width: 18 }}>
                {i + 1}
              </DSText>
              <DSText style={{ flex: 1, fontSize: 14 }}>{e.exerciseName}</DSText>
              <DSText variant="caption" tone="secondary" numeric>
                {describePlanned(e.planned)}
              </DSText>
            </View>
          ))}
        </View>
      ) : null}
      <View style={{ paddingHorizontal: 18, paddingBottom: 12, gap: 2, borderTopWidth: open ? 0 : 1, borderTopColor: c.border.subtle, paddingTop: open ? 0 : 8 }}>
        <TextButton title={open ? 'Ocultar exercícios' : 'Ver exercícios'} icon={open ? 'expand-less' : 'expand-more'} onPress={() => setOpen(!open)} />
        <DSText variant="captionSm" tone="tertiary">
          {workout.provisional ? 'Prévia: treino provisório, sem revisão profissional. ' : ''}Respeite seus limites; se sentir dor, pare.
        </DSText>
      </View>
    </View>
  );
}
