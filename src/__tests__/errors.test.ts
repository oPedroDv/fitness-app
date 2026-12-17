import { ApiError, bannerMessage, fieldError, toApiError, unwrap } from '@/api/errors';

const response = (status: number) => ({ ok: status >= 200 && status < 300, status }) as Response;

describe('toApiError', () => {
  it('lê os erros por campo do Problem Details e usa o primeiro como mensagem', () => {
    const error = toApiError(400, {
      title: 'Bad Request',
      errors: [
        { field: 'email', message: 'E-mail inválido.' },
        { field: 'email', message: 'Ignorada (repetida).' },
        { field: 'workouts[0].name', message: 'Informe o nome.' },
      ],
    });
    expect(error.status).toBe(400);
    expect(error.message).toBe('E-mail inválido.');
    expect(error.field('email')).toBe('E-mail inválido.');
    expect(error.field('workouts[0].name')).toBe('Informe o nome.');
  });

  it('usa detail, depois title, depois mensagem genérica', () => {
    expect(toApiError(409, { detail: 'Já existe.', title: 'Conflict' }).message).toBe('Já existe.');
    expect(toApiError(404, { title: 'Not Found' }).message).toBe('Not Found');
    expect(toApiError(500, undefined).message).toBe('Algo deu errado. Tente novamente.');
  });

  it('guarda o código do conflito, quando houver', () => {
    expect(toApiError(409, { detail: 'Confirme a liberação.', code: 'medical_clearance_required' }).code).toBe(
      'medical_clearance_required',
    );
    expect(toApiError(409, { detail: 'Já existe.' }).code).toBeUndefined();
  });
});

describe('unwrap', () => {
  it('devolve o corpo em respostas de sucesso', async () => {
    await expect(unwrap(Promise.resolve({ data: { id: '1' }, response: response(200) }))).resolves.toEqual({ id: '1' });
    await expect(unwrap(Promise.resolve({ response: response(204) }))).resolves.toBeUndefined();
  });

  it('lança ApiError com o status da resposta', async () => {
    await expect(unwrap(Promise.resolve({ error: { detail: 'Não encontrado.' }, response: response(404) }))).rejects.toMatchObject({
      status: 404,
      message: 'Não encontrado.',
    });
  });

  it('transforma falha de rede em status 0', async () => {
    await expect(unwrap(Promise.reject(new TypeError('Network request failed')))).rejects.toMatchObject({ status: 0 });
  });
});

describe('mensagens na tela', () => {
  const error = new ApiError('Senha curta.', 400, { password: 'Senha curta.' });

  it('mostra no campo e não repete no banner quando o campo está na tela', () => {
    expect(fieldError(error, 'password')).toBe('Senha curta.');
    expect(bannerMessage(error, ['email', 'password'])).toBeUndefined();
  });

  it('mostra no banner quando o campo não está na tela, para o erro não sumir', () => {
    expect(bannerMessage(error, ['email'])).toBe('Senha curta.');
    expect(bannerMessage(new Error('Falhou'))).toBe('Falhou');
    expect(bannerMessage(null)).toBeUndefined();
    expect(fieldError(new Error('x'), 'password')).toBeUndefined();
  });
});
