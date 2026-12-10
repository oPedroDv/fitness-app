import { useState, type PropsWithChildren } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Avatar } from './avatar';
import { BottomSheet } from './bottom-sheet';
import { IconButton, PrimaryButton, SecondaryButton, TextButton } from './buttons';
import { Card } from './card';
import { Chip, ChipGroup } from './chip';
import { Dialog } from './dialog';
import { EmptyState } from './empty-state';
import { CircularProgress, LinearProgress } from './progress';
import { SectionHeader } from './section-header';
import { SegmentedControl } from './segmented';
import { DSText } from './text';
import { TextField } from './text-field';
import { DSScheme, useDS } from './theme';
import { Toast } from './toast';
import { Toggle } from './toggle';
import { type Scheme, screenPadding } from './tokens';

/**
 * Página interna de componentes (critério de aceite da fase 1 do plano): todos os componentes base, nos dois temas e
 * em todos os estados. Só abre pelo endereço `/design-system`; nenhuma tela leva até aqui.
 */
export function DesignSystemShowcase() {
  const insets = useSafeAreaInsets();
  const [scheme, setScheme] = useState<Scheme>('dark');
  return (
    <DSScheme scheme={scheme}>
      <Gallery top={insets.top} scheme={scheme} onScheme={setScheme} />
    </DSScheme>
  );
}

function Gallery({ top, scheme, onScheme }: { top: number; scheme: Scheme; onScheme: (s: Scheme) => void }) {
  const { c } = useDS();
  const [chip, setChip] = useState('peso');
  const [chips, setChips] = useState<string[]>(['musc']);
  const [seg, setSeg] = useState<'t' | 'p' | 'd'>('t');
  const [rest, setRest] = useState(true);
  const [sheet, setSheet] = useState(false);
  const [dialog, setDialog] = useState<'ok' | 'danger' | null>(null);
  return (
    <ScrollView style={{ flex: 1, backgroundColor: c.background.primary }} contentContainerStyle={{ padding: screenPadding, paddingTop: top + 16, gap: 28, paddingBottom: 60 }}>
      <View style={{ gap: 12 }}>
        <DSText variant="titlePage">Componentes</DSText>
        <SegmentedControl
          accessibilityLabel="Tema"
          options={[
            { value: 'dark', label: 'Escuro' },
            { value: 'light', label: 'Claro' },
          ]}
          value={scheme}
          onChange={onScheme}
        />
      </View>

      <Block title="Tipografia (Geist)">
        <DSText variant="display">
          display 31 · Bom dia, <DSText variant="display" tone="brand">Pedro!</DSText>
        </DSText>
        <DSText variant="titlePage">title.page 32</DSText>
        <DSText variant="numberHero" numeric>78%</DSText>
        <DSText variant="titleCard">title.card 17</DSText>
        <DSText variant="numberCard" numeric>4.8k kg</DSText>
        <DSText variant="body">body 15 · texto corrido e campos</DSText>
        <DSText variant="label" tone="secondary">label 13 · rótulos</DSText>
        <DSText variant="caption" tone="tertiary">caption 12 · texto auxiliar</DSText>
      </Block>

      <Block title="Cores">
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {[
            ['bg', c.background.primary],
            ['bg 2', c.background.secondary],
            ['surface', c.surface.primary],
            ['elevated', c.surface.elevated],
            ['brand', c.brand.primary],
            ['brand 2', c.brand.secondary],
            ['sucesso', c.feedback.success],
            ['aviso', c.feedback.warning],
            ['erro', c.feedback.error],
            ['energia', c.data.energy],
            ['hidratação', c.data.hydration],
          ].map(([name, color]) => (
            <View key={name} style={{ width: 70, gap: 4 }}>
              <View style={{ height: 40, borderRadius: 10, backgroundColor: color, borderWidth: 1, borderColor: c.border.strong }} />
              <DSText variant="captionSm" tone="secondary">{name}</DSText>
            </View>
          ))}
        </View>
      </Block>

      <Block title="PrimaryButton">
        <PrimaryButton title="Iniciar treino" icon="play-arrow" onPress={() => {}} />
        <PrimaryButton title="Iniciar treino" loading loadingTitle="Preparando…" />
        <PrimaryButton title="Salvo" done />
        <PrimaryButton title="Desabilitado" disabled />
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <PrimaryButton title="Registrar" size="md" onPress={() => {}} />
          <PrimaryButton title="Registrar" size="md" loading />
        </View>
      </Block>

      <Block title="SecondaryButton · TextButton">
        <SecondaryButton title="Continuar treinando" onPress={() => {}} />
        <SecondaryButton title="Salvando" loading loadingTitle="Salvando…" />
        <SecondaryButton title="Concluído" done />
        <SecondaryButton title="Desabilitado" disabled />
        <SecondaryButton title="Excluir sessão" danger onPress={() => {}} />
        <TextButton title="Esqueci minha senha" onPress={() => {}} />
      </Block>

      <Block title="IconButton · Avatar">
        <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          <IconButton icon="arrow-back" accessibilityLabel="Voltar" onPress={() => {}} />
          <IconButton icon="notifications-none" variant="outline" badge accessibilityLabel="Notificações" onPress={() => {}} />
          <IconButton icon="favorite" selected accessibilityLabel="Selecionado" onPress={() => {}} />
          <IconButton icon="close" disabled accessibilityLabel="Desabilitado" />
          <Avatar initials="PS" accessibilityLabel="Pedro" />
          <Avatar initials="AL" size={36} />
        </View>
      </Block>

      <Block title="Card · SectionHeader">
        <Card size="lg">
          <SectionHeader title="Sua nutrição" icon="restaurant" action="Ver detalhes" onAction={() => {}} />
        </Card>
        <Card onPress={() => {}} accessibilityLabel="Card tocável">
          <DSText variant="titleCard">Card tocável</DSText>
          <DSText variant="caption" tone="secondary">Encolhe ao pressionar</DSText>
        </Card>
        <Card selected onPress={() => {}} accessibilityLabel="Card selecionado">
          <DSText variant="titleCard">Card selecionado</DSText>
        </Card>
        <Card size="sm">
          <DSText variant="numberCard" numeric>1h 12min</DSText>
          <DSText variant="caption" tone="secondary">Tempo ativo</DSText>
        </Card>
      </Block>

      <Block title="LinearProgress · CircularProgress">
        <LinearProgress percent={67} accessibilityLabel="67%" />
        <LinearProgress percent={40} height={5} color={c.data.hydration} accessibilityLabel="40%" />
        <View style={{ flexDirection: 'row', gap: 16 }}>
          <CircularProgress percent={72} label="72%" caption="concluído" />
          <CircularProgress percent={0} label="0%" />
          <CircularProgress percent={100} label="100%" />
        </View>
      </Block>

      <Block title="Chip">
        <ChipGroup
          scroll
          options={[
            { value: 'peso', label: 'Peso corporal' },
            { value: 'gordura', label: 'Percentual de gordura' },
            { value: 'cintura', label: 'Cintura' },
            { value: 'quadril', label: 'Quadril' },
          ]}
          value={chip}
          onChange={setChip}
        />
        <ChipGroup
          options={[
            { value: 'musc', label: 'Musculação' },
            { value: 'func', label: 'Funcional' },
            { value: 'corrida', label: 'Corrida' },
          ]}
          values={chips}
          onChange={(v) => setChips((list) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]))}
        />
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Chip label="Desabilitado" disabled />
        </View>
      </Block>

      <Block title="SegmentedControl · Toggle">
        <SegmentedControl
          accessibilityLabel="Histórico"
          options={[
            { value: 't', label: 'Treinos' },
            { value: 'p', label: 'Progresso' },
            { value: 'd', label: 'Diário', disabled: false },
          ]}
          value={seg}
          onChange={setSeg}
        />
        <Toggle label="Dia de descanso" detail="Pausa planejada, sem treino" value={rest} onChange={setRest} />
        <Toggle label="Desabilitado" value={false} onChange={() => {}} disabled />
      </Block>

      <Block title="TextField">
        <TextField label="E-mail" placeholder="voce@email.com" keyboardType="email-address" autoCapitalize="none" />
        <TextField label="Senha" placeholder="••••••••" secureTextEntry hint="Mínimo de 8 caracteres" />
        <TextField label="Altura" defaultValue="abc" error="Informe a altura em metros, como 1,75." />
        <TextField label="Desabilitado" defaultValue="—" disabled />
        <TextField label="Observações" multiline placeholder="Opcional" />
      </Block>

      <Block title="BottomSheet · Dialog · Toast">
        <SecondaryButton title="Abrir folha" onPress={() => setSheet(true)} />
        <SecondaryButton title="Abrir diálogo" onPress={() => setDialog('ok')} />
        <SecondaryButton title="Abrir diálogo de exclusão" danger onPress={() => setDialog('danger')} />
        <Toast message="Sessão registrada" />
      </Block>

      <Block title="EmptyState">
        <EmptyState message="Nenhuma refeição registrada neste dia." />
        <EmptyState message="Monte seu primeiro plano de treino.">
          <PrimaryButton title="Novo plano" size="md" onPress={() => {}} />
        </EmptyState>
      </Block>

      <BottomSheet visible={sheet} onClose={() => setSheet(false)} title="Registrar">
        <DSText tone="secondary">Conteúdo da folha.</DSText>
        <PrimaryButton title="Fechar" onPress={() => setSheet(false)} style={{ marginTop: 12 }} />
      </BottomSheet>
      <Dialog
        visible={dialog !== null}
        title={dialog === 'danger' ? 'Excluir sessão?' : 'Finalizar sessão?'}
        message={dialog === 'danger' ? 'A sessão será removida do histórico.' : 'As séries marcadas serão registradas.'}
        action={dialog === 'danger' ? 'Excluir' : 'Finalizar'}
        danger={dialog === 'danger'}
        onConfirm={() => setDialog(null)}
        onCancel={() => setDialog(null)}
      />
    </ScrollView>
  );
}

function Block({ title, children }: PropsWithChildren<{ title: string }>) {
  return (
    <View style={{ gap: 12 }}>
      <DSText variant="label" tone="tertiary" accessibilityRole="header">
        {title.toUpperCase()}
      </DSText>
      {children}
    </View>
  );
}
