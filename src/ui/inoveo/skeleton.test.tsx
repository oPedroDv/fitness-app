import { renderHook } from '@testing-library/react-native';

import { useContentLoad } from './skeleton';

const load = (pending: boolean) => renderHook(({ p }: { p: boolean }) => useContentLoad(p), { initialProps: { p: pending } });

describe('carregamento de conteúdo (microinteração 5)', () => {
  it('o esqueleto ocupa o lugar enquanto carrega e sai quando os dados chegam', async () => {
    const { result, rerender } = await load(true);
    expect(result.current.skeleton).toBe(true);
    await rerender({ p: false });
    expect(result.current.skeleton).toBe(false);
  });

  it('a entrada em sequência só acontece quando a tela abriu carregando', async () => {
    expect((await load(true)).result.current.animate).toBe(true);
    expect((await load(false)).result.current.animate).toBe(false);
  });

  it('um novo carregamento (outro filtro) mantém a decisão de animar da abertura', async () => {
    const { result, rerender } = await load(false);
    await rerender({ p: true });
    expect(result.current).toEqual({ skeleton: true, animate: false });
  });
});
