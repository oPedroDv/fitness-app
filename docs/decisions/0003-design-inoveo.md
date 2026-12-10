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
