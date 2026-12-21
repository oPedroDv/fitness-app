import type { Goal, GoalProgress } from '@/api/types';

export const GOAL_TYPE: Record<NonNullable<Goal['type']>, string> = {
  HYPERTROPHY: 'Hipertrofia',
  WEIGHT_LOSS: 'Emagrecimento',
  CONDITIONING: 'Condicionamento',
  PERFORMANCE: 'Desempenho',
  HEALTH_AND_WELLBEING: 'Saúde e bem-estar',
};

export const GOAL_STATUS: Record<NonNullable<Goal['status']>, string> = {
  ACTIVE: 'Ativo',
  COMPLETED: 'Concluído',
  ABANDONED: 'Abandonado',
};

/**
 * Posição do valor atual entre o inicial e a meta, em % (0–100), só para a barra. Os valores vêm das medições
 * (ADR 0014); sem medição, ou com inicial igual à meta, não há barra. Não é avaliação do resultado (RN-PG-04).
 */
export function goalPercent(p: GoalProgress | undefined): number | undefined {
  const initial = p?.initial?.value;
  const current = p?.current?.value;
  const target = p?.targetValue;
  if (!p?.hasData || initial == null || current == null || target == null || target === initial) {
    return undefined;
  }
  return Math.max(0, Math.min(100, ((current - initial) / (target - initial)) * 100));
}

const one = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });
const withUnit = (v: number, unit?: string) => `${one.format(v)}${unit ? ` ${unit}` : ''}`;

/**
 * Frase sob a barra do objetivo, em números concretos (sem avaliar o resultado, RN-PG-04): "Faltam 2,4 kg. Começou em
 * 80 kg." Alvo alcançado: "Alvo alcançado. Começou em 80 kg." Sem medição: nulo.
 */
export function goalNote(p: GoalProgress | undefined): string | null {
  const initial = p?.initial?.value;
  const current = p?.current?.value;
  const target = p?.targetValue;
  if (!p?.hasData || current == null || target == null) return null;
  const unit = p.unit;
  const left = Math.round(Math.abs(target - current) * 10) / 10;
  const reached = initial == null || initial === target ? left === 0 : (target - initial) * (target - current) <= 0;
  const start = initial != null ? ` Começou em ${withUnit(initial, unit)}.` : '';
  return reached ? `Alvo alcançado.${start}` : `Faltam ${withUnit(left, unit)}.${start}`;
}
