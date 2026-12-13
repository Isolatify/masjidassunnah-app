/** A single 4pt rhythm keeps every screen in the same cadence. */
export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  '2xl': 32,
  '3xl': 40,
  '4xl': 48,
  '5xl': 64,
} as const;

export const radius = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 22,
  '2xl': 28,
  pill: 999,
} as const;

/** Horizontal page gutter used by every tab screen. */
export const gutter = 20;

/** Room above the floating tab bar so content is never hidden. */
export const tabBarSpace = 112;
