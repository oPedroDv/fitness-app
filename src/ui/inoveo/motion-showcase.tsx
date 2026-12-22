import { router } from 'expo-router';
import { useEffect, useState, type PropsWithChildren } from 'react';
import { View } from 'react-native';

import { PrimaryButton, SecondaryButton } from './buttons';
import { BottomSheet } from './bottom-sheet';
import { Card } from './card';
import { ChipGroup } from './chip';
import { useConfirm } from './confirm';
import { LiveDot, Pop, useHoldRepeat } from './feedback';
import { Icon } from './icon';
import { BladeProgress } from './instrument';
import { ListRow, ListRowSkeleton } from './list-row';
import { Press } from './press';
import { DSScreen } from './screen';
import { SegmentedControl } from './segmented';
import { SkeletonGroup, Stagger, useContentLoad } from './skeleton';
import { StackHeader } from './stack-header';
import { DSText } from './text';
import { TextField } from './text-field';
import { Toggle } from './toggle';
import { useDS } from './theme';
import { layout, spacing } from './tokens';

/**
 * `/dev/microinteracoes`: as microinterações isoladas, para testar no aparelho (ADR 0004 do app). Cada uma entra aqui
 * quando é implementada.
 */
export function MotionShowcase() {
  return (
    <DSScreen padding={layout.screenMargin} gap={layout.sectionGap} header={<StackHeader title="Microinterações" onBack={() => router.back()} />}>
      <DSText variant="text" tone="secondary">
        Página interna, só em desenvolvimento. Ative &quot;Reduzir movimento&quot; no aparelho para ver as versões sem animação.
      </DSText>
      <SkeletonDemo />
      <ControlsDemo />
      <FeedbackDemo />
      <OverlayDemo />
    </DSScreen>
  );
}

function Demo({ n, title, children }: PropsWithChildren<{ n?: number; title: string }>) {
  return (
    <View style={{ gap: layout.groupGap }}>
      <DSText variant="sectionTitle" accessibilityRole="header">
        {n ? `${n}. ${title}` : title}
      </DSText>
      {children}
    </View>
  );
}

const ROWS = ['Treino A', 'Treino B', 'Corrida leve', 'Treino C', 'Mobilidade', 'Treino A', 'Treino B', 'Treino C', 'Alongamento', 'Treino D'];

/** 5. Esqueleto → conteúdo: recarrega com espera de 1,5 s ou de 100 ms (sem esqueleto). */
function SkeletonDemo() {
  const [run, setRun] = useState({ id: 0, ms: 1500 });
  return (
    <Demo n={5} title="Esqueleto → conteúdo">
      <View style={{ flexDirection: 'row', gap: spacing.md }}>
        <SecondaryButton title="Espera de 1,5 s" onPress={() => setRun((r) => ({ id: r.id + 1, ms: 1500 }))} style={{ flex: 1 }} />
        <SecondaryButton title="Espera de 100 ms" onPress={() => setRun((r) => ({ id: r.id + 1, ms: 100 }))} style={{ flex: 1 }} />
      </View>
      <FakeList key={run.id} ms={run.ms} />
    </Demo>
  );
}

function FakeList({ ms }: { ms: number }) {
  const { c } = useDS();
  const [pending, setPending] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setPending(false), ms);
    return () => clearTimeout(timer);
  }, [ms]);
  const load = useContentLoad(pending);
  if (load.skeleton)
    return (
      <SkeletonGroup>
        <Card level="list">
          {[0, 1, 2, 3].map((i) => (
            <ListRowSkeleton key={i} lines={2} divider={i > 0} />
          ))}
        </Card>
      </SkeletonGroup>
    );
  return (
    <Card level="list">
      {ROWS.map((name, i) => (
        <Stagger key={i} index={i} animate={load.animate}>
          <ListRow icon="fitness-center" iconColor={c.data.training} title={name} meta={`Item ${i + 1} · entra ${i < 8 ? `${i * 40} ms depois` : 'junto'}`} divider={i > 0} />
        </Stagger>
      ))}
    </Card>
  );
}

/** Toque, seleção e valor: a peça ativa desliza, a cor troca em fade e segurar − / + repete. */
function ControlsDemo() {
  const { c } = useDS();
  const [period, setPeriod] = useState<'week' | 'month' | 'year'>('week');
  const [goal, setGoal] = useState<'strength' | 'health'>('strength');
  const [on, setOn] = useState(false);
  const [value, setValue] = useState(20);
  const step = (by: number) => () => {
    const next = Math.min(100, Math.max(0, value + by));
    if (next === value) return false;
    setValue(next);
    return true;
  };
  const minus = useHoldRepeat(step(-5));
  const plus = useHoldRepeat(step(5));
  const round = { width: 44, height: 44, borderRadius: 22, backgroundColor: c.layer.raised, alignItems: 'center', justifyContent: 'center' } as const;
  return (
    <Demo title="Controles">
      <SegmentedControl
        options={[
          { value: 'week', label: 'Semana' },
          { value: 'month', label: 'Mês' },
          { value: 'year', label: 'Ano' },
        ]}
        value={period}
        onChange={setPeriod}
      />
      <ChipGroup
        options={[
          { value: 'strength', label: 'Força' },
          { value: 'health', label: 'Saúde' },
        ]}
        value={goal}
        onChange={setGoal}
      />
      <Toggle label="Dia de descanso" value={on} onChange={setOn} />
      <BladeProgress value={value} max={100} accessibilityLabel={`${value}%`} />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
        <Press {...minus} pressedScale={0.9} accessibilityRole="button" accessibilityLabel="Diminuir" style={round}>
          <Icon name="remove" size={20} color={c.text.primary} />
        </Press>
        <Press {...plus} pressedScale={0.9} accessibilityRole="button" accessibilityLabel="Aumentar" style={round}>
          <Icon name="add" size={20} color={c.text.primary} />
        </Press>
        <DSText variant="numberMedium" numeric>{`${value}%`}</DSText>
      </View>
    </Demo>
  );
}

/** Resposta a um acontecimento: marcar, errar e estar ao vivo. */
function FeedbackDemo() {
  const { c } = useDS();
  const [liked, setLiked] = useState(false);
  const [error, setError] = useState<string>();
  return (
    <Demo title="Respostas">
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.lg }}>
        <Press haptic="light" onPress={() => setLiked((l) => !l)} accessibilityRole="button" accessibilityLabel="Curtir" style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
          <Pop on={liked}>
            <Icon name={liked ? 'favorite' : 'favorite-border'} size={24} color={liked ? c.brand.primary : c.text.secondary} />
          </Pop>
        </Press>
        <LiveDot size={10} color={c.brand.primary} />
      </View>
      <TextField label="E-mail" error={error} />
      <SecondaryButton title={error ? 'Limpar erro' : 'Mostrar erro'} onPress={() => setError((e) => (e ? undefined : 'Informe um e-mail válido.'))} />
    </Demo>
  );
}

/** Folha e diálogo: o fundo aparece em fade, a folha sobe e a caixa cresce. */
function OverlayDemo() {
  const confirm = useConfirm();
  const [open, setOpen] = useState(false);
  return (
    <Demo title="Folha e diálogo">
      <View style={{ flexDirection: 'row', gap: spacing.md }}>
        <SecondaryButton title="Abrir folha" onPress={() => setOpen(true)} style={{ flex: 1 }} />
        <SecondaryButton title="Abrir diálogo" onPress={() => confirm('Excluir plano?', 'Não dá para desfazer.', 'Excluir', { danger: true })} style={{ flex: 1 }} />
      </View>
      <BottomSheet visible={open} onClose={() => setOpen(false)} title="Folha">
        <PrimaryButton title="Fechar" onPress={() => setOpen(false)} />
      </BottomSheet>
    </Demo>
  );
}
