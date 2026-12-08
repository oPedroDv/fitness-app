import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { Linking } from 'react-native';

import { RegisterScreen } from '@/features/auth';

const mockPost = jest.fn();
const mockGet = jest.fn();
const mockSignIn = jest.fn();

jest.mock('expo-router', () => ({ router: { push: jest.fn(), back: jest.fn() } }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@/api/client', () => ({
  api: { POST: (...args: unknown[]) => mockPost(...args), GET: (...args: unknown[]) => mockGet(...args) },
}));
jest.mock('@/auth/session', () => ({ useSession: () => ({ signIn: mockSignIn }) }));

const response = (status: number) => ({ ok: status < 300, status }) as Response;
const published = {
  registrationAvailable: true,
  documents: [
    { type: 'TERMS_OF_USE', version: 'v1', url: 'https://exemplo.com/termos' },
    { type: 'PRIVACY_POLICY', version: 'v2', url: 'https://exemplo.com/privacidade' },
    { type: 'HEALTH_DATA', version: 'v3', url: 'javascript:alert(1)' },
  ],
};

let client: QueryClient;

async function renderRegister() {
  client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false, gcTime: Infinity } } });
  await render(
    <QueryClientProvider client={client}>
      <RegisterScreen />
    </QueryClientProvider>,
  );
}

async function fillAndAccept() {
  await fireEvent.changeText(screen.getByLabelText('Nome'), 'Ana');
  await fireEvent.changeText(screen.getByLabelText('E-mail'), 'ana@example.com');
  await fireEvent.changeText(screen.getByLabelText('Senha'), 'segredo123');
  await fireEvent.press(screen.getByRole('checkbox', { name: /termos de uso/ }));
  await fireEvent.press(screen.getByRole('checkbox', { name: /dados de saúde/ }));
}

beforeEach(() => jest.clearAllMocks());
afterEach(() => client.clear());

it('envia as versões dos documentos exibidos junto com o aceite', async () => {
  mockGet.mockResolvedValue({ data: published, response: response(200) });
  mockPost.mockResolvedValue({ data: { accessToken: 'abc' }, response: response(201) });
  await renderRegister();
  await screen.findByRole('link', { name: 'Termos de uso' });
  await fillAndAccept();
  await fireEvent.press(screen.getByRole('button', { name: 'Criar conta' }));

  await waitFor(() => expect(mockSignIn).toHaveBeenCalledWith('abc'));
  expect(mockPost).toHaveBeenCalledWith('/api/v1/auth/register', {
    body: expect.objectContaining({
      acceptTerms: true,
      acceptHealthDataConsent: true,
      acceptedDocumentVersions: { TERMS_OF_USE: 'v1', PRIVACY_POLICY: 'v2', HEALTH_DATA: 'v3' },
    }),
  });
});

it('abre só links web dos documentos', async () => {
  const open = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  mockGet.mockResolvedValue({ data: published, response: response(200) });
  await renderRegister();

  await fireEvent.press(await screen.findByRole('link', { name: 'Política de privacidade' }));
  await fireEvent.press(screen.getByRole('link', { name: 'Consentimento de dados de saúde' }));

  expect(open).toHaveBeenCalledTimes(1);
  expect(open).toHaveBeenCalledWith('https://exemplo.com/privacidade');
});

it('não cadastra enquanto os documentos não estiverem publicados', async () => {
  mockGet.mockResolvedValue({ data: { registrationAvailable: false, documents: [] }, response: response(200) });
  await renderRegister();
  expect(await screen.findByText(/temporariamente indisponível/)).toBeTruthy();
  await fillAndAccept();
  await fireEvent.press(screen.getByRole('button', { name: 'Criar conta' }));

  expect(mockPost).not.toHaveBeenCalled();
});
