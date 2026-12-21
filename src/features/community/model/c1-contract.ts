/**
 * Contrato da fase C1 da Comunidade v2 (perfil e ativação, UC-CM-23..25), como está no COMMUNITY_API_PLAN. Ainda não
 * está no OpenAPI do backend: quando a C1 entrar, estes tipos saem daqui e passam a vir de `src/api/schema.d.ts`.
 */
export type InterestKind = 'OBJECTIVE' | 'MODALITY' | 'LEVEL';
export type Interest = { kind: InterestKind; value: string; visible: boolean };
export type Visibility = 'OPEN' | 'CLOSED';

export type CommunityMe = {
  activated: boolean;
  activatedAt?: string | null;
  name?: string;
  avatarUrl?: string | null;
  bio?: string | null;
  visibility: Visibility;
  discoverable?: boolean;
  interests: Interest[];
};

export type CommunityMeInput = {
  activate?: boolean;
  visibility?: Visibility;
  bio?: string | null;
  discoverable?: boolean;
  interests?: Interest[];
};

export type InterestSuggestions = { objective?: string | null; modalities?: string[]; experienceLevel?: string | null };

type Json<T> = { content: { 'application/json': T } };
type Problem = Json<{ title?: string; detail?: string }>;

/** Caminhos da C1 no formato do `openapi-fetch`, para o cliente tipado aceitar as chamadas. */
export type C1Paths = {
  '/api/v1/community/me': {
    parameters: { query?: never; header?: never; path?: never; cookie?: never };
    get: { parameters: { query?: never; header?: never; path?: never; cookie?: never }; responses: { 200: Json<CommunityMe>; 404: Problem } };
    put: {
      parameters: { query?: never; header?: never; path?: never; cookie?: never };
      requestBody: Json<CommunityMeInput>;
      responses: { 200: Json<CommunityMe>; 400: Problem };
    };
  };
  '/api/v1/community/me/interest-suggestions': {
    parameters: { query?: never; header?: never; path?: never; cookie?: never };
    get: { parameters: { query?: never; header?: never; path?: never; cookie?: never }; responses: { 200: Json<InterestSuggestions> } };
  };
};
