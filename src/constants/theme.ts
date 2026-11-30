import { Platform } from 'react-native';

// Single dark theme
export const colors = {
  bg: '#0B0F14',
  surface: '#131A22',
  surfaceAlt: '#1A232E',
  border: '#2A3848',
  text: '#E6EDF3',
  muted: '#A3B1BF',
  accent: '#2DD4BF',
  onAccent: '#04201C',
  danger: '#F87171',
  warning: '#FBBF24',
  info: '#60A5FA',
  success: '#4ADE80',
};

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 };

export const mono = Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' });

// Apple and Google both recommend touch targets of at least 44pt.
export const MIN_TOUCH = 44;
