export type DayEvent = {
  key: string;
  kind: 'weight' | 'meal' | 'workout' | 'now';
  title: string;
  detail: string;
  /** Hora do dia com fração: 8h30 → 8,5. */
  hour: number;
  /** Fim, para o que dura (treino). */
  until?: number;
};

const END = 24;

/** Hora local do dia com fração. */
export function hourOf(date: Date): number {
  return date.getHours() + date.getMinutes() / 60;
}

/** Começo da régua: 6h, ou antes quando algo aconteceu mais cedo (sempre de 3 em 3 horas). */
export function rulerStart(events: DayEvent[]): number {
  return Math.min(6, ...events.map((e) => Math.floor(e.hour / 3) * 3));
}

export type PlacedEvent = DayEvent & { x: number; labelX: number; width: number; lane: number };

/**
 * Posição de cada evento na régua de `width` pontos e a linha do rótulo (0 é a mais alta): rótulos próximos descem para
 * a linha seguinte em vez de se cobrir. Rótulo perto do fim recua para caber.
 */
export function placeEvents(events: DayEvent[], width: number, labelWidth: number): { items: PlacedEvent[]; lanes: number } {
  const start = rulerStart(events);
  const scale = width / (END - start);
  const ends: number[] = [];
  const items = [...events]
    .sort((a, b) => a.hour - b.hour)
    .map((e) => {
      const x = (e.hour - start) * scale;
      const labelX = Math.max(0, Math.min(x, width - labelWidth));
      const free = ends.findIndex((end) => end <= labelX);
      const lane = free < 0 ? ends.length : free;
      ends[lane] = labelX + labelWidth;
      const until = Math.min(END, e.until ?? e.hour);
      return { ...e, x, labelX, lane, width: Math.max(0, (until - e.hour) * scale) };
    });
  return { items, lanes: Math.max(1, ends.length) };
}
