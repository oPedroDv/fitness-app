const mockSecure = { getItemAsync: jest.fn(), setItemAsync: jest.fn(), deleteItemAsync: jest.fn() };
jest.mock('expo-secure-store', () => mockSecure);

const KEY = 'fitness.accessToken';

function load(os: 'web' | 'ios') {
  let mod: typeof import('@/auth/token-storage') | undefined;
  jest.isolateModules(() => {
    jest.doMock('react-native', () => ({ Platform: { OS: os } }));
    // eslint-disable-next-line @typescript-eslint/no-require-imports -- módulo recarregado a cada caso (isolateModules)
    mod = require('@/auth/token-storage');
  });
  return mod!;
}

const storage = new Map<string, string>();
beforeEach(() => {
  jest.clearAllMocks();
  storage.clear();
  (globalThis as { localStorage?: unknown }).localStorage = {
    getItem: (k: string) => storage.get(k) ?? null,
    setItem: (k: string, v: string) => storage.set(k, v),
    removeItem: (k: string) => storage.delete(k),
  };
});
afterAll(() => delete (globalThis as { localStorage?: unknown }).localStorage);

describe('web', () => {
  it('mantém o token só em memória, nunca no localStorage', async () => {
    const { readToken, writeToken } = load('web');
    await writeToken('abc');
    expect(await readToken()).toBe('abc');
    expect(storage.has(KEY)).toBe(false);
    await writeToken(null);
    expect(await readToken()).toBeNull();
  });

  it('apaga o token deixado por versões anteriores sem usá-lo', async () => {
    storage.set(KEY, 'token-antigo');
    const { readToken } = load('web');
    expect(await readToken()).toBeNull();
    expect(storage.has(KEY)).toBe(false);
  });

  it('não sobrevive a um recarregamento da página', async () => {
    await load('web').writeToken('abc');
    expect(await load('web').readToken()).toBeNull();
  });
});

describe('celular', () => {
  it('continua usando o SecureStore', async () => {
    const { readToken, writeToken } = load('ios');
    await writeToken('abc');
    expect(mockSecure.setItemAsync).toHaveBeenCalledWith(KEY, 'abc');
    mockSecure.getItemAsync.mockResolvedValue('abc');
    expect(await readToken()).toBe('abc');
    await writeToken(null);
    expect(mockSecure.deleteItemAsync).toHaveBeenCalledWith(KEY);
  });
});
