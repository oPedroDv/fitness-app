import { Alert, Platform } from 'react-native';

/** Confirmação de ação destrutiva; na web usa o diálogo do navegador (Alert com botões não existe lá). */
export function confirm(title: string, message: string, action = 'Confirmar'): Promise<boolean> {
  if (Platform.OS === 'web') {
    return Promise.resolve(globalThis.confirm?.(`${title}\n\n${message}`) ?? false);
  }
  return new Promise((resolve) =>
    Alert.alert(title, message, [
      { text: 'Cancelar', style: 'cancel', onPress: () => resolve(false) },
      { text: action, style: 'destructive', onPress: () => resolve(true) },
    ]),
  );
}
