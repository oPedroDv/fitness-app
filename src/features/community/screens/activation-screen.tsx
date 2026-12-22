import { useState } from 'react';
import { TextInput, View } from 'react-native';

import { useToast } from '@/ui';
import { Avatar, cardSurface, DSScreen, DSText, Icon, Press, Toggle, ds, useDS } from '@/ui/inoveo';

import { useInterestSuggestions, useSaveCommunityMe } from '../api';
import {
  cleanBio,
  interestRows,
  interestsFromSuggestions,
  interestLabel,
  interestsOf,
  setKindVisible,
  type CommunityMe,
  type Interest,
  type Visibility,
} from '../model/activation';
import { initialsOf } from '../model/format';

const VISIBILITY: { value: Visibility; title: string; detail: string }[] = [
  { value: 'CLOSED', title: 'Fechado', detail: 'Você aprova cada pessoa que quer seguir você.' },
  { value: 'OPEN', title: 'Aberto', detail: 'Qualquer pessoa da comunidade pode seguir você.' },
];

/**
 * Ativação da Comunidade (F-01, UC-CM-23..25; protótipo `ComAtivacao.dc.html`): como a pessoa aparece, quem pode
 * segui-la e o que do questionário fica à mostra. Fechado é o padrão; o nível começa escondido. "Agora não" volta para o
 * feed dos squads, com o atalho para ativar depois.
 */
export function ActivationScreen({ me, onLater }: { me: CommunityMe; onLater: () => void }) {
  const { c } = useDS();
  const toast = useToast();
  const hasInterests = !!me.interests?.length;
  const suggestions = useInterestSuggestions(!hasInterests);
  const save = useSaveCommunityMe();
  const [bio, setBio] = useState(me.bio ?? '');
  const [visibility, setVisibility] = useState<Visibility>(me.visibility ?? 'CLOSED');
  // Sem interesses salvos, a lista vem do questionário até a pessoa mexer em algum interruptor.
  const [edited, setEdited] = useState<Interest[] | null>(() => (hasInterests ? interestsOf(me) : null));
  const interests = edited ?? interestsFromSuggestions(suggestions.data);

  const rows = interestRows(interests, interestLabel);
  const loadingRows = !hasInterests && suggestions.isPending;

  const activate = () =>
    save.mutate(
      { activate: true, visibility, bio: cleanBio(bio) ?? undefined, interests },
      { onError: (error) => toast(error.message) },
    );

  return (
    <DSScreen padding={ds.layout.screenMargin} gap={26}>
      <View style={{ paddingTop: ds.spacing.md }}>
        <DSText variant="unit" tone="secondary">
          Comunidade
        </DSText>
        <View accessible accessibilityRole="header" accessibilityLabel="Encontre quem busca o mesmo." style={{ marginTop: 10 }}>
          <DSText variant="challengeTitle" style={{ lineHeight: 41 }}>
            Encontre quem
          </DSText>
          <DSText variant="challengeTitleLight" tone="secondary" style={{ lineHeight: 41 }}>
            busca o mesmo.
          </DSText>
        </View>
        <DSText variant="text" tone="secondary" style={{ marginTop: 14, lineHeight: 23 }}>
          Antes de entrar, escolha como você aparece. Dá para mudar tudo depois em Conta.
        </DSText>
      </View>

      <View style={{ gap: 10 }}>
        <DSText variant="sectionLabel" accessibilityRole="header">
          Como você aparece
        </DSText>
        <View style={{ ...cardSurface(c), borderRadius: 20, paddingVertical: 16, paddingHorizontal: ds.layout.rowPaddingH, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          {me.avatarUrl ? (
            <Avatar initials={initialsOf(me.name)} uri={me.avatarUrl} size={48} />
          ) : (
            <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: ds.fixed.pulse.fill, alignItems: 'center', justifyContent: 'center' }}>
              <DSText variant="fractionSmall" style={{ color: ds.fixed.pulse.onFill }}>
                {initialsOf(me.name)}
              </DSText>
            </View>
          )}
          <View style={{ flex: 1, gap: 2 }}>
            <DSText variant="cardTitle" numberOfLines={1}>
              {me.name}
            </DSText>
            <DSText variant="meta">Nome da sua conta</DSText>
          </View>
        </View>
        <View style={{ gap: 8 }}>
          <DSText variant="label" tone="secondary">
            Uma frase sobre você (opcional)
          </DSText>
          <TextInput
            value={bio}
            onChangeText={setBio}
            placeholder="Ex.: voltando a treinar, foco em força"
            placeholderTextColor={c.text.tertiary}
            accessibilityLabel="Uma frase sobre você (opcional)"
            maxLength={160}
            multiline
            numberOfLines={2}
            textAlignVertical="top"
            style={{ ...ds.type.text, ...cardSurface(c), minHeight: 72, borderRadius: 16, paddingVertical: 14, paddingHorizontal: 16, color: c.text.primary }}
          />
        </View>
      </View>

      <View style={{ gap: 10 }}>
        <DSText variant="sectionLabel" accessibilityRole="header">
          Quem pode seguir você
        </DSText>
        <View accessibilityRole="radiogroup" accessibilityLabel="Quem pode seguir você" style={{ flexDirection: 'row', gap: 10 }}>
          {VISIBILITY.map((option) => {
            const selected = visibility === option.value;
            return (
              <Press
                key={option.value}
                onPress={() => setVisibility(option.value)}
                accessibilityRole="radio"
                accessibilityLabel={`${option.title}. ${option.detail}`}
                accessibilityState={{ selected }}
                pressedScale={0.98}
                style={{
                  flex: 1,
                  ...cardSurface(c),
                  borderRadius: 20,
                  borderWidth: 2,
                  borderColor: selected ? c.text.primary : 'transparent',
                  padding: 16,
                  gap: 8,
                }}>
                <View
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: 11,
                    borderWidth: selected ? 2 : 1.5,
                    borderColor: selected ? c.text.primary : c.border.strong,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}>
                  {selected ? <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: c.text.primary }} /> : null}
                </View>
                <DSText variant="value">{option.title}</DSText>
                <DSText variant="meta">{option.detail}</DSText>
              </Press>
            );
          })}
        </View>
      </View>

      <View style={{ gap: 10 }}>
        <View style={{ gap: 2 }}>
          <DSText variant="sectionLabel" accessibilityRole="header">
            O que mostrar no seu perfil
          </DSText>
          <DSText variant="meta">Vem do seu questionário. É assim que pessoas parecidas encontram você.</DSText>
        </View>
        <View style={{ ...cardSurface(c), borderRadius: 20, overflow: 'hidden' }}>
          {loadingRows ? (
            <DSText variant="meta" style={{ paddingVertical: 14, paddingHorizontal: ds.layout.rowPaddingH }}>
              Carregando suas respostas...
            </DSText>
          ) : rows.length ? (
            rows.map((row, i) => (
              <Toggle
                key={row.kind}
                value={row.visible}
                onChange={(visible) => setEdited(setKindVisible(interests, row.kind, visible))}
                overline={row.title}
                label={row.text}
                style={{ paddingHorizontal: ds.layout.rowPaddingH, borderTopWidth: i ? 1 : 0, borderTopColor: c.border.subtle }}
              />
            ))
          ) : (
            <DSText variant="meta" style={{ paddingVertical: 14, paddingHorizontal: ds.layout.rowPaddingH }}>
              Seu questionário ainda não tem objetivo, modalidades ou nível. Quando tiver, você escolhe aqui o que mostrar.
            </DSText>
          )}
        </View>
        <View style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start', paddingVertical: 4, paddingHorizontal: 2 }}>
          <View style={{ marginTop: 1 }}>
            <Icon name="lock-outline" size={18} color={c.text.secondary} />
          </View>
          <DSText variant="textSmall" tone="secondary" style={{ flex: 1, lineHeight: 20 }}>
            Peso, medidas, sono e alimentação nunca aparecem no seu perfil. Números só saem numa publicação, quando você escolher.
          </DSText>
        </View>
      </View>

      <View style={{ gap: 6 }}>
        <Press
          onPress={activate}
          disabled={loadingRows || save.isPending}
          accessibilityRole="button"
          accessibilityState={{ busy: save.isPending }}
          style={{ height: 60, borderRadius: 30, backgroundColor: ds.fixed.pulse.fill, alignItems: 'center', justifyContent: 'center' }}>
          <DSText variant="cardTitle" style={{ color: ds.fixed.pulse.onFill }}>
            {save.isPending ? 'Entrando...' : 'Entrar na comunidade'}
          </DSText>
        </Press>
        <Press onPress={onLater} disabled={save.isPending} accessibilityRole="button" pressedScale={1} style={{ height: 48, alignItems: 'center', justifyContent: 'center' }}>
          <DSText variant="sectionLabel" tone="secondary">
            Agora não
          </DSText>
        </Press>
      </View>
    </DSScreen>
  );
}
