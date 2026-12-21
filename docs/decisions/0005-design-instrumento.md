# ADR 0005 — Direção visual Instrumento (fundação)

**Status:** Aceito · **Data:** 2026-12-21 · Direção aprovada pelo responsável em 2026-12-21 (proposta "Instrumento",
mock navegável no canvas "Fitness app — nova direção"). Substitui os valores do ADR 0003 e os tamanhos e pesos do ADR
0004; os **nomes** dos tokens e dos papéis de texto do ADR 0004 continuam.

## Contexto
O app tinha identidade, mas visual genérico: verde em degradê em muitos lugares, números pesados (700/800), legendas em
caixa alta e cards todos iguais. A direção Instrumento trata o app como um instrumento de medida: neutros calmos, um
único verde com sentido e números leves e grandes.

## Decisão
**Cor.**
- Claro "Névoa": base `#F4F4F1`, placa `#FFFFFF`, tinta `#111412`, texto de apoio `#5C625E`.
- Escuro "grafite": base `#121513`, placa `#1B1F1C`, tinta `#EDF0EE`, texto de apoio `#9BA39E`.
- Verde Pulso: `#62E08A` para preenchimento, sempre com texto `#0A0B0A` (`fixed.pulse`). Para texto e linhas usa
  `brand.primary` (`#12843F` no claro, `#62E08A` no escuro).
- Regra: o verde ocupa no máximo 5% da tela e significa "você, agora, feito". As cores por tipo de dado ficam neutras;
  o ícone diz a categoria.
- Sem degradês: `primaryGradient` e os outros pares viram cor sólida até os componentes deixarem de desenhar SVG.

**Tipografia.** Só Geist. Os números grandes usam o peso 300 com tracking negativo e números tabulares (`numeral`
64, `numberLarge` 44, `numberMedium` 28). Os títulos usam o peso 600. `overline` passa a ser uma legenda em frase
(15/500), sem caixa alta. Geist Mono não entra, nem em unidades e horários.

**Materiais e peças** (`src/ui/inoveo/instrument.tsx`, `card.tsx`, `tab-bar.tsx`):
- **Placa** (`Card`): sem borda. No claro, sombra de 4–6%; no escuro, 1 px de luz no topo. O destaque perde o brilho
  radial.
- **Lâmina** (`Blade`, `BladeWeek`, `BladeProgress`): barras inclinadas 26°, como as da marca, para tudo que mede
  progresso do usuário.
- **Cápsula** (`Capsule`): o elemento ao vivo (descanso, cronômetro), preto nos dois temas, raio 28. Só uma por tela.
- **Métrica** (`Metric`): numeral leve com a unidade pequena ao lado e a legenda embaixo.
- **Dock** (`TabBar`): pílula flutuante; a aba ativa vira pílula de tinta com rótulo, e o + verde fica no meio. A troca
  de aba anima, exceto com "reduzir movimento".

**Raios concêntricos:** 28 (Cápsula, destaque), 20 (placa), 14 (controle) e pílula.

## Consequências
- As telas mudam de visual sem mudar de código, porque os nomes ficaram. Cada tela ainda será recomposta com as peças
  novas, numa fase própria com PR próprio, começando pelo Início.
- Os botões verdes que tinham texto `onBrand` sobre `brand.primary` agora usam `fixed.pulse`. No claro, `brand.primary`
  é verde escuro e não serve de fundo para a tinta.
- A página `/design-system` mostra as peças novas nos dois temas.
- Fora desta fase: as telas, a comunidade v2 (depende do backend) e o login com Apple/Google (depende do backend).
