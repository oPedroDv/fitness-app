# ADR 0006 — Web em tela larga

**Status:** Aceito · **Data:** 2026-12-21 · Design aprovado pelo responsável em 2026-12-21 (página "Versão web" do
canvas "Fitness app — nova direção"), com o pedido de manter as mesmas rotas do celular.

## Contexto
A web é o export do app: em computador, as telas do celular esticavam até a largura da janela.

## Decisão
- **Mesmas rotas e mesmos dados.** Não há rota só da web. Cada tela escolhe o layout com `useWideLayout()` (web e janela
  a partir de 1024 px); no app nativo é sempre falso.
- **Menu.** A dock vira o `TopBar`: as mesmas quatro abas, com os nomes escritos, "Publicar" e o avatar.
- **Largura.** Tela já desenhada para computador usa até 1280 px (`ds.wide.content`). As outras usam o layout do celular
  numa coluna central de 720 px (`ds.wide.reading`, padrão do `DSScreen`) até ganharem o seu.
- **Um PR por tela**, começando pelo menu e pelo Início.

## Consequências
- Os dados de uma tela com dois layouts ficam num hook próprio (ex.: `useHomeData`), para os dois não divergirem.
- Nas telas de acesso a janela se divide: marca e título à esquerda, formulário à direita. A abertura termina na marca
  (`AUTH_BRAND_POSITION_WIDE`); mude os dois juntos.
