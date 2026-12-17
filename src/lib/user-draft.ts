import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

/**
 * Rascunhos locais de um usuário, como o onboarding em andamento (ADR 0024 do backend, OB-01). Podem conter dados de
 * saúde: no celular ficam no SecureStore (Keychain/Keystore); na web, só em memória, como o token (ADR 0019, V-09).
 * Cada rascunho é do usuário que o criou e todos são apagados ao sair da conta.
 */
export type DraftName = 'onboarding';

const DRAFT_NAMES: DraftName[] = ['onboarding'];
const keyOf = (name: DraftName) => `fitness.draft.${name}`;

const memory = new Map<string, string>();

type Stored<T> = { userId: string; value: T };

async function readRaw(key: string): Promise<string | null> {
  if (Platform.OS === 'web') return memory.get(key) ?? null;
  return SecureStore.getItemAsync(key);
}

/** O rascunho do usuário, ou `null` se não houver, se for de outra conta ou se estiver ilegível. */
export async function readUserDraft<T>(name: DraftName, userId: string): Promise<T | null> {
  try {
    const raw = await readRaw(keyOf(name));
    if (!raw) return null;
    const stored = JSON.parse(raw) as Stored<T>;
    return stored.userId === userId ? stored.value : null;
  } catch {
    return null;
  }
}

export async function writeUserDraft<T>(name: DraftName, userId: string, value: T): Promise<void> {
  const raw = JSON.stringify({ userId, value } satisfies Stored<T>);
  try {
    if (Platform.OS === 'web') memory.set(keyOf(name), raw);
    else await SecureStore.setItemAsync(keyOf(name), raw);
  } catch {
    // sem armazenamento: o rascunho vale até fechar o app
  }
}

export async function clearUserDraft(name: DraftName): Promise<void> {
  memory.delete(keyOf(name));
  if (Platform.OS === 'web') return;
  try {
    await SecureStore.deleteItemAsync(keyOf(name));
  } catch {
    // nada a apagar
  }
}

/** Ao sair da conta: nenhum rascunho fica no aparelho. */
export async function clearUserDrafts(): Promise<void> {
  await Promise.all(DRAFT_NAMES.map(clearUserDraft));
}
