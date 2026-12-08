import createClient from 'openapi-fetch';

import { API_URL } from '@/config';

import type { paths } from './schema';

let accessToken: string | null = null;
let onUnauthorized: (() => void) | null = null;

/** Chamado pela sessão: define o token enviado e o que fazer quando o servidor o recusar. */
export function configureAuth(token: string | null, unauthorized: (() => void) | null) {
  accessToken = token;
  onUnauthorized = unauthorized;
}

/** Cliente tipado pelo contrato OpenAPI do backend. */
export const api = createClient<paths>({ baseUrl: API_URL });

api.use({
  onRequest({ request }) {
    if (accessToken) {
      request.headers.set('Authorization', `Bearer ${accessToken}`);
    }
    return request;
  },
  onResponse({ request, response }) {
    // Token expirado ou revogado (logout em outro aparelho, troca de senha): encerra a sessão local.
    if (response.status === 401 && accessToken && !new URL(request.url).pathname.startsWith('/api/v1/auth/')) {
      onUnauthorized?.();
    }
    // Sem `return response`: no React Native a resposta do fetch não é instância do `Response` global, e o
    // openapi-fetch recusa o retorno. Não devolver nada mantém a resposta original.
  },
});
