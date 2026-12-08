import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

/**
 * Guarda o token de acesso: Keychain/Keystore via SecureStore no celular. Na web, que não tem armazenamento
 * seguro equivalente, o token fica só em memória: recarregar ou fechar a aba encerra a sessão, e um script
 * injetado na página não encontra o token salvo no navegador (ADR 0019, V-09).
 */
const KEY = 'fitness.accessToken';

let webToken: string | null = null;

/** Versões anteriores guardavam o token no `localStorage`; ele é apagado e não volta a ser usado. */
function forgetLegacyWebToken() {
  try {
    globalThis.localStorage?.removeItem(KEY);
  } catch {
    // armazenamento indisponível: nada a apagar
  }
}

export async function readToken(): Promise<string | null> {
  if (Platform.OS === 'web') {
    forgetLegacyWebToken();
    return webToken;
  }
  return SecureStore.getItemAsync(KEY);
}

export async function writeToken(token: string | null): Promise<void> {
  if (Platform.OS === 'web') {
    webToken = token;
    forgetLegacyWebToken();
    return;
  }
  if (token === null) await SecureStore.deleteItemAsync(KEY);
  else await SecureStore.setItemAsync(KEY, token);
}
