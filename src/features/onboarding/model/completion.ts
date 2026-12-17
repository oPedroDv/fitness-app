/**
 * Quando o Início oferece o cartão "Complete seu perfil" (ADR 0025 do backend, OE-05): com bloco pendente, depois da
 * primeira sessão concluída ou a partir do dia seguinte à etapa 1. "Agora não" esconde o cartão até a próxima sessão
 * concluída ou o dia seguinte.
 */
import { localDate } from '@/lib/format';

const dayOf = (iso: string) => localDate(0, new Date(iso));

export function offersCompletion(input: {
  pendingBlocks: readonly string[];
  /** Conclusão da etapa 1. */
  completedAt?: string;
  /** Fim da sessão concluída mais recente, se houver. */
  lastSessionEndedAt?: string;
  /** Último "Agora não". */
  snoozedAt?: string;
  now: Date;
}): boolean {
  const { pendingBlocks, completedAt, lastSessionEndedAt, snoozedAt, now } = input;
  if (pendingBlocks.length === 0 || !completedAt) return false;
  const today = localDate(0, now);
  if (!lastSessionEndedAt && dayOf(completedAt) >= today) return false;
  if (!snoozedAt) return true;
  const trainedSince = lastSessionEndedAt !== undefined && Date.parse(lastSessionEndedAt) > Date.parse(snoozedAt);
  return trainedSince || dayOf(snoozedAt) < today;
}

/** Fim da sessão: início mais a duração (o histórico traz as concluídas, da mais recente para a mais antiga). */
export function sessionEnd(session: { startedAt?: string; durationSeconds?: number } | undefined): string | undefined {
  if (!session?.startedAt) return undefined;
  return new Date(Date.parse(session.startedAt) + (session.durationSeconds ?? 0) * 1000).toISOString();
}
