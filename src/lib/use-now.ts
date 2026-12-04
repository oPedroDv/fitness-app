import { useEffect, useState } from 'react';

/** Hora atual, atualizada a cada `intervalMs` (ex.: tempo decorrido da sessão em andamento). */
export function useNow(intervalMs = 30_000): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(timer);
  }, [intervalMs]);
  return now;
}
