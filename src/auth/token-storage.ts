import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

/**
 * Guarda o token de acesso: Keychain/Keystore via SecureStore no celular; `localStorage` na web, que não tem
 * armazenamento seguro equivalente (padrão da documentação do Expo Router).
 */
const KEY = 'fitness.accessToken';

export async function readToken(): Promise<string | null> {
  if (Platform.OS === 'web') {
    try {
      return globalThis.localStorage?.getItem(KEY) ?? null;
    } catch {
      return null;
    }
  }
  return SecureStore.getItemAsync(KEY);
}

export async function writeToken(token: string | null): Promise<void> {
  if (Platform.OS === 'web') {
    try {
      if (token === null) globalThis.localStorage?.removeItem(KEY);
      else globalThis.localStorage?.setItem(KEY, token);
    } catch {
      // armazenamento indisponível: a sessão vale só enquanto o app estiver aberto
    }
    return;
  }
  if (token === null) await SecureStore.deleteItemAsync(KEY);
  else await SecureStore.setItemAsync(KEY, token);
}
