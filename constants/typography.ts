import type { TextStyle } from 'react-native';

export const fonts = {
  regular: 'Poppins_400Regular',
  medium: 'Poppins_500Medium',
  semibold: 'Poppins_600SemiBold',
  bold: 'Poppins_700Bold',
  arabic: 'ReemKufi_400Regular',
  arabicMedium: 'ReemKufi_500Medium',
} as const;

type TypeToken = TextStyle & { fontSize: number; lineHeight: number };

/**
 * Type scale: a tight display range, comfortable body copy and an
 * uppercase letter-spaced label used for section eyebrows.
 */
export const type = {
  display: {
    fontFamily: fonts.semibold,
    fontSize: 32,
    lineHeight: 38,
    letterSpacing: -0.8,
  } as TypeToken,
  title: {
    fontFamily: fonts.semibold,
    fontSize: 26,
    lineHeight: 32,
    letterSpacing: -0.5,
  } as TypeToken,
  heading: {
    fontFamily: fonts.semibold,
    fontSize: 20,
    lineHeight: 27,
    letterSpacing: -0.3,
  } as TypeToken,
  subheading: {
    fontFamily: fonts.semibold,
    fontSize: 16,
    lineHeight: 22,
    letterSpacing: -0.2,
  } as TypeToken,
  body: {
    fontFamily: fonts.regular,
    fontSize: 15,
    lineHeight: 23,
    letterSpacing: 0,
  } as TypeToken,
  bodyMedium: {
    fontFamily: fonts.medium,
    fontSize: 15,
    lineHeight: 23,
    letterSpacing: 0,
  } as TypeToken,
  small: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 19,
    letterSpacing: 0,
  } as TypeToken,
  smallMedium: {
    fontFamily: fonts.medium,
    fontSize: 13,
    lineHeight: 19,
    letterSpacing: 0,
  } as TypeToken,
  caption: {
    fontFamily: fonts.regular,
    fontSize: 11,
    lineHeight: 15,
    letterSpacing: 0.2,
  } as TypeToken,
  label: {
    fontFamily: fonts.medium,
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
  } as TypeToken,
  button: {
    fontFamily: fonts.semibold,
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0.1,
  } as TypeToken,
  numeric: {
    fontFamily: fonts.semibold,
    fontSize: 40,
    lineHeight: 44,
    letterSpacing: -1.4,
    fontVariant: ['tabular-nums'],
  } as TypeToken,
  /** Arabic script uses Reem Kufi for its geometric Kufic voice. */
  arabic: {
    fontFamily: fonts.arabic,
    fontSize: 15,
    lineHeight: 24,
    letterSpacing: 0,
  } as TypeToken,
  arabicMedium: {
    fontFamily: fonts.arabicMedium,
    fontSize: 17,
    lineHeight: 26,
    letterSpacing: 0,
  } as TypeToken,
} as const;
