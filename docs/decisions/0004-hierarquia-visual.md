# ADR 0004 — Hierarquia visual: papéis de texto, uso do verde e níveis de card

**Status:** Aceito · **Data:** 2026-12-17 · Direção aprovada pelo responsável em 2026-12-17 ("a identidade está muito
bem elaborada, mas falta hierarquia visual, tanto em tipografia, cores e espaçamento de cards"). Complementa o ADR 0003:
a identidade (tema escuro, verde INOVEO, Geist, componentes) continua.

## Contexto
Levantamento de 2026-12-17 (telas Início, Treino, Progresso, Comunidade e Conta; código em `src/features` e `src/app`):

- **Tipografia:** 22 tamanhos de fonte escritos direto nas telas, a maioria entre 12 e 15 (12 · 12,5 · 13 · 13,5 · 14 ·
  14,5 · 15), e os pesos 500 a 800 usados para destaque. A escala do plano (1.2) quase não é usada (`body` nenhuma vez,
  `titleCard` uma) e não tem papel entre o título da página (32) e o de card (17): cada tela improvisou o seu (19, 20,
  28). Há hierarquia invertida (em Conta, o item é maior que o título da seção).
- **Cor:** o verde marca o botão principal e também todos os ícones de card, links, chips, iniciais do avatar e textos
  de apoio. A ação principal disputa atenção com a decoração.
- **Cards e espaço:** todos os cards têm o mesmo fundo e a mesma borda; o espaço entre eles é sempre o mesmo, então as
  telas viram uma pilha sem grupos. São 10 raios e 12 espaçamentos diferentes; a escala do plano anda de 2 em 2 px.

## Decisão
**Tipografia: 9 papéis.** As telas usam só estes (`DSText variant`); tamanho e peso escritos na tela deixam de existir.

| Papel | Variant | Tamanho / peso | Uso |
|---|---|---|---|
| Página | `pageTitle` | 32 / 800 | Título das abas |
| Saudação | `greeting` | 31 / 700 | Início |
| Seção | `sectionTitle` | 20 / 700 | Título de seção, fora dos cards ("Meus planos", "Histórico") |
| Card | `cardTitle` | 17 / 600 | Título de card |
| Número grande | `numberLarge` | 40 / 700 | O valor principal da tela (medida atual, kcal do dia) |
| Número de card | `numberMedium` | 22 / 700 | Indicadores e o nome do treino no card de destaque |
| Texto | `text` | 15 / 400 | Texto corrido, linhas de lista |
| Metadado | `meta` | 13 / 500, cor secundária | Informação auxiliar, ações secundárias |
| Rótulo de topo | `overline` | 12 / 600, maiúsculas, cor secundária | O que é o card ("SESSÃO EM ANDAMENTO") |

O peso 800 fica só no título da página. Cores de texto: primária para títulos e valores, secundária para texto de apoio,
terciária só para o menos importante.

**Verde só para três coisas:** a ação principal da tela; o item selecionado ou ativo; progresso e dado positivo. Ícones
de card e de lista, links e ações secundárias e iniciais do avatar ficam neutros (`text.secondary`).

**Cards em três níveis** (`Card level`), todos com raio 20:
- `hero` (destaque): um por tela, com o brilho verde e a borda `border.brand`, espaço interno 20.
- `standard` (padrão): fundo de card, borda sutil, espaço interno 16.
- `list` (lista): linhas (`ListRow`) dentro de um card, separadas por divisória; linha com 12 × 16.

**Espaço:** escala 4 · 8 · 12 · 16 · 24 · 32 (`spacing`). Dentro do card 16; entre cards do mesmo grupo e entre o título
da seção e o conteúdo 12; entre seções 32, sempre com título de seção (`Section`). Margem lateral 20. Raios: 14
(controles), 20 (cards), 30 (folhas) e pílula.

**Superfícies sem borda** (acabamento, aprovado em 2026-12-17): os cards da hierarquia não têm borda; separam-se do
fundo por camada (`layer`). Divisórias dentro do card continuam.

| Camada | Escuro | Claro |
|---|---|---|
| Fundo da tela | `#090B0A` (`background.primary`) | `#F2F4F2` |
| Card (`layer.card`) | `#1A1F1C`, sem sombra | `#FFFFFF`, sombra suave (`layer.shadow`) |
| Dentro do card (`layer.raised`): botão secundário, trilho, barra inativa | `#252B27` | `#E8ECE9` |

No escuro, o texto terciário sobre o card fica em 4,3:1: não usar; o secundário passa. O card de destaque perde a borda
verde e fica só com o brilho. `cardSurface(c)` dá a superfície a quem monta o próprio contêiner.

**Componentes novos:** `Section` (título de seção e ação neutra), `CardHeader` (rótulo de topo, título e ação neutra,
ícone neutro) e `ListRow`. Exemplos na página `/design-system`.

**Migração por fases**, com revisão do responsável ao fim de cada uma:
1. Base: papéis, espaço, níveis de card, componentes novos e `/design-system`. **Nenhuma tela muda.** Os estilos e
   tamanhos antigos continuam, marcados como antigos.
2. Piloto no Início, com capturas antes e depois, para aprovar a direção.
3. Em diante, uma área por fase: Treino e sessão; Progresso, Diário e Corpo; Comunidade; Conta; acesso e onboarding.

**Limite (responsável, 2026-12-17):** o layout das telas fica. Mudam só cor, tipografia e espaço e tamanho dos cards;
a ordem dos blocos, o conteúdo de cada card e a disposição interna continuam. Por isso as telas sem seções (como o
Início) não ganham títulos de seção.

Cada área migrada passa a ter uma regra de lint que recusa `fontSize` e `fontFamily` escritos na tela. No fim, os estilos
antigos (`display`, `titlePage`, `titleCard`, `body`, `label`, `caption`…), `SectionHeader`, `Card size` e a escala
`space` saem.

## Andamento
- **Fase 1 (2026-12-17):** base em `src/ui/inoveo` e `/design-system`; nenhuma tela mudou.
- **Fase 2 (2026-12-17):** Início. Treino de hoje como card de destaque (rótulo de topo verde só com sessão em
  andamento); progresso da semana sem o brilho, com o rótulo "Progresso da semana" e o número grande; indicadores com
  número de card e rótulo em duas linhas (altura 108 → 132); nutrição, comunidade e "Complete seu perfil" como cards
  padrão, com ícones, ações e iniciais neutros e "Responder" em botão secundário; margem 20, 12 entre cards e 24
  depois da saudação. Exceções decididas no piloto: o nome na saudação continua verde (identidade); os três
  indicadores usam espaço interno 12, para caberem em linha; tempo do indicador em "45 min" e "1h12" (`durationParts`).
  Avatar e `TextButton` ganharam `tone="neutral"`, que vira o padrão no fim da migração.
- **Base para as áreas (2026-12-17):** controles do design system em `layer.raised` (botão secundário, botão de ícone,
  chip, pílula, trilhos, interruptor, avatar); folha e diálogo sem borda, com título `sectionTitle`; `EmptyState`
  redesenhado (card sem borda com ícone, título, explicação e o próximo passo; `inline` dentro de outro card);
  `ListRow` com segunda linha (`detail`); `Section` com `accessory` (botão próprio à direita).
- **Fase 3 (2026-12-17):** Treino e sessão. Sessão em andamento como destaque na aba (o resumo Tempo · Séries · Volume
  na tela da sessão; o recorde na evolução do exercício); "Iniciar" dos treinos e "Ver exercícios" neutros; botões
  tracejados viraram secundários; campos numéricos preenchidos sem borda; estados vazios de planos, histórico, sessão e
  evolução com o próximo passo. Coluna "Série" da grade de 34 para 44, para o rótulo de topo caber.
- **Escuro grafite (2026-12-17, aprovado):** o fundo quase preto (`#090B0A`) deixava o app pesado; o escuro passou a
  grafite: fundo `#141816` (secundário e campo `#181D1A`), `layer.card` `#1F2522`, `layer.raised` `#2A312D`, superfícies
  antigas um degrau acima (`#1A1F1C`, `#252B27`, folha `#1C2220`) e texto secundário `#9AA39E` (6,0:1 no card, 5,1:1 no
  elevado). Verde e texto principal iguais. O app continua abrindo no escuro; o claro segue como opção em Conta.
- **Ícones coloridos por tipo de dado (2026-12-17, pedido do responsável):** os ícones de categoria deixam de ser
  neutros e levam a cor do dado, no estilo do app Saúde: calorias e nutrição `data.energy` (laranja, o fogo nas kcal);
  treino `data.training` (verde); tempo `data.time` (turquesa); peso, medidas e perfil `data.body` (lilás); sono e
  carboidratos `data.hydration` (azul); recordes, objetivos e gorduras `data.achievement` (dourado); comunidade
  `data.community` (rosa). Em caixa (`ListRow`, `EmptyState`), o fundo é a mesma cor a 16% (`ds.alpha`). O minigráfico
  e as barras do Painel seguem a cor do dado. A regra do verde continua para ações, selecionados e progresso; ícones de
  ação (mais, editar, lixeira, seta) seguem neutros.
- **Fase 4 (2026-12-17):** Progresso, Diário, Corpo, Painel e os editores de refeição e de objetivo. A medição, o total
  do dia e as sessões por semana são os cards de destaque; objetivos, refeições, recuperação e as seções do Corpo usam
  `Section`; "Concluir" objetivo virou botão secundário (o verde fica com "Salvar"); estados vazios com o próximo passo.
  O total do dia saiu de `MealsSection` para `DayTotalCard`, para ficar no grupo do topo do Diário.
- **Fase 5 (2026-12-17):** Comunidade. Posts, desafio, grupos, convite e folhas sem borda e nos papéis; o desafio e o
  convite do squad são os cards de destaque; curtida em `data.community`; números do post nas cores do dado; estados
  vazios do feed, conquistas, desafios, grupos, squad, comentários e notificações com o próximo passo. Os chips de filtro
  passaram de 12 para `meta` (13) e altura 36: os quatro não cabem mais sem rolar, como os chips de medida do Progresso.
- **Fase 6 (2026-12-17):** Conta. O cartão da pessoa é o destaque; aparência, comunidade, privacidade, questionário,
  feedback e sair com o ícone num quadrado colorido, como nos Ajustes; "Excluir conta" virou botão secundário de perigo.
- **Fase 7 (2026-12-18):** acesso e onboarding. Títulos em `pageTitle`, campos e cartões de opção sem borda, objetivos
  com o ícone na cor do dado, revisão das respostas em `Card level="list"`.
- **Limpeza (2026-12-18):** saíram as variantes de texto do plano 1.2, os raios `fieldSm`/`field`/`cardSm`/`cardLg`, a
  escala `space`, `screenPadding`, o `SectionHeader` e o `Card size`; `DSText` sem `variant` usa `text`; `Card` sem
  `level` usa `standard`; `TextButton` e `Avatar` nascem neutros (`tone="brand"` quando forem a ação da tela). Campo de
  texto preenchido em `layer.raised`, borda só no foco e no erro; segmento ativo em `layer.top` (mais claro que o fundo
  do segmentado no escuro). O lint da hierarquia vale para `src/features/**`, `src/app/**` e os componentes de
  composição; os controles (botões, chips, segmentado, campo, aviso) guardam a própria tipografia.
- **Movimento (item 2), orientado pelo responsável em 2026-12-18:** 10 microinterações, uma por vez, nesta ordem: 5, 4,
  6, 7, 1, 2, 8, 9, 10, 3. Com Reanimated 4 (já instalado; o Framer Motion não roda no celular), constantes em
  `src/ui/inoveo/motion.ts`, "reduzir movimento" respeitado (fade de 150 ms ou troca imediata) e página interna
  `/dev/microinteracoes` (só em desenvolvimento). Adaptações: sem "alunos", "favoritos" nem "IA" no produto; hover e
  ímã só no app web. **Feita a 5 (esqueleto → conteúdo):** `Skeleton`, `SkeletonText`, `ListRowSkeleton`,
  `AreaChartSkeleton` e `Stagger` no Início, Treino (sugerido, planos, histórico), Progresso, Comunidade e Painel. O
  esqueleto ocupa o lugar desde o início, para não mostrar dado provisório errado, e os blocos aparecem depois de
  200 ms; os itens entram em sequência (40 ms, até 8) só quando a tela abriu carregando. Nos testes, o Reanimated é
  simulado em `jest.setup.js`.
- **Movimento nos componentes base (2026-12-22, pedido do responsável):** respostas a toque, seleção e resultado, em
  `src/ui/inoveo`, para valer em todas as telas sem mudar o layout. `Press` encolhe e volta com mola (linhas de lista
  esmaecem); segmentado, interruptor, chips e dock animam a troca; barras de progresso crescem; campo com erro balança
  (`useShake`); marcar série, curtir e salvar "saltam" (`Pop`); folha sobe com o fundo em fade; diálogo cresce de leve.
  Na sessão: segurar − / + repete (`useHoldRepeat`), o descanso conta os três últimos segundos com vibração e a última
  série do exercício vibra como conclusão. O aviso de falha deixa de usar o ícone verde de confirmação. `tapHaptic` usa
  as vibrações do sistema no Android. A numeração da lista de 2026-12-18 não tem descrição no repositório; estas não
  dizem qual item cumprem.
- **Vidro só no iPhone (2026-12-18, pedido do responsável):** `expo-glass-effect` (~58.0.6, já declarado no projeto).
  `GlassSurface` e `useGlassEnabled` (`src/ui/inoveo/glass-surface.tsx`): vidro só com `Platform.OS === 'ios'`,
  `isLiquidGlassAvailable()`, `isGlassEffectAPIAvailable()` (calculados uma vez, fora do render) e "Reduzir
  transparência" desligado (escutado em `reduceTransparencyChanged`); em qualquer outro caso o elemento usa o
  `fallbackStyle`, que é o visual de hoje. Aplicado no cabeçalho das telas empilhadas, que passa a ficar sobre a
  rolagem (só com vidro, as telas reservam o espaço dele). A barra de abas chegou a virar uma cápsula de vidro
  arredondada e flutuante, mas voltou à barra de sempre no mesmo dia: o responsável viu no iPhone e não gostou. Menus e
  popovers recebem o vidro quando existirem (microinteração 7). Sem opacidade no vidro nem nos pais; entrada pelo `glassEffectStyle` com `animate`.
  Android, iOS antigo e web: nada muda. Sem como testar o vidro aqui (Linux); conferir num iPhone com iOS 26.

## Acabamento "premium" (2026-12-17)
Itens levantados depois do piloto, para aproximar o app do acabamento dos apps da Apple. Aprovados:
1. **Superfícies sem borda** (acima). Feito em todas as áreas.
4. **Estado zero desenhado:** nada de tela só com "0", "—" ou caixa tracejada para quem está começando; no lugar, um
   convite com o próximo passo. Feito em todas as áreas (`EmptyState` com ícone na cor do dado, título, explicação e,
   quando cabe, o botão).
6. **Texto:** sem emoji na interface e sem frase genérica; dado concreto. Feito: a saudação mostra a semana ("2 treinos
   nesta semana, 1h12 no total."), a Comunidade do Início mostra quantas pessoas estão ativas.
7. **Sensação nativa:** barra de abas e cabeçalhos com desfoque (`expo-blur`, dependência nova aprovada no escopo;
   instalar na versão do SDK quando a etapa começar), título grande que encolhe ao rolar nas abas, folhas com alça que
   param no meio, e carregamento com contorno do conteúdo no lugar do indicador girando. Etapa própria, porque mexe em
   componentes de todas as telas. **Pendente:** o título que encolhe e o contorno pulsante do carregamento são
   movimento (item 2) e esperam a orientação do responsável; o desfoque espera a confirmação para instalar `expo-blur`.

Fora por ora: **movimento** (2), que o responsável vai orientar diretamente; **ícones** (3, troca do Material Icons por
um conjunto mais refinado — dependência nova) e **elemento-assinatura** (5, decisão de produto) aguardam decisão.

## Consequências
- As telas ficam menos verdes: o verde volta a apontar o que fazer.
- A migração terminou em 2026-12-18; a página `/design-system` mostra só os papéis, níveis e cores novos.
- Os valores novos que o plano do design não trazia (seção 20/700, rótulo de topo, escala 4–32, níveis de card) passam
  a ser a referência; mudanças neles voltam a este ADR.
