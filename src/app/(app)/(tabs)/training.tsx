import { router, useLocalSearchParams } from 'expo-router';

import { DiaryScreen } from '@/features/diary';
import { ProgressScreen } from '@/features/progress';
import { TrainingScreen } from '@/features/training';
import { SegmentedControl } from '@/ui/inoveo';

type View = 'training' | 'progress' | 'diary';

/**
 * Aba Treino com o segmentado Treinos · Progresso · Diário: o + de publicar ocupou o meio da barra (decisão de
 * 2026-12-15). `?view=progress` e `?view=diary` abrem as outras visões (também por `/progress` e `/diary`).
 */
export default function TrainingTab() {
  const { view } = useLocalSearchParams<{ view?: string }>();
  const current: View = view === 'progress' || view === 'diary' ? view : 'training';
  const switcher = (
    <SegmentedControl<View>
      accessibilityLabel="Treinos, Progresso ou Diário"
      options={[
        { value: 'training', label: 'Treinos' },
        { value: 'progress', label: 'Progresso' },
        { value: 'diary', label: 'Diário' },
      ]}
      value={current}
      onChange={(next) => router.setParams({ view: next })}
    />
  );
  if (current === 'diary') return <DiaryScreen switcher={switcher} />;
  if (current === 'progress') return <ProgressScreen switcher={switcher} />;
  return <TrainingScreen switcher={switcher} />;
}
