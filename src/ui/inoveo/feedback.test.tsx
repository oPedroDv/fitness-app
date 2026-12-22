import { act, fireEvent, render, renderHook, screen } from '@testing-library/react-native';
import { Text } from 'react-native';

import { useHoldRepeat } from './feedback';
import { Press } from './press';

describe('segurar − / + repete', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('repete enquanto segura e para ao soltar', async () => {
    const step = jest.fn(() => true);
    const { result } = await renderHook(() => useHoldRepeat(step));
    await act(async () => {
      result.current.onLongPress();
      jest.advanceTimersByTime(330);
    });
    expect(step).toHaveBeenCalledTimes(4);
    await act(async () => {
      result.current.onPressOut();
      jest.advanceTimersByTime(1000);
    });
    expect(step).toHaveBeenCalledTimes(4);
  });

  it('para sozinho quando o valor chega ao limite', async () => {
    const step = jest.fn(() => false);
    const { result } = await renderHook(() => useHoldRepeat(step));
    await act(async () => {
      result.current.onLongPress();
      jest.advanceTimersByTime(1000);
    });
    expect(step).toHaveBeenCalledTimes(1);
  });
});

describe('Press', () => {
  it('chama a ação e os eventos de quem usa; desabilitado não chama', async () => {
    const onPress = jest.fn();
    const onPressIn = jest.fn();
    const { rerender } = await render(
      <Press onPress={onPress} onPressIn={onPressIn} haptic="light" accessibilityRole="button" accessibilityLabel="Ir">
        <Text>Ir</Text>
      </Press>,
    );
    await fireEvent(screen.getByRole('button'), 'pressIn');
    await fireEvent.press(screen.getByRole('button'));
    expect(onPressIn).toHaveBeenCalled();
    expect(onPress).toHaveBeenCalledTimes(1);
    await rerender(
      <Press onPress={onPress} disabled accessibilityRole="button" accessibilityLabel="Ir">
        <Text>Ir</Text>
      </Press>,
    );
    await fireEvent.press(screen.getByRole('button'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
