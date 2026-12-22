import { type DayEvent, hourOf, placeEvents, rulerStart } from './ruler';

const event = (key: string, hour: number, until?: number): DayEvent => ({ key, kind: 'meal', title: key, detail: '', hour, until });

describe('régua do dia', () => {
  it('começa às 6h, ou antes quando algo aconteceu mais cedo', () => {
    expect(rulerStart([])).toBe(6);
    expect(rulerStart([event('a', 8)])).toBe(6);
    expect(rulerStart([event('a', 5.5)])).toBe(3);
    expect(hourOf(new Date(2026, 11, 18, 8, 30))).toBe(8.5);
  });
  it('põe cada evento na hora dele e o treino com a duração', () => {
    const { items, lanes } = placeEvents([event('b', 15, 16), event('a', 6)], 1800, 150);
    expect(items.map((e) => [e.key, e.x, e.width, e.lane])).toEqual([
      ['a', 0, 0, 0],
      ['b', 900, 100, 0],
    ]);
    expect(lanes).toBe(1);
  });
  it('desce o rótulo que cobriria o anterior e recua o do fim do dia', () => {
    const { items, lanes } = placeEvents([event('a', 7), event('b', 7.5), event('c', 23.9)], 1800, 150);
    expect(items.map((e) => e.lane)).toEqual([0, 1, 0]);
    expect(items[2].labelX).toBe(1650);
    expect(lanes).toBe(2);
  });
});
