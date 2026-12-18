import { View } from 'react-native';

import { formatNumber } from '@/lib/format';
import { Card, CardHeader, DSText, ds, EmptyState, Icon, type IconName, SkeletonGroup, SkeletonText, useDS } from '@/ui/inoveo';

type Total = { total?: number } | undefined;

/**
 * "Sua nutrição" sem metas e sem água (ADR 0003): kcal do dia em destaque e as linhas de macronutrientes com os
 * totais informados. Sem refeições, estado vazio. "Ver detalhes" abre o Painel. Card padrão, ícone e ação neutros
 * (ADR 0004 do app).
 */
export function NutritionCard({
  mealCount,
  loading,
  kcal,
  protein,
  carbs,
  fat,
  onOpen,
}: {
  mealCount: number;
  /** Esqueleto enquanto as refeições do dia carregam (microinteração 5). */
  loading?: boolean;
  kcal: Total;
  protein: Total;
  carbs: Total;
  fat: Total;
  onOpen: () => void;
}) {
  const { c } = useDS();
  const rows: { icon: IconName; color: string; label: string; total: Total }[] = [
    { icon: 'egg', color: c.data.training, label: 'Proteínas', total: protein },
    { icon: 'grain', color: c.data.hydration, label: 'Carboidratos', total: carbs },
    { icon: 'opacity', color: c.data.achievement, label: 'Gorduras', total: fat },
  ];
  return (
    <Card level="standard" style={{ gap: ds.spacing.md }}>
      <CardHeader icon="restaurant" iconColor={c.data.energy} title="Sua nutrição" action="Ver detalhes" onAction={onOpen} />
      {loading ? (
        <SkeletonGroup>
          <SkeletonText variant="text" width="92%" />
          <SkeletonText variant="text" width="64%" />
        </SkeletonGroup>
      ) : mealCount === 0 ? (
        <EmptyState inline message="Nenhuma refeição registrada hoje. Registre no Diário e o total do dia aparece aqui." />
      ) : (
        <View style={{ gap: ds.spacing.md }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <Icon name="local-fire-department" size={22} color={c.data.energy} />
            <DSText variant="numberMedium" numeric>
              {formatNumber(kcal?.total)}
            </DSText>
            <DSText variant="meta" tone="primary">
              kcal
            </DSText>
            <DSText variant="meta" style={{ marginLeft: ds.spacing.xs }}>
              {`hoje · ${mealCount} ${mealCount === 1 ? 'refeição' : 'refeições'}`}
            </DSText>
          </View>
          {rows.map((r) => (
            <View key={r.label} style={{ flexDirection: 'row', alignItems: 'center', gap: ds.spacing.sm }}>
              <Icon name={r.icon} size={18} color={r.color} />
              <DSText variant="text" tone="secondary" style={{ flex: 1 }}>
                {r.label}
              </DSText>
              <DSText variant="text" numeric>
                {r.total?.total != null ? `${formatNumber(r.total.total)} g` : '—'}
              </DSText>
            </View>
          ))}
        </View>
      )}
    </Card>
  );
}
