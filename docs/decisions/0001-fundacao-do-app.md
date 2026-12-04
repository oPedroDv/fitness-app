# ADR 0001 — Fundação do app (B-32)

**Status:** Aceito · **Data:** 2026-12-03 · Implementa PD-56 do backend (ADR 0017 de `fitness-platform`):
cliente React Native + Expo + TypeScript em repositório próprio. Dependências aprovadas pelo responsável em 2026-12-03.

## Contexto
O MVP precisa de um cliente para a validação com usuários reais. O backend expõe o contrato OpenAPI (PD-58),
erros em Problem Details e autenticação por token opaco (D-01).

## Decisões
| ID | Decisão |
|---|---|
| APP-01 | **Expo SDK 58** (template padrão `create-expo-app`), Expo Router com rotas em `src/app/`. Rotas autenticadas protegidas por `Stack.Protected`, conforme a documentação do Expo Router. |
| APP-02 | **Tipos gerados do contrato**: `openapi-typescript` 7.13 executado por `npx` com versão fixa (não é dependência do projeto: declara TypeScript 5 como peer), a partir de `openapi/fitness-api.json` versionado. Cliente HTTP **`openapi-fetch`** (pequeno, sem geração de código, tipado pelos caminhos). |
| APP-03 | **TanStack Query** para cache, recarga e estados de carregamento das consultas; erros 4xx não são repetidos. |
| APP-04 | **Token** em `expo-secure-store` (Keychain/Keystore); na web, `localStorage` (aceitável enquanto a web for só para testes internos). Resposta 401 encerra a sessão local. Logout revoga o token no servidor. |
| APP-05 | **Sem biblioteca de UI nem de gráficos**: componentes próprios simples (`src/ui`), tema claro/escuro, rótulos de acessibilidade; gráfico de evolução em barras com `View`. `@expo/vector-icons` para os ícones das abas. |
| APP-06 | **Validação**: o servidor é a fonte das regras; o app só verifica formato (número, data DD/MM/AAAA, horário) e mostra os erros por campo do Problem Details. Durações digitadas em minutos e enviadas em segundos. |
| APP-08 | **Lint**: `eslint` 9 + `eslint-config-expo` (configuração padrão do Expo, `eslint.config.js`), aprovados pelo responsável em 2026-12-03; `npm run lint`. Tema da navegação (`ThemeProvider` do `expo-router`) com as cores do app. |
| APP-07 | **Testes**: Jest com `jest-expo` e `@testing-library/react-native` 14 — lógica (erros, formatação, rascunho de sessão) e componentes. |

## Consequências
- Mudanças na API exigem `npm run api:sync`; o `tsc` aponta o que quebrou.
- Node ≥ 22.13 para o Expo CLI (em dev: 22.23 do nvm). Atenção: há um npm 2.x antigo em `~/node_modules`, que o `expo install` acaba usando; instale com o `npm` do Node do nvm.
- **PENDENTE:** licença do repositório — o `LICENSE` atual é o MIT do template da Expo.
- Jornada validada pelo responsável na versão web (2026-12-03). **PENDENTE:** teste em celular (Expo Go).
- O link de recuperação de senha abre `/reset-password?token=…` do app (configurado no backend).
