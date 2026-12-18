import type { ReactNode } from 'react';
import { View } from 'react-native';

import { Icon, type IconName } from './icon';
import { Press } from './press';
import { Skeleton, SkeletonText } from './skeleton';
import { DSText } from './text';
import { useDS } from './theme';
import { alpha, layout, radius } from './tokens';

/**
 * Linha de lista dentro de `Card level="list"` (ADR 0004): ícone opcional num quadrado (na cor do tipo de dado,
 * `iconColor`, com fundo da mesma cor a 16%; sem ela, neutro), título `text`, metadado
 * `meta` (e uma segunda linha, `detail`) e, à direita, `trailing` ou a seta quando a linha é tocável. `divider` desenha
 * a divisória acima (use em todas menos na primeira).
 */
export function ListRow({
  title,
  meta,
  detail,
  icon,
  iconColor,
  trailing,
  onPress,
  divider,
  accessibilityLabel,
}: {
  title: string;
  meta?: string;
  detail?: string;
  icon?: IconName;
  iconColor?: string;
  trailing?: ReactNode;
  onPress?: () => void;
  divider?: boolean;
  accessibilityLabel?: string;
}) {
  const { c } = useDS();
  const body = (
    <>
      {icon ? (
        <View style={{ width: 40, height: 40, borderRadius: radius.control, backgroundColor: iconColor ? alpha(iconColor, 0.16) : c.layer.raised, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name={icon} size={20} color={iconColor ?? c.text.secondary} />
        </View>
      ) : null}
      <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
        <DSText variant="text" numberOfLines={1}>
          {title}
        </DSText>
        {meta ? (
          <DSText variant="meta" numberOfLines={1}>
            {meta}
          </DSText>
        ) : null}
        {detail ? (
          <DSText variant="meta" numeric numberOfLines={1}>
            {detail}
          </DSText>
        ) : null}
      </View>
      {trailing ?? (onPress ? <Icon name="chevron-right" size={20} color={c.text.secondary} /> : null)}
    </>
  );
  const style = {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 12,
    minHeight: 56,
    paddingVertical: layout.rowPaddingV,
    paddingHorizontal: layout.rowPaddingH,
    borderTopWidth: divider ? 1 : 0,
    borderTopColor: c.border.subtle,
  };
  if (onPress) {
    return (
      <Press onPress={onPress} pressedScale={1} accessibilityRole="button" accessibilityLabel={accessibilityLabel ?? [title, meta, detail].filter(Boolean).join(', ')} style={style}>
        {body}
      </Press>
    );
  }
  return <View style={style}>{body}</View>;
}

/**
 * Esqueleto de `ListRow` (microinteração 5): mesmas medidas da linha real. `lines` = título mais quantas linhas de
 * metadado (1 a 3); `icon` reserva o quadrado do ícone.
 */
export function ListRowSkeleton({ icon = true, lines = 2, divider }: { icon?: boolean; lines?: 1 | 2 | 3; divider?: boolean }) {
  const { c } = useDS();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        minHeight: 56,
        paddingVertical: layout.rowPaddingV,
        paddingHorizontal: layout.rowPaddingH,
        borderTopWidth: divider ? 1 : 0,
        borderTopColor: c.border.subtle,
      }}>
      {icon ? <Skeleton width={40} height={40} radius={radius.control} /> : null}
      <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
        <SkeletonText variant="text" width="55%" />
        {lines > 1 ? <SkeletonText variant="meta" width="40%" /> : null}
        {lines > 2 ? <SkeletonText variant="meta" width="30%" /> : null}
      </View>
    </View>
  );
}
