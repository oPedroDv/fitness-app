import { View } from 'react-native';

import { cardSurface, DSText, ds, Icon, type IconName, Press, SkeletonText, Sparkline, useDS } from '@/ui/inoveo';

/**
 * Indicador do Início (protótipo): ícone, valor (número de card 22 com a unidade em metadado), rótulo em até duas linhas
 * e minigráfico no pé, ambos na cor do tipo de dado (`color`; ADR 0004 do app). Card compacto: espaço interno 12,
 * para os três caberem em linha. Em telas estreitas o valor encolhe para caber (celular).
 */
export function MetricCard({
  icon,
  color,
  value,
  unit,
  label,
  trend,
  loading,
  onPress,
}: {
  icon: IconName;
  color: string;
  value: string;
  unit?: string;
  label: string;
  trend: number[];
  /** Esqueleto no valor e no rótulo enquanto carrega (microinteração 5); o card mantém a altura. */
  loading?: boolean;
  onPress: () => void;
}) {
  const { c } = useDS();
  return (
    <Press
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={loading ? `${label}: carregando` : `${label}: ${value}${unit ? ` ${unit}` : ''}`}
      accessibilityState={{ busy: !!loading }}
      pressedScale={0.97}
      style={{
        flex: 1,
        minWidth: 0,
        ...cardSurface(c),
        height: 132,
        overflow: 'hidden',
        padding: ds.spacing.md,
      }}>
      <Icon name={icon} size={20} color={color} />
      {loading ? (
        <>
          <SkeletonText variant="numberMedium" width="60%" style={{ marginTop: ds.spacing.sm }} />
          <SkeletonText variant="meta" width="80%" style={{ marginTop: 2 }} />
        </>
      ) : (
        <>
          <View style={{ marginTop: ds.spacing.sm }}>
            <DSText variant="numberMedium" numeric numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75}>
              {value}
              {unit ? <DSText variant="meta" tone="primary">{` ${unit}`}</DSText> : null}
            </DSText>
          </View>
          <DSText variant="meta" numberOfLines={2} style={{ marginTop: 2 }}>
            {label}
          </DSText>
          <Sparkline values={trend} color={color} />
        </>
      )}
    </Press>
  );
}
