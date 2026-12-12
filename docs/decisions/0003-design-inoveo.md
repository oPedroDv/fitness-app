# ADR 0003 — Design INOVEO: decisões de escopo e fundação visual

**Status:** Aceito · **Data:** 2026-12-10 · Decisões tomadas pelo responsável na fase 0 do plano.
Fonte: `docs/design/handoff-inoveo/` (export do Claude Design: protótipo `Inoveo App.dc.html` e
`PLANO-DE-IMPLEMENTACAO.md`). Substitui a tentativa de redesign "Treno", desfeita (código guardado no branch local
`backup/redesign-treno`).

## Contexto
O app ganha um visual novo (marca INOVEO), implementado por fases com entrega revisável a cada uma. O plano deixa
decisões em aberto na fase 0, porque mudam o escopo, e pede uma biblioteca de componentes antes das telas.

## Decisão
**Escopo (fase 0).**
- Sem metas nutricionais: o card de nutrição mostra só totais e macros, sem anel de "% da meta" (regra atual do produto).
- Comunidade fica para depois: não entra na barra inferior nem no Início até existir backend social.
  - **Atualização 2026-12-12:** com o backend social pronto (ADR 0022 do backend), a Comunidade entra na barra no lugar do Diário; o Diário fica no segmentado Progresso · Diário da aba Progresso (`/diary` redireciona).
- O card "Calorias hoje" (gasto) sai: o app não tem fonte para esse dado.
- Nenhum extra agora (treinos prontos, painel, marcos, desafio, retorno, squad, feed): só as fases 1 a 7.
- Registro de água sai por ora: não existe no backend nem no escopo do MVP.

**Fundação (fase 1).**
- Tokens em `src/ui/inoveo/tokens.ts`, iguais às tabelas 1.1 a 1.3 do plano; onde o plano não traz o valor, o do
  protótipo (marcado no arquivo).
- Tema: os tokens seguem a aparência que já existe (Conta › Aparência: Sistema, Claro, Escuro); `useDS()` lê o tema
  atual. Primeiro uso: escuro (plano 1.4).
- Componentes base em `src/ui/inoveo/` (lista do plano 1.5), com os estados normal, pressionado (0,98), selecionado,
  carregando, concluído, desabilitado (0,4) e erro, onde se aplicam. Convivem com os de `@/ui` até as telas migrarem.
- Página interna `/design-system` com todos os componentes nos dois temas (critério de aceite da fase).

**Dependências novas** (aprovadas): `@expo-google-fonts/geist` (fonte Geist 400–800) e `react-native-svg`
(degradê do botão primário, anel de progresso, gráficos). Ícones: MaterialIcons do `@expo/vector-icons`, já
instalado, no lugar de Material Symbols Rounded (sem peso fino nem variante arredondada).

## Consequências
- As telas atuais não mudam na fase 1, exceto o tema escuro no primeiro uso.
- A Figtree e os componentes antigos saem quando a última tela migrar (fase 7).
- O que o protótipo não define (ex.: estado "concluído" dos botões) segue o padrão mais próximo do protótipo e é
  listado no relatório de cada fase.

## Fases 2 e 3 (2026-12-10)
- **Barra inferior:** estilo "Rotas" do protótipo, com as 5 abas atuais e sem o "+" central (logo, sem a folha de
  ações rápidas). Mini barra da sessão em andamento acima da barra, em todas as abas menos o Início.
- **Início:** cabeçalho (marca e avatar, sem notificações), saudação, progresso da semana, treino de hoje,
  3 indicadores e nutrição. Saíram do Início "Resumo do dia" e "Objetivos ativos" (continuam no Diário e em Progresso).
  - Progresso da semana = séries feitas ÷ séries planejadas do plano de referência, até 100%, com a semana anterior e
    barras de 6 semanas. Dados do novo `GET /api/v1/sessions/weekly-summary` (UC-TR-24 do backend).
  - Indicadores: volume e tempo da semana (minigráfico das 6 semanas) e peso corporal (últimas 8 medições), no lugar
    de "Calorias hoje".
  - Nutrição sem anel de meta: kcal do dia e totais de proteínas, carboidratos e gorduras.
  - Treino de hoje sem foto (o app não tem imagens) e sem "nível": mostra a duração média das vezes anteriores e o
    número de exercícios.

## Fase 4 — Treino e sessão (2026-12-11)
- Aba Treino, sessão (em andamento e concluída), folhas de catálogo e de finalizar, evolução por exercício e editor
  de plano no visual INOVEO. Lógica e rotas iguais.
- Confirmações passam a usar o diálogo do protótipo (`useConfirm`, provedor na raiz); os avisos (`useToast`) usam o
  `Toast` novo em todo o app. As telas ainda não migradas continuam com a confirmação do sistema.
- Sessão: resumo Tempo · Séries · Volume; grade Série · Última vez · valores · check, com carga antes das repetições;
  descanso flutuante com barra de tempo. Observações continuam na sessão (o protótipo não as mostra).
- Concluída: leitura com "Corrigir registros"; excluir no cabeçalho. Histórico mostra duração e nº de exercícios (o
  resumo da API não traz séries nem volume).
- Evolução: recorde, 1RM estimado (Epley, só em força), gráfico por sessão e sessões anteriores.
- Editor de plano mantém os parâmetros planejados por exercício (o protótipo só lista os nomes). "Excluir" só aparece
  para plano nunca usado; o usado só pode ser arquivado, como o backend exige.
- Catálogo ganhou filtro por grupo muscular (parâmetro `muscleGroup`, que a API já tinha).

## Fases 5 e 6 — Progresso, Diário, Acesso e Conta (2026-12-11)
- Progresso: medição com gráfico de área e folha "Registrar"; histórico com variação e exclusão; objetivos em abas
  Ativos e Encerrados. Diário: navegação por dia em pílula, total com barra de macros, refeições e recuperação.
- Sem metas nem água (decisões da fase 0): o total do dia não mostra "Meta diária" e não há card de água.
- "Como você se sente" mantém a escala 1–5 da API (Muito ruim … Muito boa) em vez dos 4 rótulos do protótipo.
- Editor de objetivo mantém Tipo e Descrição, que a API usa; editor de refeição mantém o tipo (chips) e a descrição.
- Acesso: textos do protótipo; validação de e-mail antes de enviar (Entrar, Recuperar) e confirmação de senha em
  Nova senha. Textos dos aceites seguem os atuais (em validação jurídica).
- Conta: o card do perfil abre o formulário de perfil logo abaixo; feedback continua como link externo
  (`EXPO_PUBLIC_FEEDBACK_URL`), sem a folha do protótipo, porque não há API de feedback; exclusão de conta pede a senha,
  como a API exige, em vez de digitar "EXCLUIR".
- Degradês em SVG medem o pai e desenham em pixels (`FillSvg`): no nativo, tamanho em % cortava os botões.
- Componentes novos: `AreaChart`, `PillButton`, `FillSvg`.

## Fase 7 — Polimento (2026-12-12)
- Contraste 4,5:1 (decisão do responsável): `text.tertiary` escuro #5E6862 → #77847C; claro #8A938E → #69726D;
  `brand.primary` claro #1E8A43 → #1B7A3B (e `success`); `error` claro #C8442F → #C5432E. Demais cores do protótipo.
- Animações do protótipo: barra de progresso cresce em 1 s `cubic-bezier(.2,.8,.2,1)`; aviso entra e sai em 0,2 s
  (o protótipo não define o tempo do aviso). Transições entre telas: as nativas da pilha.
- Botões e controles: todos com nome acessível (varredura automática nas telas principais). Fonte do sistema
  respeitada (nada desliga a escala); rótulos estreitos encolhem até 80% em vez de cortar (só no nativo).
- Histórico mostra o dia como no protótipo ("Ontem · qua, 09 dez"); aviso de privacidade com o texto do protótipo.

## Fase 8 — Painel (2026-12-12)
- Primeiro extra: tela "Painel" do protótipo (`/dashboard`), aberta pelo "Ver detalhes" do card de nutrição do Início
  (decisão do responsável), sem feature flag. Sessões por semana, sessões e volume do mês, sono médio e média diária
  de kcal nas últimas 8 semanas.
- Seção "Nutrição" abaixo (não está no protótipo; decisão do responsável): kcal média por dia em cada semana e média
  diária de macronutrientes, contando só os dias com o valor informado. Sem metas.
- Backend: `GET /meals/weekly-summary` (UC-NU-05) e `GET /sessions/totals` (UC-TR-25). Sono médio vem do histórico de
  recuperação (até 100 registros).
