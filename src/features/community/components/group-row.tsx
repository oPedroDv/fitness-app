import { View } from 'react-native';

import { DSText, Icon, Press, ds, useDS } from '@/ui/inoveo';

import type { Group } from '../api';
import { count } from '../model/format';

/** Linha de grupo (protótipo, chip Grupos): ícone, nome, "N membros · privado" e o botão Abrir. */
export function GroupRow({ group, onOpen }: { group: Group; onOpen?: () => void }) {
  const { c } = useDS();
  const isPrivate = group.privacy === 'private';
  return (
    <View style={{ backgroundColor: c.surface.primary, borderWidth: 1, borderColor: c.border.subtle, borderRadius: 18, paddingVertical: 12, paddingRight: 12, paddingLeft: 14, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: c.surface.elevated, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={isPrivate ? 'group' : 'fitness-center'} size={23} color={c.brand.primary} />
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <DSText style={{ fontFamily: ds.fontFamily[600], fontSize: 14 }} numberOfLines={1}>
          {group.name}
        </DSText>
        <DSText style={{ marginTop: 2, fontFamily: ds.fontFamily[500], fontSize: 11.5, color: c.text.secondary }}>
          {count(group.membersCount)} {group.membersCount === 1 ? 'membro' : 'membros'} · {isPrivate ? 'privado' : 'público'}
        </DSText>
      </View>
      {onOpen ? (
        <Press onPress={onOpen} accessibilityRole="button" accessibilityLabel={`Abrir ${group.name}`} pressedScale={0.96} style={{ height: 32, paddingHorizontal: 14, borderRadius: 10, backgroundColor: c.surface.elevated, justifyContent: 'center' }}>
          <DSText style={{ fontFamily: ds.fontFamily[700], fontSize: 12 }}>Abrir</DSText>
        </Press>
      ) : null}
    </View>
  );
}
