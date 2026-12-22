import type { PropsWithChildren, ReactNode } from 'react';
import { View } from 'react-native';

import { CommunityPrivacy } from '@/features/community';
import { Avatar, DSScreen, DSText, ds, Press, SecondaryButton, useDS } from '@/ui/inoveo';

/**
 * Conta em tela larga (web; mock "Conta" da página Versão web do canvas): a pessoa no topo e uma linha por assunto, com
 * o que é à esquerda e os controles à direita. O perfil fica sempre aberto.
 */
export function AccountWide({
  name,
  email,
  initials,
  error,
  profile,
  appearance,
  onSurvey,
  onFeedback,
  onSignOut,
  onDelete,
  version,
}: {
  name?: string;
  email?: string;
  initials: string;
  error?: string;
  profile: ReactNode;
  appearance: ReactNode;
  onSurvey: () => void;
  onFeedback?: () => void;
  onSignOut: () => void;
  onDelete: () => void;
  version?: string;
}) {
  const { c } = useDS();
  return (
    <DSScreen padding={ds.wide.margin} gap={40} bottomInset={72} maxWidth={ds.wide.content}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: ds.spacing.xl, paddingTop: 20 }}>
        <Avatar initials={initials} size={96} tone="ink" />
        <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
          <DSText variant="pageTitle" accessibilityRole="header" numberOfLines={1}>
            {name ?? ' '}
          </DSText>
          <DSText variant="text" tone="secondary" numberOfLines={1}>
            {email ?? ' '}
          </DSText>
        </View>
        <SecondaryButton title="Sair da conta" onPress={onSignOut} />
      </View>
      {error ? (
        <DSText variant="label" tone="error">
          {error}
        </DSText>
      ) : null}

      <View style={{ borderBottomWidth: 1, borderBottomColor: c.border.subtle }}>
        <SettingsRow title="Perfil" detail="Usado no seu treino e nas suas medidas. Nascimento e sexo são opcionais.">
          {profile}
        </SettingsRow>
        <SettingsRow title="Aparência" detail="Em Sistema, o app acompanha o tema do computador.">
          <View style={{ maxWidth: 420 }}>{appearance}</View>
        </SettingsRow>
        <SettingsRow title="Comunidade" detail="Treinos, medidas, sono e refeições só aparecem quando você compartilha.">
          <CommunityPrivacy bare />
        </SettingsRow>
        <SettingsRow title="Questionário inicial" detail="Objetivo, rotina e saúde.">
          <SecondaryButton title="Revisar respostas" onPress={onSurvey} style={{ alignSelf: 'flex-start' }} />
        </SettingsRow>
        {onFeedback ? (
          <SettingsRow title="Feedback" detail="Conte o que podemos melhorar.">
            <SecondaryButton title="Enviar feedback" onPress={onFeedback} style={{ alignSelf: 'flex-start' }} />
          </SettingsRow>
        ) : null}
        <SettingsRow title="Excluir conta" detail="Apaga seus dados de vez. Pede a sua senha.">
          <Press onPress={onDelete} accessibilityRole="button" style={{ alignSelf: 'flex-start', minHeight: 48, justifyContent: 'center' }}>
            <DSText variant="value" tone="error">
              Excluir minha conta
            </DSText>
          </Press>
        </SettingsRow>
      </View>
      {version ? <DSText variant="meta">{version}</DSText> : null}
    </DSScreen>
  );
}

function SettingsRow({ title, detail, children }: PropsWithChildren<{ title: string; detail: string }>) {
  const { c } = useDS();
  return (
    <View role="group" aria-label={title} style={{ flexDirection: 'row', gap: 56, paddingVertical: 32, borderTopWidth: 1, borderTopColor: c.border.subtle }}>
      <View style={{ flex: 1, minWidth: 0, gap: 6 }}>
        <DSText variant="sectionTitle" accessibilityRole="header">
          {title}
        </DSText>
        <DSText variant="label" tone="secondary">
          {detail}
        </DSText>
      </View>
      <View style={{ flex: 2.4, minWidth: 0 }}>{children}</View>
    </View>
  );
}
