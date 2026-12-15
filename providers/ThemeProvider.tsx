import {
  createContext,
  useContext,
  useMemo,
  type ReactNode,
} from 'react';
import { useColorScheme } from 'react-native';
import { palettes, type ColorScheme, type Palette } from '@/constants/colors';
import { useSettings } from './SettingsProvider';

type ThemeContextValue = {
  colors: Palette;
  scheme: ColorScheme;
  isDark: boolean;
  /** Text multiplier from the Text Size setting. 15pt is 1.0. */
  textScale: number;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const { settings } = useSettings();
  const systemScheme = useColorScheme();

  const value = useMemo<ThemeContextValue>(() => {
    const scheme: ColorScheme =
      settings.themeMode === 'system'
        ? systemScheme === 'dark'
          ? 'dark'
          : 'light'
        : settings.themeMode;
    const rawScale = {
      tiny: 0.85,
      small: 0.93,
      auto: 1,
      large: 1.12,
      'super-large': 1.25,
      custom: 1,
    }[settings.textSizeMode];
    return {
      colors: palettes[scheme],
      scheme,
      isDark: scheme === 'dark',
      textScale: Math.min(2.2, Math.max(0.88, rawScale)),
    };
  }, [settings.themeMode, settings.textSize, settings.textSizeMode, systemScheme]);

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useAppTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useAppTheme must be used inside ThemeProvider');
  }
  return context;
}
