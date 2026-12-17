import { router, useLocalSearchParams } from 'expo-router';

import { BodyScreen } from '@/features/body';
import { DiaryScreen } from '@/features/diary';
import { ProgressScreen } from '@/features/progress';
import { TrainingScreen } from '@/features/training';
import { SegmentedControl } from '@/ui/inoveo';

type View = 'training' | 'progress' | 'diary' | 'body';
const VIEWS: readonly View[] = ['training', 'progress', 'diary', 'body'];

/**
 * Aba Treino com o segmentado Treinos · Progresso · Diário · Corpo: o + de publicar ocupou o meio da barra (decisão de
 * 2026-12-15); Corpo é a subseção dos dados opcionais do corpo e da rotina (ADR 0024 do backend, OB-10). `?view=`
 * abre as outras visões (Progresso e Diário também por `/progress` e `/diary`).
 */
export default function TrainingTab() {
  const { view } = useLocalSearchParams<{ view?: string }>();
  const current: View = VIEWS.find((v) => v === view) ?? 'training';
  const switcher = (
    <SegmentedControl<View>
      accessibilityLabel="Treinos, Progresso, Diário ou Corpo"
      options={[
        { value: 'training', label: 'Treinos' },
        { value: 'progress', label: 'Progresso' },
        { value: 'diary', label: 'Diário' },
        { value: 'body', label: 'Corpo' },
      ]}
      value={current}
      onChange={(next) => router.setParams({ view: next })}
    />
  );
  if (current === 'body') return <BodyScreen switcher={switcher} />;
  if (current === 'diary') return <DiaryScreen switcher={switcher} />;
  if (current === 'progress') return <ProgressScreen switcher={switcher} />;
  return <TrainingScreen switcher={switcher} />;
}
