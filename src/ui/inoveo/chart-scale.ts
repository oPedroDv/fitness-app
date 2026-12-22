/** Marcas redondas do eixo (passo 1, 2, 2,5 ou 5 × 10ⁿ) que cobrem os valores, em cerca de `count` linhas. */
export function niceTicks(values: number[], count = 3): number[] {
  const min = Math.min(...values);
  const max = Math.max(...values);
  // Série constante: abre uma faixa em volta do valor para a linha ficar no meio.
  const span = max - min || Math.max(Math.abs(max) * 0.02, 1);
  const raw = span / Math.max(1, count - 1);
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = ([1, 2, 2.5, 5, 10].find((m) => m * power >= raw * 0.999) ?? 10) * power;
  const from = Math.floor((max === min ? min - span / 2 : min) / step + 1e-9);
  const to = Math.ceil((max === min ? max + span / 2 : max) / step - 1e-9);
  return Array.from({ length: to - from + 1 }, (_, i) => Number(((from + i) * step).toPrecision(12)));
}
