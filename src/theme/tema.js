import { MD3LightTheme } from 'react-native-paper';

export const tema = {
  ...MD3LightTheme,
  roundness: 4,
  colors: {
    ...MD3LightTheme.colors,
    primary: '#5B3FD9',
    primaryContainer: '#E7E0FF',
    secondary: '#00A389',
    secondaryContainer: '#C8F5EA',
    background: '#F7F5FF',
  },
};

export const corStatus = {
  sucesso: '#00A389',
  erro: '#E5484D',
  aviso: '#F2994A',
};
