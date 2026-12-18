import { Redirect } from 'expo-router';

import { MotionShowcase } from '@/ui/inoveo/motion-showcase';

/** Página interna das microinterações (ADR 0004 do app): só em desenvolvimento; no app publicado, volta ao Início. */
export default function MicrointeracoesRoute() {
  if (!__DEV__) return <Redirect href="/" />;
  return <MotionShowcase />;
}
