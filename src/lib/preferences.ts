import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

/** Preferências locais do aparelho (não vão para o servidor). */
export type Appearance = 'system' | 'light' | 'dark';

const APPEARANCE_KEY = 'fitness.appearance';

export async function readAppearance(): Promise<Appearance> {
  let value: string | null = null;
  try {
    value =
      Platform.OS === 'web'
        ? (globalThis.localStorage?.getItem(APPEARANCE_KEY) ?? null)
        : await SecureStore.getItemAsync(APPEARANCE_KEY);
  } catch {
    value = null;
  }
  // Primeiro uso: escuro (design INOVEO, plano 1.4).
  return value === 'light' || value === 'system' ? value : 'dark';
}

export async function writeAppearance(value: Appearance): Promise<void> {
  try {
    if (Platform.OS === 'web') globalThis.localStorage?.setItem(APPEARANCE_KEY, value);
    else await SecureStore.setItemAsync(APPEARANCE_KEY, value);
  } catch {
    // sem armazenamento: a preferência vale até fechar o app
  }
}
