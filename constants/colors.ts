/**
 * Brand palette derived from the Masjid As-Sunnah website
 * (masjidassunnah.vercel.app): deep Islamic green, warm parchment neutrals
 * and a restrained gold accent used only for small details.
 */

export const brand = {
  green: '#026839',
  greenDeep: '#014A29',
  greenInk: '#042C1B',
  greenSoft: '#E9F1EC',
  gold: '#C7A84B',
  goldDeep: '#9A7F34',
  parchment: '#F5F7F3',
} as const;

export type ColorScheme = 'light' | 'dark';

export type Palette = {
  background: string;
  surface: string;
  surfaceMuted: string;
  surfaceElevated: string;
  primary: string;
  primaryStrong: string;
  onPrimary: string;
  primarySoft: string;
  primaryBorder: string;
  gold: string;
  goldSoft: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  border: string;
  borderStrong: string;
  danger: string;
  dangerSoft: string;
  skeleton: string;
  heroFrom: string;
  heroTo: string;
  heroText: string;
  heroMuted: string;
  heroHairline: string;
  overlay: string;
  tabBar: string;
  tabInactive: string;
  tabActive: string;
  tabActiveSoft: string;
  shadow: string;
};

export const palettes: Record<ColorScheme, Palette> = {
  light: {
    background: '#F5F7F3',
    surface: '#FFFFFF',
    surfaceMuted: '#F0F4EF',
    surfaceElevated: '#FFFFFF',
    primary: brand.green,
    primaryStrong: brand.greenDeep,
    onPrimary: '#FFFFFF',
    primarySoft: '#E9F1EC',
    primaryBorder: 'rgba(2, 104, 57, 0.18)',
    gold: brand.goldDeep,
    goldSoft: '#F5EEDC',
    text: '#0B1512',
    textSecondary: '#46564E',
    textMuted: '#75857C',
    border: '#E4E9E2',
    borderStrong: '#D3DCD2',
    danger: '#B42318',
    dangerSoft: '#FEF3F2',
    skeleton: '#E8EEE6',
    heroFrom: '#036B3B',
    heroTo: '#013A21',
    heroText: '#FFFFFF',
    heroMuted: 'rgba(255, 255, 255, 0.74)',
    heroHairline: 'rgba(199, 168, 75, 0.45)',
    overlay: 'rgba(5, 24, 14, 0.55)',
    tabBar: '#FFFFFF',
    tabInactive: '#75857C',
    tabActive: brand.green,
    tabActiveSoft: '#E9F1EC',
    shadow: '#06140F',
  },
  dark: {
    background: '#07110D',
    surface: '#0E1B15',
    surfaceMuted: '#122019',
    surfaceElevated: '#13231C',
    primary: '#5FC79A',
    primaryStrong: '#0B2C1D',
    onPrimary: '#042015',
    primarySoft: 'rgba(95, 199, 154, 0.13)',
    primaryBorder: 'rgba(95, 199, 154, 0.24)',
    gold: '#D8BE74',
    goldSoft: 'rgba(216, 190, 116, 0.12)',
    text: '#F1F5F1',
    textSecondary: '#AAB9B0',
    textMuted: '#7F9188',
    border: '#1D2B24',
    borderStrong: '#2A3B31',
    danger: '#FF8A7A',
    dangerSoft: 'rgba(255, 138, 122, 0.12)',
    skeleton: '#17261F',
    heroFrom: '#0C3D26',
    heroTo: '#06190F',
    heroText: '#FFFFFF',
    heroMuted: 'rgba(255, 255, 255, 0.7)',
    heroHairline: 'rgba(216, 190, 116, 0.42)',
    overlay: 'rgba(2, 12, 7, 0.6)',
    tabBar: '#0E1B15',
    tabInactive: '#7F9188',
    tabActive: '#5FC79A',
    tabActiveSoft: 'rgba(95, 199, 154, 0.13)',
    shadow: '#000000',
  },
};

export const gradients = {
  hero: [palettes.light.heroFrom, palettes.light.heroTo] as const,
  heroDark: [palettes.dark.heroFrom, palettes.dark.heroTo] as const,
  photoScrim: ['rgba(4, 20, 12, 0)', 'rgba(4, 20, 12, 0.78)'] as const,
};
