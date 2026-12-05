import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

/** Vibração curta (série concluída) e de aviso (fim do descanso). Sem efeito na web. */
export const haptics = {
  tap() {
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  },
  done() {
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  },
};
