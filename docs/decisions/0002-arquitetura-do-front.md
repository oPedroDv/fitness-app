# ADR 0002 — Arquitetura do front e design de referência

**Status:** Aceito · **Data:** 2026-12-04 · Decisão de arquitetura delegada pelo responsável ("decida a separação
da arquitetura"). Referência visual: handoff da direção B em `docs/design/handoff-direcao-b/`.

## Contexto
O app vai ser reconstruído sobre o design de alta fidelidade da direção B (tokens, componentes e telas definidos no
handoff). Antes disso, o código precisa de fronteiras claras, para o crescimento não virar um emaranhado de
telas que chamam a API diretamente. O backend já segue um monólito modular com contratos públicos por módulo
(ADR 0003 do backend); o front espelha essa ideia.

## Decisão
Camadas, de cima para baixo. Cada uma só importa as de baixo:

| Camada | Pasta | Responsabilidade |
|---|---|---|
| Rotas | `src/app/` | Expo Router: layouts, guardas de sessão e arquivos finos que exportam a tela de uma feature. Sem regra nem chamada à API. |
| Features | `src/features/<área>/` | Uma por área do produto, espelhando os módulos do backend (`auth`, `account`, `goals`, `training`, `progress`, `nutrition`, `recovery`), mais composições sem API própria (`home`, `diary`). |
| Design system | `src/ui/` | Tokens do handoff (`theme`), componentes base (botão, campo, chip, segmentado, card, switch, checkbox, sheet, toast, barra de progresso, tab bar). Sem regra de negócio, API ou sessão: recebe dados por props. |
| Base | `src/api/`, `src/auth/`, `src/lib/`, `src/config.ts` | Cliente tipado e erros, sessão e token, utilitários puros (formatação pt-BR, datas). |

Dentro de uma feature:
- `api.ts`: consultas e mutações (TanStack Query). Telas não chamam `api` direto.
- `model/`: regras puras e testáveis (rascunho da sessão, cálculo de progresso, validação de formulário, rótulos).
- `components/` e `screens/`: interface da feature.
- `index.ts`: o contrato público. **Outra feature, ou uma rota, só importa pelo index**; dentro da própria feature,
  caminho relativo.

**Verificação automática** (`eslint.config.js`, regra `no-restricted-imports`, sem dependência nova): rotas não
são importadas; ninguém importa arquivos internos de outra feature; `ui`, `lib`, `api` e `auth` não dependem de
features; `ui` não depende de `api` nem de `auth`. `npm run lint` falha se a fronteira for quebrada.

**Design de referência**: o handoff da direção B é a fonte do visual (cores, tipografia, espaçamentos, textos).
Quando ele diverge de uma regra de negócio aprovada no backend (especificações em `fitness-platform/docs/specs/`),
**vale a regra aprovada** e o layout se adapta, salvo decisão em contrário do responsável. As divergências
encontradas ficam registradas na seção abaixo.

## Divergências entre o handoff e as regras aprovadas
| Tema | Handoff | Regra aprovada | Tratamento |
|---|---|---|---|
| Objetivos | Título livre, unidade, início e atual digitados; reabrir; excluir | Tipo de objetivo e meta ligada a uma métrica do catálogo; início e atual vêm das medições (ADR 0014, PG-02); não são excluídos (RN-GO-03); encerrado não reabre; existe "abandonar" | **Regra aprovada** (decisão do responsável, 2026-12-04): visual do design com valores das medições e ações Concluir/Abandonar |
| Qualidade do sono | 4 níveis (Ruim…Muito boa) | Escala 1–5 com rótulos (RN-RC-03) | **Escala 1–5** (decisão do responsável): segmentado de 5 opções |
| Tipos de refeição | 6, com pré e pós-treino | 7: café da manhã, lanche da manhã, almoço, lanche da tarde, jantar, ceia, outra | **Lista do backend** (decisão do responsável): chips com os 7 tipos |
| Medições | 5 chips | 7 métricas no catálogo (inclui tórax e coxa) | Mostrar o catálogo vindo da API |
| Tipos de exercício | 3 (carga, duração, distância) | 4 (inclui repetições sem carga) | Mostrar os 4 |
| Excluir plano | Sempre | Só se nunca usado em sessão; senão, arquivar (T-10/T-12) | "Excluir" ou "Arquivar" conforme `usedInSession` |
| Série concluída (check) | Estado de cada série | O backend guarda as séries realizadas, sem estado | Só séries marcadas são enviadas; as demais são rascunho local |
| Perfil | Sem nascimento e sexo; altura em metros | Nascimento e sexo opcionais; altura em cm | Manter os campos opcionais; digitar em metros e converter |
| Plano | Um treino por plano ("Nome do treino") | Plano com vários treinos (A, B, C…) | Editor com o nome do plano e um bloco por treino; o card do plano inicia cada treino. Descrição e objetivo vinculado não aparecem no editor, mas são preservados ao salvar |
| Detalhe de objetivo e de plano | Não existem (só editores) | — | Telas de detalhe removidas: o editor do objetivo mostra o acompanhamento e as ações Concluir/Abandonar; objetivo encerrado abre só para leitura |
| Recuperação | Sem botão salvar | Ao menos um indicador (RN-RC-02) | Salva sozinha a cada mudança; sem nenhum indicador, o registro do dia é apagado. Observações existentes são preservadas |

## Comportamentos da reconstrução
- **Sessão em andamento**: o rascunho é carregado do servidor uma vez; depois o aparelho é a fonte. Sessão de plano
  abre com as séries planejadas, a fazer. Cada mudança no que vai ao servidor (série marcada, valor de série marcada,
  exercício incluído/removido, observações) é salva sozinha após ~0,7 s. Séries não marcadas se perdem se o app for
  fechado (aviso na folha de finalização).
- **Descanso**: ao marcar uma série com descanso planejado, aparece o contador (+15 s, Pular); vibração ao marcar a
  série e ao fim do descanso (`expo-haptics`; sem efeito na web).
- **Aparência**: Sistema/Claro/Escuro, guardada no aparelho (`lib/preferences.ts`).
- **Barra de abas**: própria do design system (`ui/tab-bar.tsx`), sem ícones, com o traço acima do rótulo.
- `nutrition` e `recovery` viraram features próprias; `diary` só compõe as duas.

## Consequências
- As telas novas nascem em `features/<área>/screens/`; as rotas passam a só exportá-las.
- `lib/recording.ts` e `lib/labels.ts` migraram para o `model/` das features (feito em 2026-12-05).
- Dependências aprovadas pelo responsável (2026-12-04): fonte Figtree (`@expo-google-fonts/figtree`) e `expo-haptics`. O ícone de check vem do `@expo/vector-icons`, que
  já está no projeto, então `react-native-svg` não entra.
