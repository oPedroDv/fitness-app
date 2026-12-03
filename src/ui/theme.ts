import { useColorScheme } from 'react-native';

const light = {
  background: '#F6F7F9',
  card: '#FFFFFF',
  text: '#14161A',
  muted: '#5F6670',
  border: '#DADDE2',
  primary: '#1F6FEB',
  primaryText: '#FFFFFF',
  danger: '#C62828',
  success: '#2E7D32',
  selected: '#E3EDFD',
};

const dark: typeof light = {
  background: '#0E1013',
  card: '#181B20',
  text: '#F1F3F5',
  muted: '#A2A9B3',
  border: '#2C3138',
  primary: '#5B9BFF',
  primaryText: '#0E1013',
  danger: '#EF6B6B',
  success: '#6FCF73',
  selected: '#1D2C45',
};

export type Colors = typeof light;

export function useColors(): Colors {
  return useColorScheme() === 'dark' ? dark : light;
}

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 } as const;
export const radius = 10;
