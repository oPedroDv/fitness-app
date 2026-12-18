import { router } from 'expo-router';
import { Image, View } from 'react-native';

import { Card, CardHeader, DSText, ds, useDS } from '@/ui/inoveo';

import { useCommunitySummary } from '../api';
import { compactCount, initialsOf } from '../model/format';

const SIZE = 34;

/**
 * Card "Comunidade" do Início (protótipo): até 4 avatares de pessoas ativas, "+N" e a frase; "Ver mais" abre a aba.
 * Card padrão, ícone na cor de comunidade e a contagem de pessoas ativas no lugar do emoji (ADR 0004 do app).
 */
export function CommunityHomeCard() {
  const { c } = useDS();
  const summary = useCommunitySummary();
  const avatars = summary.data?.avatars ?? [];
  const active = summary.data?.membersActive ?? 0;
  const rest = Math.max(0, active - avatars.length);
  const ring = { width: SIZE, height: SIZE, borderRadius: SIZE / 2, borderWidth: 2, borderColor: c.layer.card, backgroundColor: c.layer.raised } as const;

  return (
    <Card level="standard" style={{ gap: ds.spacing.md }}>
      <CardHeader icon="group" iconColor={c.data.community} title="Comunidade" action="Ver mais" onAction={() => router.push('/community')} />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: ds.spacing.md }}>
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
                    <DSText variant="overline">{initialsOf(person.name)}</DSText>
                  )}
                </View>
              ))}
              {rest ? (
                <View style={[ring, { width: undefined, marginLeft: avatars.length ? -9 : 0, paddingHorizontal: 10, justifyContent: 'center' }]}>
                  <DSText variant="overline" tone="primary">
                    +{compactCount(rest)}
                  </DSText>
                </View>
              ) : null}
            </View>
            <View style={{ width: 1, height: 30, backgroundColor: c.border.subtle }} />
          </>
        ) : null}
        <DSText variant="meta" style={{ flex: 1 }}>
          {active
            ? `${compactCount(active)} ${active === 1 ? 'pessoa ativa' : 'pessoas ativas'} na comunidade. Veja o que estão treinando.`
            : 'Publique seu treino e acompanhe quem treina com você.'}
        </DSText>
      </View>
    </Card>
  );
}
