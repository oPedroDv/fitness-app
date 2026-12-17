import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { useAccount } from '@/features/account';
import { useSessionHistory } from '@/features/training';
import { readProfilePromptSnooze, writeProfilePromptSnooze } from '@/lib/preferences';
import { useNow } from '@/lib/use-now';
import { DSText, LinearProgress, PrimaryButton, SectionHeader, TextButton, useDS } from '@/ui/inoveo';

import { useOnboarding } from '../api';
import { offersCompletion, sessionEnd } from '../model/completion';
import { fromResponse } from '../model/mapping';
import { BLOCK_ORDER, BLOCKS, blockSteps } from '../model/questions';

const MINUTE = 60_000;

/**
 * Cartão "Complete seu perfil" do Início (ADR 0025 do backend, OE-05): o próximo bloco da etapa 2, quantos faltam e
 * "Agora não". Não aparece antes da primeira sessão concluída nem no mesmo dia da etapa 1.
 */
export function ProfileCompletionCard() {
  const { c } = useDS();
  const account = useAccount();
  const onboarding = useOnboarding();
  const history = useSessionHistory();
  const now = useNow(MINUTE);
  const userId = account.data?.id;
  const [snooze, setSnooze] = useState<{ loaded: boolean; at?: string }>({ loaded: false });

  useEffect(() => {
    if (!userId) return;
    let active = true;
    readProfilePromptSnooze(userId).then((at) => active && setSnooze({ loaded: true, at }));
    return () => {
      active = false;
    };
  }, [userId]);

  const saved = onboarding.data;
  const pending = BLOCK_ORDER.filter((b) => saved?.pendingBlocks?.includes(b));
  const visible =
    snooze.loaded &&
    !history.isPending &&
    offersCompletion({
      pendingBlocks: pending,
      completedAt: saved?.completed ? (saved.completedAt ?? undefined) : undefined,
      lastSessionEndedAt: sessionEnd(history.data?.items?.[0]),
      snoozedAt: snooze.at,
      now: new Date(now),
    });
  if (!visible || !saved || !userId) return null;

  const next = pending[0];
  const questions = blockSteps(next, fromResponse(saved)).length;
  const done = BLOCK_ORDER.length - pending.length;
  const later = () => {
    const at = new Date().toISOString();
    setSnooze({ loaded: true, at });
    void writeProfilePromptSnooze(userId, at);
  };

  return (
    <View
      style={{
        borderRadius: 22,
        borderWidth: 1,
        borderColor: c.border.subtle,
        backgroundColor: c.surface.primary,
        paddingTop: 12,
        paddingHorizontal: 18,
        paddingBottom: 12,
        gap: 12,
      }}>
      <SectionHeader icon="person-outline" title="Complete seu perfil" />
      <DSText tone="secondary" style={{ fontSize: 14, lineHeight: 20 }}>
        Próximo: {BLOCKS[next].title} · {questions} {questions === 1 ? 'pergunta' : 'perguntas'}. Todas opcionais; ficam no seu
        perfil e não mudam o treino sugerido.
      </DSText>
      <View style={{ gap: 6 }}>
        <LinearProgress percent={(done / BLOCK_ORDER.length) * 100} height={5} accessibilityLabel={`${done} de ${BLOCK_ORDER.length} blocos`} />
        <DSText variant="caption" tone="tertiary" numeric>
          {done} de {BLOCK_ORDER.length} blocos
        </DSText>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <TextButton title="Agora não" onPress={later} />
        <PrimaryButton size="md" title="Responder" onPress={() => router.push({ pathname: '/onboarding', params: { block: next } })} style={{ flex: 1 }} />
      </View>
    </View>
  );
}
