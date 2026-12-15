import { Redirect } from 'expo-router';

/** Link antigo do Diário: agora ele fica no segmentado da aba Treino (2026-12-15). */
export default function DiaryRedirect() {
  return <Redirect href="/training?view=diary" />;
}
