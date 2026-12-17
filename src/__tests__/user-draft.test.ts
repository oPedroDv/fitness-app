const mockSecure = { getItemAsync: jest.fn(), setItemAsync: jest.fn(), deleteItemAsync: jest.fn() };
jest.mock('expo-secure-store', () => mockSecure);

const KEY = 'fitness.draft.onboarding';

function load(os: 'web' | 'ios') {
  let mod: typeof import('@/lib/user-draft') | undefined;
  jest.isolateModules(() => {
    jest.doMock('react-native', () => ({ Platform: { OS: os } }));
    // eslint-disable-next-line @typescript-eslint/no-require-imports -- módulo recarregado a cada caso (isolateModules)
    mod = require('@/lib/user-draft');
  });
  return mod!;
}

const secure = new Map<string, string>();
beforeEach(() => {
  jest.clearAllMocks();
  secure.clear();
  mockSecure.getItemAsync.mockImplementation(async (k: string) => secure.get(k) ?? null);
  mockSecure.setItemAsync.mockImplementation(async (k: string, v: string) => void secure.set(k, v));
  mockSecure.deleteItemAsync.mockImplementation(async (k: string) => void secure.delete(k));
});

describe('rascunho do usuário', () => {
  it('no celular, fica no SecureStore e só vale para quem o criou', async () => {
    const drafts = load('ios');
    await drafts.writeUserDraft('onboarding', 'ana', { stepId: 'pain' });
    expect(secure.has(KEY)).toBe(true);
    expect(await drafts.readUserDraft('onboarding', 'ana')).toEqual({ stepId: 'pain' });
    expect(await drafts.readUserDraft('onboarding', 'bia')).toBeNull();
  });

  it('é apagado ao sair da conta', async () => {
    const drafts = load('ios');
    await drafts.writeUserDraft('onboarding', 'ana', { stepId: 'pain' });
    await drafts.clearUserDrafts();
    expect(secure.has(KEY)).toBe(false);
    expect(await drafts.readUserDraft('onboarding', 'ana')).toBeNull();
  });

  it('ignora conteúdo ilegível', async () => {
    secure.set(KEY, '{quebrado');
    expect(await load('ios').readUserDraft('onboarding', 'ana')).toBeNull();
  });

  it('na web, fica só em memória (dados de saúde, como o token)', async () => {
    const drafts = load('web');
    await drafts.writeUserDraft('onboarding', 'ana', { stepId: 'pain' });
    expect(mockSecure.setItemAsync).not.toHaveBeenCalled();
    expect(await drafts.readUserDraft('onboarding', 'ana')).toEqual({ stepId: 'pain' });
    expect(await load('web').readUserDraft('onboarding', 'ana')).toBeNull();
  });
});
