import { Icon, type IconName } from './icon';
import { Press } from './press';
import { DSText } from './text';
import { useDS } from './theme';
import { fontFamily, radius } from './tokens';

/** Ação de seção do protótipo ("Novo", "Registrar"): pílula de 36, `layer.raised` (ADR 0004), ícone 18 e 13·700. */
export function PillButton({ title, icon = 'add', onPress, accessibilityLabel }: { title: string; icon?: IconName; onPress: () => void; accessibilityLabel?: string }) {
  const { c } = useDS();
  return (
    <Press
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      style={{ height: 36, paddingHorizontal: 14, borderRadius: radius.pill, backgroundColor: c.layer.raised, flexDirection: 'row', alignItems: 'center', gap: 4 }}>
      <Icon name={icon} size={18} color={c.text.primary} />
      <DSText style={{ fontFamily: fontFamily[700], fontSize: 13 }}>{title}</DSText>
    </Press>
  );
}
