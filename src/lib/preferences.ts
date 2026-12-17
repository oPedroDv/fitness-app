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

async function readValue(key: string): Promise<string | null> {
  try {
    return Platform.OS === 'web' ? (globalThis.localStorage?.getItem(key) ?? null) : await SecureStore.getItemAsync(key);
  } catch {
    return null;
  }
}

async function writeValue(key: string, value: string): Promise<void> {
  try {
    if (Platform.OS === 'web') globalThis.localStorage?.setItem(key, value);
    else await SecureStore.setItemAsync(key, value);
  } catch {
    // sem armazenamento: vale até fechar o app
  }
}

const PROFILE_PROMPT_KEY = 'fitness.profile-prompt.snoozed';

/** Quando o usuário tocou "Agora não" no cartão "Complete seu perfil" (ADR 0025 do backend, OE-05), por conta. */
export async function readProfilePromptSnooze(userId: string): Promise<string | undefined> {
  const raw = await readValue(PROFILE_PROMPT_KEY);
  try {
    const stored = raw ? (JSON.parse(raw) as { userId?: string; at?: string }) : undefined;
    return stored?.userId === userId && typeof stored.at === 'string' ? stored.at : undefined;
  } catch {
    return undefined;
  }
}

export function writeProfilePromptSnooze(userId: string, at: string): Promise<void> {
  return writeValue(PROFILE_PROMPT_KEY, JSON.stringify({ userId, at }));
}

export async function writeAppearance(value: Appearance): Promise<void> {
  try {
    if (Platform.OS === 'web') globalThis.localStorage?.setItem(APPEARANCE_KEY, value);
    else await SecureStore.setItemAsync(APPEARANCE_KEY, value);
  } catch {
    // sem armazenamento: a preferência vale até fechar o app
  }
}
