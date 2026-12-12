import { View } from 'react-native';

import { formatNumber } from '@/lib/format';
import { DSText, EmptyState, Icon, type IconName, SectionHeader, useDS } from '@/ui/inoveo';
import { fontFamily } from '@/ui/inoveo/tokens';

type Total = { total?: number } | undefined;

/**
 * "Sua nutrição" sem metas e sem água (ADR 0003): kcal do dia em destaque e as linhas de macronutrientes com os
 * totais informados. Sem refeições, estado vazio. "Ver detalhes" abre o Painel.
 */
export function NutritionCard({
  mealCount,
  kcal,
  protein,
  carbs,
  fat,
  onOpen,
}: {
  mealCount: number;
  kcal: Total;
  protein: Total;
  carbs: Total;
  fat: Total;
  onOpen: () => void;
}) {
  const { c } = useDS();
  const rows: { icon: IconName; label: string; total: Total }[] = [
    { icon: 'egg', label: 'Proteínas', total: protein },
    { icon: 'grain', label: 'Carboidratos', total: carbs },
    { icon: 'opacity', label: 'Gorduras', total: fat },
  ];
  return (
    <View
      style={{
        borderRadius: 22,
        borderWidth: 1,
        borderColor: c.border.subtle,
        backgroundColor: c.surface.primary,
        paddingTop: 14,
        paddingHorizontal: 18,
        paddingBottom: 18,
        gap: 8,
      }}>
      <SectionHeader icon="restaurant" title="Sua nutrição" action="Ver detalhes" onAction={onOpen} />
      {mealCount === 0 ? (
        <EmptyState message="Nenhuma refeição registrada hoje." />
      ) : (
        <View style={{ gap: 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
            <DSText variant="numberCard" numeric>
              {formatNumber(kcal?.total)}
            </DSText>
            <DSText style={{ fontFamily: fontFamily[600], fontSize: 14 }}>kcal</DSText>
            <DSText variant="caption" tone="secondary" style={{ marginLeft: 4 }}>
              {`hoje · ${mealCount} ${mealCount === 1 ? 'refeição' : 'refeições'}`}
            </DSText>
          </View>
          {rows.map((r) => (
            <View key={r.label} style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
              <Icon name={r.icon} size={18} color={c.text.secondary} />
              <DSText style={{ flex: 1, fontSize: 13 }}>{r.label}</DSText>
              <DSText numeric style={{ fontFamily: fontFamily[700], fontSize: 12.5 }}>
                {r.total?.total != null ? `${formatNumber(r.total.total)} g` : '—'}
              </DSText>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}
