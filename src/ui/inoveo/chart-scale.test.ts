import { niceTicks } from './chart-scale';

describe('marcas do eixo', () => {
  it('usa passos redondos que cobrem os valores', () => {
    expect(niceTicks([80, 79.5, 78.4])).toEqual([78, 79, 80]);
    expect(niceTicks([35, 36])).toEqual([35, 35.5, 36]);
    expect(niceTicks([0, 230])).toEqual([0, 200, 400]);
  });
  it('abre uma faixa em volta de uma série constante', () => {
    const ticks = niceTicks([98, 98]);
    expect(ticks[0]).toBeLessThan(98);
    expect(ticks[ticks.length - 1]).toBeGreaterThan(98);
  });
});
