import { ActivityIndicator, View } from 'react-native';

import { useToast } from '@/ui';
import { BottomSheet, DSText, PrimaryButton, TextButton, useDS } from '@/ui/inoveo';

import { useGroup, useSquadActions } from '../api';
import { parseRules } from '../model/groups';

/**
 * "Antes de entrar" (mock "ComGrupo"): entrar em grupo público pede aceitar as regras (C4). As regras vêm do detalhe
 * do grupo, uma por linha.
 */
export function JoinGroupSheet({ groupId, onClose, onJoined }: { groupId: string | null; onClose: () => void; onJoined?: () => void }) {
  const { c } = useDS();
  const toast = useToast();
  const group = useGroup(groupId ?? undefined);
  const { enter } = useSquadActions();
  const rules = parseRules(group.data?.rules);

  return (
    <BottomSheet visible={!!groupId} onClose={onClose} title="Antes de entrar">
      <View style={{ gap: 14 }}>
        <DSText variant="commentText" tone="secondary" style={{ lineHeight: 21 }}>
          Este grupo é público: membros da comunidade leem as conversas. Combinados do grupo:
        </DSText>
        {group.isPending ? <ActivityIndicator color={c.text.secondary} /> : null}
        {rules.map((rule, i) => (
          <View key={i} style={{ flexDirection: 'row', gap: 12 }}>
            <DSText variant="sectionLabel" tone="secondary" numeric style={{ width: 18 }}>
              {String(i + 1)}
            </DSText>
            <DSText variant="commentText" style={{ flex: 1, lineHeight: 21 }}>
              {rule}
            </DSText>
          </View>
        ))}
        <PrimaryButton
          size="sheet"
          title="Concordo e quero entrar"
          loading={enter.isPending}
          disabled={!groupId || group.isPending}
          style={{ marginTop: 6 }}
          onPress={() =>
            enter.mutate(groupId!, {
              onSuccess: () => {
                onClose();
                onJoined?.();
              },
              onError: (error) => toast(error.message),
            })
          }
        />
        <TextButton title="Agora não" onPress={onClose} style={{ alignSelf: 'center' }} />
      </View>
    </BottomSheet>
  );
}
