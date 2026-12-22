const dayMonth = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long' });

/** "Hoje", "Ontem" ou "9 de dezembro". */
export function whenLabel(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  const start = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((start(new Date()) - start(d)) / 86_400_000);
  return diff === 0 ? 'Hoje' : diff === 1 ? 'Ontem' : dayMonth.format(d);
}
