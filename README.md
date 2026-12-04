# SaaS Fitness — app

Cliente do MVP B2C do SaaS Fitness (INOVEO): React Native + Expo + TypeScript, consumindo a API do backend
[`fitness-platform`](../fitness-plataform) pelo contrato OpenAPI. Decisões em `docs/decisions/`.

## Requisitos
- Node.js **≥ 22.13** (exigência do Expo CLI do SDK 58). Ex.: `nvm install 22 && nvm use 22`.
- Backend rodando (`./mvnw spring-boot:run` no repositório do backend, porta 8080).

## Rodar
```bash
npm install
cp .env.example .env      # ajuste EXPO_PUBLIC_API_URL (Android emulador: http://10.0.2.2:8080)
npx expo start            # w = web, a = Android, i = iOS, ou Expo Go pelo QR code
```
No celular físico, use o IP da máquina na rede local em `EXPO_PUBLIC_API_URL`. Na web, o backend em dev já
aceita a origem do Expo (`http://localhost:8081`) e o e-mail de recuperação de senha abre a tela do app.

## Verificar
```bash
npm run typecheck   # tsc --noEmit
npm test            # jest (jest-expo + Testing Library)
npm run lint        # expo lint
```

## Contrato da API
`openapi/fitness-api.json` é a cópia versionada do contrato e `src/api/schema.d.ts` é gerado a partir dele.
Depois de mudar a API, com o backend rodando em dev:
```bash
npm run api:sync    # baixa /v3/api-docs e regenera os tipos
```
O `tsc` passa a apontar as telas afetadas.

## Estrutura
| Caminho | Conteúdo |
|---|---|
| `src/app/` | Rotas (Expo Router). `(auth)`: login, cadastro, recuperação; `(app)`: abas e telas de detalhe, protegidas por sessão (`Stack.Protected`). |
| `src/api/` | Cliente tipado (`openapi-fetch`), erros Problem Details, tipos do contrato. |
| `src/auth/` | Sessão e armazenamento do token (SecureStore; localStorage na web). |
| `src/features/<módulo>/` | Consultas e mutações (TanStack Query) e componentes de cada módulo do backend. |
| `src/lib/` | Formatação pt-BR, rótulos e regras dos tipos de registro de exercício. |
| `src/ui/` | Componentes e tema (claro/escuro). |

## Variáveis
| Variável | Uso |
|---|---|
| `EXPO_PUBLIC_API_URL` | URL base da API. |
| `EXPO_PUBLIC_FEEDBACK_URL` | Link do formulário de feedback (PD-60); vazio esconde o botão. |

Variáveis `EXPO_PUBLIC_*` vão para o bundle do app: nunca coloque segredos nelas.
