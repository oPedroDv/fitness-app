import { Redirect, useLocalSearchParams } from 'expo-router';

/** Link antigo da aba Progresso: agora Progresso e Diário ficam no segmentado da aba Treino (2026-12-15). */
export default function ProgressRedirect() {
  const { view } = useLocalSearchParams<{ view?: string }>();
  return <Redirect href={view === 'diary' ? '/training?view=diary' : '/training?view=progress'} />;
}
