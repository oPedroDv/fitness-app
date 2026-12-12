import { Redirect } from 'expo-router';

/** Link antigo do Diário: agora ele fica no segmentado da aba Progresso. */
export default function DiaryRedirect() {
  return <Redirect href="/progress?view=diary" />;
}
