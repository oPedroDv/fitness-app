/** Erro da API no formato Problem Details (RFC 9457) do backend, com erros por campo quando houver. */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly fieldErrors: Readonly<Record<string, string>> = {},
    /** Código do conflito, quando o backend o informa (ex.: `medical_clearance_required`). */
    readonly code?: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }

  /** Mensagem do campo, aceitando também o caminho completo (ex.: `workouts[0].exercises[1].loadKg`). */
  field(name: string): string | undefined {
    return this.fieldErrors[name];
  }
}

type ProblemDetail = {
  status?: number;
  title?: string;
  detail?: string;
  code?: string;
  errors?: { field?: string; message?: string }[];
};

const NETWORK_MESSAGE = 'Não foi possível falar com o servidor. Verifique sua conexão e tente novamente.';

export function toApiError(status: number, body: unknown): ApiError {
  const problem = (body ?? {}) as ProblemDetail;
  const fieldErrors: Record<string, string> = {};
  for (const error of problem.errors ?? []) {
    if (error.field && error.message && !(error.field in fieldErrors)) {
      fieldErrors[error.field] = error.message;
    }
  }
  const firstField = Object.values(fieldErrors)[0];
  const message = firstField ?? problem.detail ?? problem.title ?? 'Algo deu errado. Tente novamente.';
  return new ApiError(message, status, fieldErrors, problem.code);
}

/**
 * Converte o resultado do openapi-fetch em dado ou exceção: respostas 2xx devolvem o corpo (ou `undefined` em
 * 204); as demais lançam {@link ApiError}; falhas de rede viram status 0.
 */
export async function unwrap<T>(call: Promise<{ data?: T; error?: unknown; response: Response }>): Promise<T> {
  let result: { data?: T; error?: unknown; response: Response };
  try {
    result = await call;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(NETWORK_MESSAGE, 0);
  }
  if (!result.response.ok) {
    throw toApiError(result.response.status, result.error);
  }
  return result.data as T;
}

export function messageOf(error: unknown): string | undefined {
  if (!error) return undefined;
  return error instanceof Error ? error.message : String(error);
}

/** Mensagem do campo, se o erro for de validação da API. */
export function fieldError(error: unknown, field: string): string | undefined {
  return error instanceof ApiError ? error.field(field) : undefined;
}

/**
 * Mensagem geral do erro, exceto quando ele já aparece num dos campos exibidos na tela (assim nenhum erro fica
 * invisível, mesmo de campos que a tela não mostra).
 */
export function bannerMessage(error: unknown, shownFields: readonly string[] = []): string | undefined {
  if (!error) return undefined;
  if (error instanceof ApiError && shownFields.some((field) => error.field(field))) return undefined;
  return messageOf(error);
}
