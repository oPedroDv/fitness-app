import { router, useLocalSearchParams } from 'expo-router';

import { DiaryScreen } from '@/features/diary';
import { ProgressScreen } from '@/features/progress';
import { SegmentedControl } from '@/ui/inoveo';

type View = 'progress' | 'diary';

/**
 * Aba Progresso com o segmentado Progresso · Diário: a Comunidade ocupou o lugar do Diário na barra (decisão de
 * 2026-12-12). `?view=diary` abre o Diário (também por `/diary`).
 */
export default function ProgressTab() {
  const { view } = useLocalSearchParams<{ view?: string }>();
  const current: View = view === 'diary' ? 'diary' : 'progress';
  const switcher = (
    <SegmentedControl<View>
      accessibilityLabel="Progresso ou Diário"
      options={[
        { value: 'progress', label: 'Progresso' },
        { value: 'diary', label: 'Diário' },
      ]}
      value={current}
      onChange={(next) => router.setParams({ view: next })}
    />
  );
  return current === 'diary' ? <DiaryScreen switcher={switcher} /> : <ProgressScreen switcher={switcher} />;
}
