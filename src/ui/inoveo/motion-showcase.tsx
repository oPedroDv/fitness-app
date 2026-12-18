import { router } from 'expo-router';
import { useEffect, useState, type PropsWithChildren } from 'react';
import { View } from 'react-native';

import { SecondaryButton } from './buttons';
import { Card } from './card';
import { ListRow, ListRowSkeleton } from './list-row';
import { DSScreen } from './screen';
import { SkeletonGroup, Stagger, useContentLoad } from './skeleton';
import { StackHeader } from './stack-header';
import { DSText } from './text';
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
    </DSScreen>
  );
}

function Demo({ n, title, children }: PropsWithChildren<{ n: number; title: string }>) {
  return (
    <View style={{ gap: layout.groupGap }}>
      <DSText variant="sectionTitle" accessibilityRole="header">
        {`${n}. ${title}`}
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
