# Inoveo — Plano de implementação por fases

Referência visual: protótipo `Inoveo App.dc.html` (versão anterior em `Inoveo App v1.dc.html`).
Os nomes de componentes seguem o brief de design; adapte ao padrão do repositório.

Cada fase termina com algo que pode ir para produção. As fases 1 a 3 são sequenciais; da 4 em diante podem andar em paralelo.

---

## Fase 0 — Decisões e preparação

Resolver antes de escrever código, porque mudam o escopo das fases seguintes.

**Decisões pendentes**

- [ ] **Metas nutricionais.** O brief pede meta de kcal, proteína e água no Início. As regras do produto dizem "sem metas de calorias". Escolher uma:
  - A) Adotar metas (o usuário define as próprias; nunca sugeridas pelo app).
  - B) Manter sem metas: o card de nutrição mostra totais e divisão de macros, sem anel de "% da meta".
- [ ] **Comunidade.** O brief coloca Comunidade na barra inferior e no Início. No app atual, squad e feed não existem. Escolher:
  - A) Entra agora (Fase 8 sobe de prioridade).
  - B) Fica para depois: a barra usa as rotas atuais (Início, Treino, Progresso, Diário, Conta) até a Comunidade existir.
- [ ] **Calorias gastas** (card "Calorias hoje"): definir a fonte — integração com Apple Saúde / Health Connect, estimativa pela sessão, ou remover o card.
- [ ] **Extras do design anterior** (treinos prontos, painel, marcos, desafio, retorno, squad, feed): quais entram e em que ordem.

**Preparação**

- [ ] Logo final (SVG) e ícone do app.
- [ ] Fotos: imagem do card "Treino de hoje" (escura, tratada) e avatares padrão.
- [ ] Biblioteca de ícones única, traço simples (o protótipo usa Material Symbols Rounded).
- [ ] Feature flags para tudo que for "extra", para ligar por usuário ou por versão.

---

## Fase 1 — Fundação visual (design system)

**Objetivo:** todo componente novo usa tokens; nenhuma cor ou tamanho solto nas telas.

### 1.1 Tokens de cor

| Token | Escuro | Claro |
|---|---|---|
| color.background.primary | #090B0A | #F2F4F2 |
| color.background.secondary | #0E1210 | #E9EDEA |
| color.background.input | #0E1210 | #F6F8F6 |
| color.background.nav | rgba(11,14,12,.94) | rgba(255,255,255,.94) |
| color.surface.primary | #121614 | #FFFFFF |
| color.surface.elevated | #1C211E | #E8ECE9 |
| color.surface.sheet | #151A17 | #FFFFFF |
| color.overlay | rgba(0,0,0,.6) | rgba(10,20,14,.35) |
| color.border.subtle | rgba(255,255,255,.07) | rgba(12,24,16,.08) |
| color.border.strong | rgba(255,255,255,.13) | rgba(12,24,16,.14) |
| color.text.primary | #EEF2EF | #0E1410 |
| color.text.secondary | #8F9993 | #56605A |
| color.text.tertiary | #5E6862 | #8A938E |
| color.text.onBrand | #06140A | #06140A |
| color.brand.primary | #74D08A | #1E8A43 |
| color.brand.secondary | #4E9C64 | #57B070 |
| color.brand.soft | rgba(116,208,138,.13) | rgba(46,160,87,.12) |
| color.feedback.success | #74D08A | #1E8A43 |
| color.feedback.warning | #F2A541 | #C77A12 |
| color.feedback.error | #F07A6B | #C8442F |
| color.data.energy | #F2A541 | #D9822B |
| color.data.hydration | #6F9FDC | #2F6FB5 |

Botão primário: gradiente vertical #93E3A9 → #62C47D com texto `color.text.onBrand` (igual nos dois temas).

### 1.2 Tipografia (Geist)

| Estilo | Tamanho / peso | Uso |
|---|---|---|
| display | 31 / 700, tracking −2,5% | Saudação |
| title.page | 32 / 800 | Título das abas |
| number.hero | 38–42 / 700 | 78%, kcal do dia, medida atual |
| title.card | 17 / 600 | Título de card |
| number.card | 18–23 / 700 | Indicadores, nome do treino |
| body | 15 / 500 | Texto corrido, inputs |
| label | 13 / 600 | Rótulos, metadados |
| caption | 11–12 / 500 | Texto auxiliar |

Números com `tabular-nums` em cronômetros e indicadores.

### 1.3 Espaçamento, raios e áreas de toque

- Espaçamento: 4 · 8 · 10 · 12 · 14 · 16 · 18 · 20 · 24. Margem lateral das telas: 18–20.
- Raios: 10 (campos pequenos) · 14 (inputs, segmentados) · 18 (cards de indicador) · 20–22 (cards) · 30 (topo das folhas) · pílula.
- Área de toque mínima: 44 × 44. Respeitar safe areas em cima e embaixo.

### 1.4 Tema

- [ ] Provider de tema com Sistema / Claro / Escuro, persistido nas preferências (tela Conta).
- [ ] Escuro como padrão no primeiro uso.

### 1.5 Componentes base

PrimaryButton · SecondaryButton · IconButton · Card · Avatar · SectionHeader · LinearProgress · CircularProgress · Chip · SegmentedControl · Toggle · TextField · BottomSheet · Dialog · Toast · EmptyState.

Estados obrigatórios em cada componente interativo: normal, pressionado (escala 0,97–0,98), selecionado, carregando, concluído, desabilitado (opacidade 0,4), erro.

**Critério de aceite:** uma página interna (ou Storybook) mostra todos os componentes, nos dois temas e em todos os estados.

---

## Fase 2 — Navegação

**Objetivo:** nova barra inferior sem quebrar as rotas existentes.

| Item da barra | Destino |
|---|---|
| Início | `/` |
| Histórico | `/training`, com controle segmentado Treinos · Progresso · Diário levando a `/training`, `/progress`, `/diary` |
| + (central) | Folha de ações rápidas (não é rota) |
| Comunidade | `/community` (nova). Se a decisão da Fase 0 for "depois", usar a barra com as rotas atuais |
| Perfil | `/account` |

- [ ] Folha de ações rápidas: iniciar ou continuar treino, registrar refeição, adicionar 250 ml de água, registrar medição, sono e recuperação.
- [ ] Mini barra "sessão em andamento" acima da tab bar em todas as abas, exceto Início.
- [ ] Indicador da aba ativa: ícone preenchido + traço verde abaixo do rótulo.
- [ ] Deep links e botão voltar do Android continuam funcionando.

---

## Fase 3 — Início

**Objetivo:** reproduzir a referência na mesma ordem de blocos, com dados reais.

Ordem: AppHeader → GreetingSection → WeeklyProgressCard → TodayWorkoutCard → 3 × MetricCard → NutritionDashboard → CommunityCard.

**Contratos de dados (sugestão)**

```ts
type WeeklyProgress = { percent: number; deltaVsLastWeek: number; history: number[] } // últimas 6 semanas
type TodayWorkout = { workoutId: string; name: string; estimatedMin: number; level: string; imageUrl?: string }
type Metric = { value: number; unit: string; label: string; trend: number[] }      // últimos 8 dias
type Nutrition = { kcal: number; proteinG: number; waterL: number; goals?: { kcal: number; proteinG: number; waterL: number } }
type CommunitySummary = { avatars: string[]; count: number }
```

**Regras**

- [ ] Progresso da semana = séries concluídas ÷ séries planejadas no plano ativo. Comparação só com a semana anterior da própria pessoa.
- [ ] TodayWorkoutCard tem 3 estados: próximo treino do plano, "Treino livre" (sem plano) e sessão em andamento (cronômetro + "Continuar treino").
- [ ] Ao tocar em "Iniciar treino", mostrar carregando até a sessão abrir.
- [ ] Se a decisão da Fase 0 for "sem metas", `goals` vem vazio e o card mostra só totais.
- [ ] Indicadores de progresso animam ao entrar na tela (≈1 s, desligado com "reduzir movimento").
- [ ] Estados vazios: sem plano, sem refeições, sem medições.
- [ ] Telas pequenas (≤ 360 pt): os 3 indicadores continuam em linha, com fonte menor; sem rolagem horizontal.

---

## Fase 4 — Treino e sessão

- [ ] `/training`: iniciar ou continuar sessão, planos com seus treinos, histórico.
- [ ] `/session/[id]` em andamento: cronômetro, séries com "última vez", marcar série, descanso automático (+15 s, pular), adicionar série ou exercício, finalizar ou descartar.
- [ ] `/session/[id]` concluída: ver, corrigir, excluir (com confirmação).
- [ ] Folha de catálogo de exercícios com busca, filtro por grupo e criação de exercício personalizado.
- [ ] Folha "Finalizar sessão" com duração, volume, séries e exercícios.
- [ ] `/exercise/[id]`: recorde pessoal, 1RM estimado, gráfico de carga máxima, sessões anteriores.
- [ ] `/plan/edit`: criar, editar, arquivar, excluir.

---

## Fase 5 — Progresso e Diário

- [ ] `/progress`: 7 medições com gráfico, registrar (folha) e excluir (confirmação); objetivos ativos e encerrados.
- [ ] `/goal/edit`: criar, editar, concluir, abandonar.
- [ ] `/diary`: navegação por dia, total de kcal e macros, refeições, recuperação (sono, qualidade, como se sente, dia de descanso).
- [ ] Novo: registro de água por dia (necessário para o card de nutrição).
- [ ] `/meal/edit`: registrar, editar, excluir.

---

## Fase 6 — Acesso e Conta

- [ ] `/sign-in`, `/register` (com aceite dos termos e dos dados de saúde), `/forgot-password`, `/reset-password`, com validação inline.
- [ ] `/account`: perfil, aparência, feedback, sair (confirmação), excluir conta (folha com digitação de "EXCLUIR").

---

## Fase 7 — Polimento e QA

- [ ] Microinterações: pressionar, transições entre telas, toasts, atualização das barras ao registrar.
- [ ] Acessibilidade: contraste 4,5:1 nos dois temas, rótulos para leitores de tela nos botões só com ícone, tamanhos de fonte dinâmicos.
- [ ] Testes em tela pequena, tela grande e com teclado aberto.
- [ ] Revisão visual lado a lado com o protótipo.

---

## Fase 8 — Extras (atrás de feature flags)

Ordem sugerida, da menor para a maior dependência de backend:

1. **Treinos prontos** — modelos que viram planos do usuário.
2. **Marcos** — conquistas pessoais (nº de sessões, recordes, semanas seguidas).
3. **Painel** — últimas 8 semanas: sessões, volume, sono médio, média de kcal.
4. **Desafio** — sempre contra o próprio mês anterior.
5. **Retorno** — após X dias sem treinar, sugerir recomeço com cargas a 80%.
6. **Squad e Feed** — exige backend social (ADR 0022). Regras: o squad vê só se a pessoa treinou e o que ela escolher publicar; cargas, séries e refeições nunca entram num post; o peso só aparece se a pessoa escolher incluí-lo naquele post, e o anexo com números exige o consentimento de compartilhamento, aceito uma vez por conta na primeira publicação com números e revogável em Conta (sem ele, o composer não oferece o anexo); compartilhar é opcional a cada sessão; sem ranking entre pessoas.

---

## Regras do produto (valem em todas as fases)

- Dados privados por padrão.
- Comparar a pessoa só com ela mesma.
- Metas nutricionais conforme a decisão da Fase 0.
