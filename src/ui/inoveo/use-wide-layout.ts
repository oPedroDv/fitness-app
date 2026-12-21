import { Platform, useWindowDimensions } from 'react-native';

import { wide } from './tokens';

/** Janela de computador? Só na web e a partir de `wide.breakpoint`; no app nativo é sempre falso. */
export function useWideLayout(): boolean {
  const { width } = useWindowDimensions();
  return Platform.OS === 'web' && width >= wide.breakpoint;
}
