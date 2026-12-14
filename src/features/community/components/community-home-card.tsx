import { router } from 'expo-router';
import { Image, View } from 'react-native';

import { DSText, SectionHeader, useDS } from '@/ui/inoveo';
import { fontFamily } from '@/ui/inoveo/tokens';

import { useCommunitySummary } from '../api';
import { compactCount, initialsOf } from '../model/format';

const SIZE = 34;

/** Card "Comunidade" do Início (protótipo): até 4 avatares de pessoas ativas, "+N" e a frase; "Ver mais" abre a aba. */
export function CommunityHomeCard() {
  const { c } = useDS();
  const summary = useCommunitySummary();
  const avatars = summary.data?.avatars ?? [];
  const rest = Math.max(0, (summary.data?.membersActive ?? 0) - avatars.length);
  const ring = { width: SIZE, height: SIZE, borderRadius: SIZE / 2, borderWidth: 2, borderColor: c.surface.primary, backgroundColor: c.surface.elevated } as const;

  return (
    <View
      style={{
        borderRadius: 22,
        borderWidth: 1,
        borderColor: c.border.subtle,
        backgroundColor: c.surface.primary,
        paddingTop: 12,
        paddingHorizontal: 18,
        paddingBottom: 16,
        gap: 10,
      }}>
      <SectionHeader icon="group" title="Comunidade" action="Ver mais" onAction={() => router.push('/community')} />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        {avatars.length || rest ? (
          <>
            <View
              accessible
              accessibilityLabel={`${summary.data?.membersActive ?? 0} pessoas ativas na comunidade`}
              style={{ flexDirection: 'row', alignItems: 'center' }}>
              {avatars.map((person, i) => (
                <View key={person.id ?? i} style={[ring, { overflow: 'hidden', marginLeft: i ? -9 : 0, alignItems: 'center', justifyContent: 'center' }]}>
                  {person.avatarUrl ? (
                    <Image source={{ uri: person.avatarUrl }} style={{ width: SIZE, height: SIZE }} />
                  ) : (
                    <DSText style={{ fontFamily: fontFamily[700], fontSize: 12, color: c.brand.primary }}>{initialsOf(person.name)}</DSText>
                  )}
                </View>
              ))}
              {rest ? (
                <View style={[ring, { width: undefined, marginLeft: avatars.length ? -9 : 0, paddingHorizontal: 10, justifyContent: 'center' }]}>
                  <DSText style={{ fontFamily: fontFamily[700], fontSize: 12 }}>+{compactCount(rest)}</DSText>
                </View>
              ) : null}
            </View>
            <View style={{ width: 1, height: 30, backgroundColor: c.border.subtle }} />
          </>
        ) : null}
        <DSText style={{ flex: 1, fontSize: 12.5, lineHeight: 17, color: c.text.secondary }}>Pessoas evoluindo junto com você 💚</DSText>
      </View>
    </View>
  );
}
