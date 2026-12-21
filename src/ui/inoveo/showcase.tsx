import { useState, type PropsWithChildren } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Avatar } from './avatar';
import { BottomSheet } from './bottom-sheet';
import { IconButton, PrimaryButton, SecondaryButton, TextButton } from './buttons';
import { Card } from './card';
import { CardHeader } from './card-header';
import { Chip, ChipGroup } from './chip';
import { Dialog } from './dialog';
import { EmptyState } from './empty-state';
import { Icon } from './icon';
import { BladeProgress, BladeWeek, Capsule, Metric } from './instrument';
import { ListRow } from './list-row';
import { CircularProgress, LinearProgress } from './progress';
import { Section } from './section';
import { SegmentedControl } from './segmented';
import { DSText } from './text';
import { TextField } from './text-field';
import { DSScheme, useDS } from './theme';
import { Toast } from './toast';
import { Toggle } from './toggle';
import { alpha, layout, type Scheme, spacing, type TypeName } from './tokens';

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
    <ScrollView style={{ flex: 1, backgroundColor: c.background.primary }} contentContainerStyle={{ padding: layout.screenMargin, paddingTop: top + 16, gap: 28, paddingBottom: 60 }}>
      <View style={{ gap: 12 }}>
        <DSText variant="pageTitle">Componentes</DSText>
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

      <Block title="Instrumento (ADR 0005) · Métrica, Lâmina e Cápsula">
        <Card level="hero">
          <Metric size="numeral" value="78,4" unit="kg" label="Peso hoje" />
          <View style={{ height: 20 }} />
          <BladeWeek values={[42, 0, 55, 38, 0, 0, 0]} labels={['S', 'T', 'Q', 'Q', 'S', 'S', 'D']} today={4} accessibilityLabel="3 treinos nesta semana" />
        </Card>
        <Card>
          <View style={{ flexDirection: 'row', gap: 24 }}>
            <Metric size="medium" value="1.840" unit="kcal" label="Consumidas" />
            <Metric size="medium" value="3" unit="de 4" label="Treinos" accent />
          </View>
          <View style={{ height: 16 }} />
          <BladeProgress value={3} max={4} accessibilityLabel="Meta da semana: 3 de 4 treinos" />
        </Card>
        <Capsule>
          <Metric size="large" value="01:24" label="Descanso · Supino reto" onCapsule />
        </Capsule>
      </Block>

      <Block title="Hierarquia (ADR 0004) · papéis de texto">
        {ROLES.map(([variant, size, sample]) => (
          <View key={variant} style={{ gap: 2 }}>
            <DSText variant="meta" tone="tertiary">{`${variant} · ${size}`}</DSText>
            <DSText variant={variant} numeric={variant.startsWith('number')}>
              {sample}
            </DSText>
          </View>
        ))}
      </Block>

      <Block title="Hierarquia · espaço (4 · 8 · 12 · 16 · 24 · 32)">
        {Object.entries(spacing).map(([name, value]) => (
          <View key={name} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={{ width: value * 4, height: 12, borderRadius: 3, backgroundColor: c.text.tertiary }} />
            <DSText variant="meta">{`${name} · ${value}`}</DSText>
          </View>
        ))}
        <DSText variant="meta">Dentro do card 16 · entre cards do grupo 12 · entre seções 32 · margem 20</DSText>
      </Block>

      <Block title="Hierarquia · níveis de card">
        <Card level="hero">
          <DSText variant="overline">hero · destaque, um por tela</DSText>
          <DSText variant="numberMedium" style={{ marginTop: 6 }}>Força · corpo inteiro</DSText>
          <DSText variant="meta" style={{ marginTop: 4 }}>Espaço 20, brilho e borda verdes</DSText>
        </Card>
        <Card level="standard">
          <CardHeader overline="standard · padrão" title="Sua nutrição" icon="restaurant" iconColor={c.data.energy} action="Ver detalhes" onAction={() => {}} />
          <DSText variant="text" style={{ marginTop: 8 }}>Espaço 16, ícone e ação neutros.</DSText>
        </Card>
        <Card level="list">
          <ListRow icon="fitness-center" iconColor={c.data.training} title="list · linhas com divisória" meta="Linha 12 × 16" onPress={() => {}} />
          <ListRow icon="history" iconColor={c.data.time} title="Treino de ontem" meta="45 min · 6 exercícios" onPress={() => {}} divider />
          <ListRow icon="lock-outline" title="Sem toque" meta="trailing opcional" trailing={<DSText variant="meta">72,5 kg</DSText>} divider />
        </Card>
      </Block>

      <Block title="Hierarquia · exemplo de tela">
        <View style={{ gap: layout.sectionGap }}>
          <DSText variant="greeting">
            Boa tarde, <DSText variant="greeting" tone="brand">Pedro!</DSText>
          </DSText>
          <Section title="Hoje">
            <Card level="hero">
              <DSText variant="overline">Seu treino de hoje</DSText>
              <DSText variant="numberMedium" style={{ marginTop: 6 }}>Força · corpo inteiro</DSText>
              <DSText variant="meta" style={{ marginTop: 4 }}>cerca de 45 min · 6 exercícios</DSText>
              <PrimaryButton title="Iniciar treino" icon="play-arrow" size="md" onPress={() => {}} style={{ marginTop: 16, alignSelf: 'flex-start', paddingHorizontal: 22 }} />
            </Card>
          </Section>
          <Section title="Sua semana" action="Ver tudo" onAction={() => {}}>
            <View style={{ flexDirection: 'row', gap: layout.groupGap }}>
              {[
                ['3', 'treinos'],
                ['2h 10', 'tempo'],
                ['72,5', 'kg'],
              ].map(([value, label]) => (
                <Card key={label} level="standard" style={{ flex: 1 }}>
                  <DSText variant="numberMedium" numeric>{value}</DSText>
                  <DSText variant="meta">{label}</DSText>
                </Card>
              ))}
            </View>
            <LinearProgress percent={60} accessibilityLabel="60% da semana" />
          </Section>
          <Section title="Atalhos">
            <Card level="list">
              <ListRow icon="restaurant" iconColor={c.data.energy} title="Registrar refeição" onPress={() => {}} />
              <ListRow icon="bedtime" iconColor={c.data.hydration} title="Registrar sono" meta="Última noite: 7 h" onPress={() => {}} divider />
            </Card>
          </Section>
        </View>
      </Block>

      <Block title="Cores">
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {[
            ['fundo', c.background.primary],
            ['card', c.layer.card],
            ['elevado', c.layer.raised],
            ['brand', c.brand.primary],
            ['brand 2', c.brand.secondary],
            ['sucesso', c.feedback.success],
            ['aviso', c.feedback.warning],
            ['erro', c.feedback.error],
          ].map(([name, color]) => (
            <View key={name} style={{ width: 70, gap: 4 }}>
              <View style={{ height: 40, borderRadius: 10, backgroundColor: color, borderWidth: 1, borderColor: c.border.strong }} />
              <DSText variant="meta">{name}</DSText>
            </View>
          ))}
        </View>
      </Block>

      <Block title="Cor por tipo de dado (ícones)">
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
          {(
            [
              ['local-fire-department', 'calorias', c.data.energy],
              ['fitness-center', 'treino', c.data.training],
              ['schedule', 'tempo', c.data.time],
              ['monitor-weight', 'corpo', c.data.body],
              ['bedtime', 'sono', c.data.hydration],
              ['emoji-events', 'recordes', c.data.achievement],
              ['group', 'comunidade', c.data.community],
            ] as const
          ).map(([icon, name, color]) => (
            <View key={name} style={{ width: 70, gap: 4, alignItems: 'center' }}>
              <View style={{ width: 40, height: 40, borderRadius: 14, backgroundColor: alpha(color, 0.16), alignItems: 'center', justifyContent: 'center' }}>
                <Icon name={icon} size={20} color={color} />
              </View>
              <DSText variant="meta">{name}</DSText>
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
        <TextButton title="Criar conta" tone="brand" onPress={() => {}} />
      </Block>

      <Block title="IconButton · Avatar">
        <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          <IconButton icon="arrow-back" accessibilityLabel="Voltar" onPress={() => {}} />
          <IconButton icon="notifications-none" variant="outline" badge accessibilityLabel="Notificações" onPress={() => {}} />
          <IconButton icon="favorite" selected accessibilityLabel="Selecionado" onPress={() => {}} />
          <IconButton icon="close" disabled accessibilityLabel="Desabilitado" />
          <Avatar initials="PS" accessibilityLabel="Pedro" />
          <Avatar initials="AL" size={36} tone="brand" />
        </View>
      </Block>

      <Block title="Card tocável · selecionado">
        <Card level="standard" onPress={() => {}} accessibilityLabel="Card tocável">
          <DSText variant="cardTitle">Card tocável</DSText>
          <DSText variant="meta">Encolhe ao pressionar</DSText>
        </Card>
        <Card level="standard" selected onPress={() => {}} accessibilityLabel="Card selecionado">
          <DSText variant="cardTitle">Card selecionado</DSText>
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
      <DSText variant="overline" accessibilityRole="header">
        {title}
      </DSText>
      {children}
    </View>
  );
}

/** Papéis de texto (ADR 0004, valores Instrumento do ADR 0005), na ordem da tabela. */
const ROLES: [TypeName, string, string][] = [
  ['pageTitle', '34 / 600', 'Treino'],
  ['greeting', '30 / 600', 'Boa tarde, Pedro'],
  ['sectionTitle', '20 / 600', 'Meus planos'],
  ['cardTitle', '17 / 600', 'Sua nutrição'],
  ['numeral', '64 / 300', '78,4'],
  ['numberLarge', '44 / 300', '72,5'],
  ['numberMedium', '28 / 300', '1.840'],
  ['text', '16 / 400', 'Texto corrido e linhas de lista.'],
  ['meta', '13 / 500', 'cerca de 45 min · 6 exercícios'],
  ['overline', '15 / 500', 'Sessão em andamento'],
];
