# Handoff: SaaS Fitness (app mobile, direção visual B)

## Visão geral
App de fitness para quem treina por conta própria (academia, corrida, ciclismo, funcional, cross training). Reúne treino, alimentação, recuperação e evolução. Idioma pt-BR. Stack alvo: **React Native + Expo** (também web). Mobile primeiro, largura de referência 390 pt. Temas claro e escuro.

Uso típico: na academia, entre séries. Prioridades: toques rápidos, alvos ≥ 44 pt, números grandes e legíveis.

## Sobre os arquivos de design
Os arquivos deste pacote são **referências de design feitas em HTML**: protótipos que mostram aparência e comportamento. **Não são código de produção.** A tarefa é recriar essas telas no app Expo/React Native com os padrões da base de código (componentes RN, React Navigation ou Expo Router, `StyleSheet`, etc.).

- `FitnessApp.dc.html`: protótipo interativo com todas as telas. Abra no navegador (precisa de `support.js` na mesma pasta). Os parâmetros `direction` e `theme` ficam no `data-props`. Use a **direção B**.
- `theme.ts`: tokens (cores, tipografia, raios, tamanhos) prontos para usar no app.

## Fidelidade
**Alta fidelidade.** Cores, tipografia, espaçamentos, raios e textos são finais. Recrie fielmente. A moldura do celular e a barra de status do protótipo são só apresentação; não as implemente.

## Regras de conteúdo (obrigatórias)
- O app **registra e mostra** dados. Não avalia, não prescreve, não recomenda. Nada de "você está ótimo", metas de calorias sugeridas ou dicas de saúde. Variações são neutras ("−1,8 kg desde 04/09/2026").
- Dados de saúde são privados. Nada é social ou público.
- Números no padrão brasileiro: vírgula decimal (`72,4 kg`, `7,5 h`), milhar com ponto (`1.240 kcal`), datas `DD/MM/AAAA`. Use `toLocaleString('pt-BR')`. Aceite vírgula ou ponto nos inputs.
- Sem emojis, sem gradientes, sem fotos genéricas.
- Acessibilidade: texto com contraste ≥ 4,5:1 (as paletas já atendem); `accessibilityLabel` em todo controle sem texto (check de série, ±, setas de dia); `accessibilityRole` / `accessibilityState` em chips (selected), checkboxes (checked), switch e abas.

## Design tokens
Valores completos em `theme.ts`. Resumo:

**Claro (padrão):** bg `#F7F4EE` · surface `#FFFFFF` · surface2 `#EFEBE3` · line `#E3DDD1` · track `#EBE6DC` · text `#1D2625` · muted `#566361` · accent `#0F7A74` (texto sobre ele: `#FFFFFF`) · accentInk `#0D6F69` · accent2 (coral) `#D0553B` · danger `#B3261E`
**Escuro:** bg `#111918` · surface `#182322` · surface2 `#21302E` · line `#2B3C3A` · text `#E8EFED` · muted `#9FB2AF` · accent `#4FC4BB` (texto sobre ele: `#0A1615`) · accentInk `#62D3CA` · accent2 `#FF8F78` · danger `#FF8A7A`

Para que serve cada cor:
- `accent`: preenchimento de botão primário, chip/segmento selecionado, check de série concluída, indicador de aba ativa, switch ligado.
- `accentInk`: links/botões de texto, linha do gráfico, barras de progresso dos objetivos.
- `accent2` (coral): **apenas** o ponto de "Sessão em andamento". Não use em outros lugares.
- `muted`: rótulos, metadados, eyebrows.

**Tipografia:** Figtree (Google Fonts, `@expo-google-fonts/figtree`). Títulos em ExtraBold 800 com letterSpacing −0,02em. Corpo em Regular 400 / SemiBold 600. Escala em `theme.ts › type`. Números sempre `tabular-nums`.

**Raios:** card 24 · botão/input 16 · chip 999 (pílula) · checkbox 8 · bottom sheet 24 (só cantos superiores).
**Bordas:** 1 px `line` em cards e inputs. Foco em input: borda `accentInk`.
**Sombras:** nenhuma dentro do app. A separação vem da borda e da diferença entre bg e surface.
**Espaçamento:** padding horizontal de 20 (abas), 24 (auth), 16 (sessão/editor). Gap entre blocos de 20–24, dentro de cards de 6–12. Padding de card de 16–18.

## Componentes base
- **Botão primário:** altura 52 (56 no CTA principal da aba Treino e em "Finalizar sessão"), raio 16, fundo `accent`, texto `onAccent` Bold 16.
- **Botão secundário:** igual, com fundo `surface2` e texto `text`.
- **Botão tracejado** ("+ Adicionar exercício"): altura 52, borda 1 px tracejada `line`, fundo transparente.
- **Botão de texto/link:** `accentInk` SemiBold 15, minHeight 44.
- **Ação destrutiva:** texto `danger` SemiBold 15. Na confirmação de excluir conta, botão cheio `danger` com texto `bg`.
- **Input:** altura 50, raio 16, fundo `surface`, borda `line`, padding horizontal 14, fonte 16. Rótulo acima: SemiBold 13 `muted`, gap 6.
- **Chip:** altura 44, padding horizontal 16, pílula, borda 1 px. Off: fundo `surface`, borda `line`, texto `text`. On: fundo e borda `accent`, texto `onAccent`. SemiBold 14.
- **Segmentado** (qualidade do sono, nível, tema, recuperação 1–5): grid de colunas iguais, gap 6, altura 44–48, raio 16, mesmos estados do chip.
- **Card:** fundo `surface`, borda 1 px `line`, raio 24.
- **Barra de progresso:** altura 6, raio 3, trilho `track`, preenchimento `accentInk` (`accent` no card da sessão).
- **Switch:** 52×32, knob 26. Off: trilho `track`, knob `muted`. On: trilho `accent`, knob `onAccent`. Transição de 150 ms.
- **Checkbox:** 24×24, borda 2 px (`muted` off / `accent` on), fundo `accent` quando marcado, check branco.
- **Bottom sheet:** fundo `bg`, cantos superiores de 24, scrim `rgba(0,0,0,.5)` (tocar fecha), alça de 40×5 `line`. Catálogo com altura máxima de 82%.
- **Toast:** fundo `text`, texto `bg`, SemiBold 15, raio 16, a 100 pt da base, some em 2,4 s.
- **Tab bar:** 5 colunas iguais, altura 60 + safe area, borda superior 1 px `line`, fundo `bg`. Cada aba tem um traço de 22×4 acima do rótulo (cor `accent` quando ativa, transparente quando não). Rótulo 12, ativo Bold `text`, inativo Medium `muted`. No protótipo não há ícones. Se adicionar, mantenha o rótulo de texto.

## Telas

### Auth
**Login:** espaço de logo (quadrado 48, `accent`, raio 16), eyebrow "SaaS Fitness", H1 "Entrar", subtítulo "Treino, alimentação, recuperação e evolução num só lugar.", campos E-mail e Senha (com botão "Mostrar/Ocultar" dentro do campo), botão "Entrar", link "Esqueci minha senha" e, no rodapé, "Não tem conta? **Criar conta**". Erro: "Informe e-mail e senha." em `danger` SemiBold 14, com `role=alert`.

**Cadastro:** "‹ Voltar", H1 "Criar conta", campos Nome, E-mail e Senha ("Mínimo de 8 caracteres"), e **2 aceites obrigatórios e separados**:
1. "Li e aceito os Termos de uso e a Política de privacidade." (links em `accentInk`)
2. "Autorizo o tratamento dos meus dados de saúde (treinos, medidas, alimentação e sono) para o funcionamento do app. Esses dados são privados."

O botão "Criar conta" fica com opacidade 0,55 enquanto os dois aceites não estiverem marcados. Validação ao tocar: nome preenchido, e-mail válido, senha ≥ 8, ambos os aceites. Erros: "Preencha nome, e-mail válido e senha com 8 ou mais caracteres." ou "Para criar a conta, é preciso aceitar os termos e autorizar o tratamento dos dados de saúde."

**Recuperar senha:** texto "Informe o e-mail da conta. Enviaremos um link para criar uma nova senha.", campo E-mail (pré-preenchido com o do login) e botão "Enviar link". Sucesso: card com "Se houver uma conta com **{email}**, você receberá um link…" e o botão "Voltar para entrar". A resposta não revela se a conta existe.

### 1. Início
- Eyebrow com dia da semana e data ("Sexta-feira, 04/12/2026"), H1 "Boa tarde, {primeiro nome}".
- **Card de sessão em andamento** (só se houver sessão): ponto coral 8 pt, "Sessão em andamento · 32:14" (tempo ao vivo), nome do treino (cardTitle), "2 de 13 séries · 0 de 4 exercícios", barra de progresso e botão "Continuar". Sem sessão: "Nenhuma sessão em andamento." e os botões "Treino livre" e "Ver planos".
- **Resumo do dia:** H2 e link "Abrir diário". Grid de 3 cards (minHeight 112): Alimentação (`1.240` / "kcal · 2 refeições"), Sono (`7,5 h` / "Qualidade: boa"), Recuperação (`4/5` / "Percepção informada" ou "Dia de descanso"). Sem dado: "—" e "Não informado". Tocar abre o Diário.
- **Objetivos ativos:** H2 e link "Ver todos". Cada objetivo é um card tocável com título, valor atual, barra de progresso e "Início 74,2 kg · Meta 70 kg até 31/03/2027".

### 2. Treino
- H1 "Treino". Se houver sessão: card com borda `accent`, "Em andamento · mm:ss" e "Continuar ›".
- Botão de 56 "Iniciar treino livre".
- **Planos:** H2 e "+ Novo plano". Card por plano: nome ("Treino A — Peito e tríceps"), "4 exercícios · 13 séries", lista resumida ("Supino reto 4 × 10 · 60 kg · …") e os botões "Iniciar" (primário) e "Editar" (secundário), lado a lado, com altura 48.
- **Histórico:** linhas com divisória superior. Coluna de data com 92 pt de largura ("02/12/2026"); à direita, nome e "58 min · 11 séries".
- Ao iniciar com uma sessão já ativa: confirmar a substituição.

### Registro da sessão (tela cheia, sem tab bar)
- Header fixo: "‹ Voltar" · eyebrow "Registro da sessão" · "Finalizar". Abaixo: nome do treino (22, ExtraBold), progresso das séries e, à direita, o cronômetro (30, ExtraBold).
- **Banner de descanso** (aparece ao concluir uma série; duração = descanso planejado do exercício, 60 s no treino livre): fundo `accent`, "Descanso", contagem regressiva grande, botões "+15 s" (contorno) e "Pular" (fundo `onAccent`). Some ao zerar.
- **Card por exercício:** nome (Bold 17), "Planejado: 4 × 10 · 60 kg" e "Remover". Grade de séries com as colunas `36 | 1fr | 1fr | 48`:
  - carga: "Reps" | "Carga (kg)"
  - duração: "Duração (min)" | vazio
  - distância: "Distância (km)" | "Tempo (min)"
  - Inputs de 46 de altura, numéricos (`keyboardType="decimal-pad"`), centralizados, SemiBold 18. Botão de check com 48×46: off com borda `line` e ícone `muted`; on com fundo `accent` e ícone `onAccent`. Série concluída: fundo dos inputs em `surface2`.
  - "+ Adicionar série" copia os valores da última série.
- Rodapé: "+ Adicionar exercício" (tracejado; abre o catálogo) e "Finalizar sessão" (56).
- **Sheet Finalizar:** "Finalizar sessão?", resumo (nome · tempo · séries), "Finalizar e registrar" (adiciona ao histórico: data, min, nº de séries concluídas), "Continuar treinando" e "Descartar sessão" (danger).

### Editor de plano (tela cheia)
- Header: "‹ Cancelar" · "Editor de plano" · "Salvar". Input "Nome do treino" (SemiBold 17).
- Card por exercício: "1. Supino reto", tipo ("Repetições e carga"), "Remover". Linha de inputs de 44: Séries | Reps (ou Min / Km) | Carga (kg) (ou Min; oculto para duração) | Descanso (s).
- "+ Adicionar exercício" abre o **catálogo** (bottom sheet): busca "Buscar por nome ou grupo" (ignora acentos e caixa) e uma lista com nome, "Grupo · Tipo" e "+". Tocar adiciona e fecha. Vazio: "Nenhum exercício encontrado."
- "Salvar plano" e, só ao editar um plano existente, "Excluir plano" (danger). Nome obrigatório.

### 3. Progresso
- H1, depois uma linha horizontal rolável de chips de medição: Peso, % de gordura, Cintura, Braço, Quadril.
- **Card da medição:** eyebrow "Peso · 27/11/2026", valor `72,4` (display 40) com a unidade em 20 `muted`, variação neutra "−1,8 kg desde 04/09/2026" (ou "Sem variação"). Gráfico de linha simples com altura 140: duas guias tracejadas (máx/mín), linha `accentInk` de 2,5 pt, primeiro ponto vazado e último ponto cheio, datas inicial e final abaixo. Sem eixo e sem zona "ideal". Input "Novo valor (kg)" e botão "Registrar" (data de hoje). Lista dos 4 registros mais recentes.
- **Objetivos:** H2 e "+ Novo objetivo". Card com título e prazo ("Até 31/03/2027" / "Sem prazo"), grade de 3 colunas Início | Atual | Meta e barra de progresso. Progresso = (atual − início)/(meta − início), limitado a 0–100. Funciona para metas de reduzir e de aumentar. Concluídos: card com borda tracejada, título e "Concluído em 20/11/2026".

### Objetivo (criar/editar/concluir)
Header "‹ Cancelar · Novo objetivo|Editar objetivo · Salvar". Campos: Objetivo, Unidade ("kg, %, cm, min…"), linha Início | Atual | Meta, Prazo (opcional, DD/MM/AAAA). Botões: "Salvar objetivo"; ao editar, "Marcar como concluído" (secundário) ou "Reabrir objetivo"; "Excluir objetivo" (danger). Validação: título, início e meta obrigatórios. Atual em branco assume o valor de início.

### 4. Diário
- Navegação por dia: botões quadrados de 48 "‹" e "›" (o "›" fica desabilitado, com opacidade 0,35, no dia de hoje) e, no centro, "Hoje" / "Ontem" / dia da semana e a data.
- **Card Total informado:** `1.240` kcal (36), "2 refeições" e, se alguma refeição tiver macros, a linha Proteínas | Carboidratos | Gorduras em gramas.
- **Refeições:** H2 e "+ Adicionar". Lista ordenada por horário: "ALMOÇO · 12:45" (rótulo `muted`), descrição e kcal à direita. Tocar abre a edição. Vazio: "Nenhuma refeição registrada neste dia."
- **Card Recuperação:**
  - Horas de sono: stepper −/+ de 0,5 h (0–16), valor "7,5 h".
  - Qualidade do sono: segmentado Ruim | Regular | Boa | Muito boa (tocar de novo desmarca).
  - Percepção de recuperação: segmentado 1–5, com legenda "1 · muito baixa" / "5 · muito alta" e o valor "4 de 5" no topo.
  - Switch "Dia de descanso".

### Refeição (criar/editar)
Header "‹ Cancelar · Nova refeição|Editar refeição · Salvar". Chips de tipo: Café da manhã, Almoço, Lanche, Jantar, Pré-treino, Pós-treino. Horário (time picker, padrão = agora), Descrição (multilinha, obrigatória), Calorias (opcional), Macronutrientes em g (opcional): Proteínas | Carboidratos | Gorduras. "Salvar refeição"; ao editar, "Excluir refeição". A refeição é salva no dia selecionado no Diário.

### 5. Conta
- Card com Nome e E-mail.
- **Perfil:** chips de modalidades (múltipla escolha): Academia, Corrida, Ciclismo, Funcional, Cross training. Nível (segmentado): Iniciante | Intermediário | Avançado. Altura: input de 84 pt + "m".
- **Aparência:** Claro | Escuro. Em produção, considere também "Sistema" (`useColorScheme`).
- Texto de privacidade: "Seus dados de saúde são privados. Nada do que você registra é público ou compartilhado com outras pessoas."
- Lista: "Enviar feedback ›" (link externo), "Sair", "Excluir conta" (danger). A exclusão abre um sheet: "Excluir conta?", "Todos os seus dados (treinos, medições, objetivos, refeições e recuperação) serão apagados de forma permanente. Essa ação não pode ser desfeita.", "Excluir conta permanentemente" (botão cheio danger) e "Cancelar".

## Interações e comportamento
- Navegação: tab bar com 5 abas. Sessão, editor de plano, objetivo e refeição são telas empilhadas sem tab bar. Ao trocar de tela, a rolagem volta ao topo.
- O cronômetro da sessão continua contando fora da tela (calcule a partir de `startedAt`; não use contador incremental). Também mostre o tempo no Início e no Treino.
- Feedback de salvar/excluir via toast: "Sessão registrada", "Plano salvo", "Objetivo salvo", "Objetivo concluído", "Medição registrada", "Refeição salva", "Conta criada", etc.
- Sugestão: haptics leves (`expo-haptics`) ao concluir uma série e ao fim do descanso.
- Animações: só transições curtas (150 ms) em switch e cores. As telas usam a transição padrão do navigator.

## Modelo de estado / dados
```
Plan        { id, name, exercises: PlanExercise[] }
PlanExercise{ id, name, type: 'carga'|'duracao'|'distancia', sets, a, b, restSec }
              // carga: a=reps, b=kg · duracao: a=min · distancia: a=km, b=min
Session     { id, name, planId?, startedAt, finishedAt?, exercises: SessionExercise[] }
SessionExercise { id, name, type, restSec, sets: { a, b, done }[] }
Measurement { id, kind: 'peso'|'gordura'|'cintura'|'braco'|'quadril'|…, unit, value, date }
Goal        { id, title, unit, start, current, target, deadline?, done, doneAt? }
Meal        { id, date, type, time, description, kcal?, protein?, carbs?, fat? }
Recovery    { date, sleepHours?, sleepQuality?: 'Ruim'|'Regular'|'Boa'|'Muito boa', perceived?: 1..5, restDay }
Profile     { name, email, modalities[], level, heightM, consentTermsAt, consentHealthAt }
```
Uma sessão ativa por vez. Guarde as datas e horas dos dois consentimentos.

## Catálogo de exercícios (dados do protótipo)
Supino reto, Supino inclinado com halteres, Crucifixo (Peito) · Tríceps na polia, Tríceps francês (Tríceps) · Puxada frontal, Remada curvada (Costas) · Rosca direta (Bíceps) · Desenvolvimento, Elevação lateral (Ombros) · Agachamento livre, Leg press 45°, Cadeira extensora (Pernas) · Levantamento terra (Posterior) · Burpee (Funcional) — tipo carga. Prancha (Core), Pular corda (Funcional) — duração. Corrida, Bicicleta, Remo ergômetro (Cardio) — distância.

## Assets
Nenhuma imagem. Logo: placeholder (quadrado `accent`). Ícones: só o check (polyline SVG 20×20, traço 2,6–3). Use `react-native-svg` ou um ícone equivalente de `@expo/vector-icons`.

## Arquivos
- `FitnessApp.dc.html`: protótipo interativo (referência de todas as telas e estados; lógica na classe `Component` no fim do arquivo).
- `support.js`: runtime necessário para abrir o protótipo no navegador.
- `theme.ts`: tokens da direção B (claro/escuro).
