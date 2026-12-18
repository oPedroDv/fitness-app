import { View } from 'react-native';

import { cardSurface, DSText, Icon, Press, ds, useDS } from '@/ui/inoveo';

import type { Group } from '../api';
import { count } from '../model/format';

/** Linha de grupo (protótipo, chip Grupos): ícone, nome, "N membros · privado" e o botão Abrir. Sem borda (ADR 0004 do app). */
export function GroupRow({ group, onOpen }: { group: Group; onOpen?: () => void }) {
  const { c } = useDS();
  const isPrivate = group.privacy === 'private';
  return (
    <View style={{ ...cardSurface(c), paddingVertical: ds.layout.rowPaddingV, paddingRight: ds.spacing.md, paddingLeft: ds.layout.rowPaddingH, flexDirection: 'row', alignItems: 'center', gap: ds.spacing.md }}>
      <View style={{ width: 44, height: 44, borderRadius: ds.radius.control, backgroundColor: ds.alpha(c.data.community, 0.16), alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={isPrivate ? 'group' : 'fitness-center'} size={22} color={c.data.community} />
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <DSText variant="text" numberOfLines={1}>
          {group.name}
        </DSText>
        <DSText variant="meta" style={{ marginTop: 2 }}>
          {count(group.membersCount)} {group.membersCount === 1 ? 'membro' : 'membros'} · {isPrivate ? 'privado' : 'público'}
        </DSText>
      </View>
      {onOpen ? (
        <Press onPress={onOpen} accessibilityRole="button" accessibilityLabel={`Abrir ${group.name}`} pressedScale={0.96} style={{ height: 36, paddingHorizontal: 16, borderRadius: ds.radius.pill, backgroundColor: c.layer.raised, justifyContent: 'center' }}>
          <DSText variant="meta" tone="primary">
            Abrir
          </DSText>
        </Press>
      ) : null}
    </View>
  );
}
