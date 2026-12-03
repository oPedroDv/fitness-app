/** Configuração do app via variáveis `EXPO_PUBLIC_*` (ver `.env.example`). Nenhum segredo aqui: tudo vai no bundle. */
export const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8080').replace(/\/+$/, '');

/** Formulário externo de feedback (PD-60); vazio = opção oculta. */
export const FEEDBACK_URL = process.env.EXPO_PUBLIC_FEEDBACK_URL ?? '';
