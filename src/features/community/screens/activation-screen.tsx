import { useState } from 'react';
import { View } from 'react-native';

import { useToast } from '@/ui';
import { Avatar, Card, DSScreen, DSText, Icon, PrimaryButton, Press, Section, TextButton, TextField, Toggle, ds, useDS } from '@/ui/inoveo';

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


const VISIBILITY: { value: Visibility; title: string; detail: string; icon: 'lock-outline' | 'public' }[] = [
  { value: 'CLOSED', title: 'Fechado', detail: 'Você aprova cada pessoa que quer seguir você.', icon: 'lock-outline' },
  { value: 'OPEN', title: 'Aberto', detail: 'Qualquer pessoa da comunidade pode seguir você.', icon: 'public' },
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
    <DSScreen padding={ds.layout.screenMargin} gap={0}>
      <View style={{ paddingTop: ds.spacing.xl }}>
        <DSText variant="overline" tone="secondary">
          Comunidade
        </DSText>
        <View accessible accessibilityRole="header" accessibilityLabel="Encontre quem busca o mesmo." style={{ marginTop: ds.spacing.sm }}>
          <DSText variant="display">Encontre quem</DSText>
          <DSText variant="displayLight" tone="secondary">
            busca o mesmo.
          </DSText>
        </View>
        <DSText variant="text" tone="secondary" style={{ marginTop: ds.spacing.md }}>
          Antes de entrar, escolha como você aparece. Dá para mudar tudo depois em Conta.
        </DSText>
      </View>

      <View style={{ marginTop: ds.layout.sectionGap, gap: ds.layout.sectionGap }}>
        <Section title="Como você aparece">
          <Card style={{ flexDirection: 'row', alignItems: 'center', gap: ds.spacing.md }}>
            <Avatar initials={initialsOf(me.name)} uri={me.avatarUrl ?? undefined} size={48} />
            <View style={{ flex: 1 }}>
              <DSText variant="cardTitle" numberOfLines={1}>
                {me.name}
              </DSText>
              <DSText variant="meta">Nome da sua conta</DSText>
            </View>
          </Card>
          <TextField
            label="Uma frase sobre você (opcional)"
            placeholder="Ex.: voltando a treinar, foco em força"
            value={bio}
            onChangeText={setBio}
            maxLength={160}
            multiline
            hint={`${bio.length}/160`}
            style={{ minHeight: 88 }}
          />
        </Section>

        <Section title="Quem pode seguir você">
          <View accessibilityRole="radiogroup" style={{ gap: ds.layout.groupGap }}>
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
                    backgroundColor: c.layer.card,
                    borderRadius: ds.radius.card,
                    borderWidth: 1.5,
                    borderColor: selected ? c.brand.primary : 'transparent',
                    padding: ds.layout.cardPadding,
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: ds.spacing.md,
                  }}>
                  <Icon name={option.icon} size={22} color={selected ? c.brand.primary : c.text.secondary} />
                  <View style={{ flex: 1 }}>
                    <DSText variant="value">{option.title}</DSText>
                    <DSText variant="meta" style={{ marginTop: 2 }}>
                      {option.detail}
                    </DSText>
                  </View>
                  <View
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: 11,
                      borderWidth: 2,
                      borderColor: selected ? c.brand.primary : c.border.strong,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                    {selected ? <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: c.brand.primary }} /> : null}
                  </View>
                </Press>
              );
            })}
          </View>
        </Section>

        <Section title="O que mostrar no seu perfil">
          <DSText variant="meta" style={{ marginTop: -ds.spacing.xs }}>
            Vem do seu questionário. É assim que pessoas parecidas encontram você.
          </DSText>
          <Card style={{ paddingVertical: ds.spacing.xs }}>
            {loadingRows ? (
              <DSText variant="meta" style={{ paddingVertical: ds.layout.rowPaddingV }}>
                Carregando suas respostas...
              </DSText>
            ) : rows.length ? (
              rows.map((row) => (
                <Toggle
                  key={row.kind}
                  value={row.visible}
                  onChange={(visible) => setEdited(setKindVisible(interests, row.kind, visible))}
                  label={row.title}
                  detail={row.text}
                />
              ))
            ) : (
              <DSText variant="meta" style={{ paddingVertical: ds.layout.rowPaddingV }}>
                Seu questionário ainda não tem objetivo, modalidades ou nível. Quando tiver, você escolhe aqui o que mostrar.
              </DSText>
            )}
          </Card>
        </Section>

        <View style={{ flexDirection: 'row', gap: ds.spacing.md, alignItems: 'flex-start' }}>
          <Icon name="lock-outline" size={18} color={c.text.secondary} />
          <DSText variant="meta" style={{ flex: 1 }}>
            Peso, medidas, sono e alimentação nunca aparecem no seu perfil. Números só saem numa publicação, quando você escolher.
          </DSText>
        </View>
      </View>

      <View style={{ marginTop: ds.layout.sectionGap, gap: ds.spacing.sm, alignItems: 'center' }}>
        <PrimaryButton
          title="Entrar na comunidade"
          loading={save.isPending}
          loadingTitle="Entrando..."
          disabled={loadingRows}
          onPress={activate}
          style={{ alignSelf: 'stretch' }}
        />
        <TextButton title="Agora não" onPress={onLater} disabled={save.isPending} />
      </View>
    </DSScreen>
  );
}
