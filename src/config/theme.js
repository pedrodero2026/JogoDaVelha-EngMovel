import { DefaultTheme } from 'react-native-paper';

export const theme = {
  ...DefaultTheme,
  roundness: 10,
  colors: {
    ...DefaultTheme.colors,
    primary: '#4B3FD8',
    accent: '#FF6B6B',
    background: '#F4F3FF',
  },
};

export const markColors = { X: '#4B3FD8', O: '#FF6B6B' };
