import type { ColorScheme } from '@/constants/colors';

/**
 * Liquid-glass material tokens. Apple's material is a stack: a blurred
 * backdrop, a translucent tint, a bright specular rim and a darker lower edge.
 * The native iOS 26 glass is used where available; elsewhere the same stack
 * is approximated with these values.
 */
export const glassTokens: Record<
  ColorScheme,
  {
    fill: string;
    fillStrong: string;
    fillSubtle: string;
    border: string;
    rim: string;
    lowerEdge: string;
    shadow: string;
    greenFill: string;
    greenBorder: string;
    /** Android: bright specular reflection and faint colour fringing. */
    specular: string;
    chromaticWarm: string;
    chromaticCool: string;
  }
> = {
  light: {
    fill: 'rgba(255, 255, 255, 0.54)',
    fillStrong: 'rgba(255, 255, 255, 0.78)',
    fillSubtle: 'rgba(255, 255, 255, 0.34)',
    border: 'rgba(255, 255, 255, 0.72)',
    rim: 'rgba(255, 255, 255, 0.9)',
    lowerEdge: 'rgba(7, 32, 20, 0.08)',
    shadow: 'rgba(5, 24, 14, 0.18)',
    greenFill: 'rgba(2, 104, 57, 0.13)',
    greenBorder: 'rgba(2, 104, 57, 0.24)',
    specular: 'rgba(255, 255, 255, 0.30)',
    chromaticWarm: 'rgba(255, 214, 170, 0.10)',
    chromaticCool: 'rgba(150, 214, 255, 0.10)',
  },
  dark: {
    fill: 'rgba(18, 34, 26, 0.55)',
    fillStrong: 'rgba(22, 40, 31, 0.78)',
    fillSubtle: 'rgba(22, 40, 31, 0.34)',
    border: 'rgba(255, 255, 255, 0.16)',
    rim: 'rgba(255, 255, 255, 0.34)',
    lowerEdge: 'rgba(0, 0, 0, 0.36)',
    shadow: 'rgba(0, 0, 0, 0.5)',
    greenFill: 'rgba(95, 199, 154, 0.16)',
    greenBorder: 'rgba(95, 199, 154, 0.28)',
    specular: 'rgba(255, 255, 255, 0.16)',
    chromaticWarm: 'rgba(255, 214, 170, 0.07)',
    chromaticCool: 'rgba(150, 214, 255, 0.08)',
  },
};
