import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import SignIn from '@/app/(auth)/sign-in';

const mockPost = jest.fn();
const mockSignIn = jest.fn();

jest.mock('expo-router', () => ({ router: { push: jest.fn() } }));
jest.mock('@/api/client', () => ({ api: { POST: (...args: unknown[]) => mockPost(...args) } }));
jest.mock('@/auth/session', () => ({ useSession: () => ({ signIn: mockSignIn }) }));

const response = (status: number) => ({ ok: status < 300, status }) as Response;

let client: QueryClient;

async function renderSignIn() {
  client = new QueryClient({ defaultOptions: { mutations: { retry: false, gcTime: Infinity } } });
  await render(
    <QueryClientProvider client={client}>
      <SignIn />
    </QueryClientProvider>,
  );
}

beforeEach(() => jest.clearAllMocks());
afterEach(() => client.clear());

it('entra com e-mail e senha e guarda o token', async () => {
  mockPost.mockResolvedValue({ data: { accessToken: 'abc' }, response: response(200) });
  await renderSignIn();
  await fireEvent.changeText(screen.getByLabelText('E-mail'), '  ana@example.com ');
  await fireEvent.changeText(screen.getByLabelText('Senha'), 'segredo123');
  await fireEvent.press(screen.getByRole('button', { name: 'Entrar' }));

  await waitFor(() => expect(mockSignIn).toHaveBeenCalledWith('abc'));
  expect(mockPost).toHaveBeenCalledWith('/api/v1/auth/login', { body: { email: 'ana@example.com', password: 'segredo123' } });
});

it('mostra a mensagem genérica de credenciais inválidas', async () => {
  mockPost.mockResolvedValue({ error: { detail: 'E-mail ou senha inválidos.' }, response: response(401) });
  await renderSignIn();
  await fireEvent.press(screen.getByRole('button', { name: 'Entrar' }));

  expect(await screen.findByRole('alert')).toHaveTextContent('E-mail ou senha inválidos.');
  expect(mockSignIn).not.toHaveBeenCalled();
});
