import type { ViewStyle } from 'react-native';

export const cardShadow = (isDark: boolean) =>
  ({
    shadowColor: '#06140F',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: isDark ? 0 : 0.06,
    shadowRadius: 18,
    elevation: isDark ? 0 : 2,
  }) as ViewStyle;
