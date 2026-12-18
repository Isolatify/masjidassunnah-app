import type { ColorScheme } from '@/constants/colors';

/**
 * Liquid Glass optics.
 *
 * The numbers come from a real-time glass tuner: a blurred backdrop that is
 * pushed in saturation, a translucent tint, a white specular rim that thins
 * toward the middle of each edge, a darker lower edge where the sheet gathers
 * light, and a faint warm/cool fringe where the rim bends the image. iOS 26
 * draws this natively; everywhere else the same stack is rebuilt from layers,
 * so the material reads as glass instead of a flat tinted box.
 */
export const glassTokens: Record<
  ColorScheme,
  {
    /** How far the backdrop is blurred, in points. */
    blur: number;
    /** Backdrop saturation, as a multiplier. */
    saturation: number;
    /** Tint laid over the blurred backdrop. */
    fill: string;
    fillStrong: string;
    fillSubtle: string;
    /** Outer edge: a hairline of white in light, a soft haze in dark. */
    border: string;
    borderWidth: number;
    /** Rim shine, brightest at the corners and on the top edge. */
    rim: string;
    rimShine: number;
    lowerEdge: string;
    shadow: string;
    shadowOpacity: number;
    shadowRadius: number;
    shadowOffset: number;
    elevated: string;
    greenFill: string;
    greenTint: string;
    greenBorder: string;
    /** Bright specular reflection and faint colour fringing at the rim. */
    specular: string;
    chromaticWarm: string;
    chromaticCool: string;
    /**
     * The light the bent rim gathers and drops just inside the bottom edge
     * (the engine's caustic), and the dark line under the top edge that makes
     * the sheet read as having thickness.
     */
    caustic: string;
    innerEdge: string;
    /** Glass over a photo or a green hero: white text stays legible. */
    darkGlassFill: string;
    darkGlassBorder: string;
  }
> = {
  light: {
    blur: 16,
    saturation: 1.5,
    fill: 'rgba(255, 255, 255, 0.62)',
    fillStrong: 'rgba(255, 255, 255, 0.82)',
    fillSubtle: 'rgba(255, 255, 255, 0.42)',
    border: 'rgba(255, 255, 255, 0.72)',
    borderWidth: 0.5,
    rim: 'rgba(255, 255, 255, 0.95)',
    rimShine: 0.3,
    lowerEdge: 'rgba(6, 30, 19, 0.10)',
    shadow: 'rgba(4, 26, 16, 0.22)',
    shadowOpacity: 1,
    shadowRadius: 22,
    shadowOffset: 10,
    elevated: 'rgba(255, 255, 255, 0.28)',
    greenFill: 'rgba(2, 104, 57, 0.12)',
    greenTint: 'rgba(2, 104, 57, 0.16)',
    greenBorder: 'rgba(2, 104, 57, 0.26)',
    specular: 'rgba(255, 255, 255, 0.42)',
    chromaticWarm: 'rgba(255, 216, 176, 0.16)',
    chromaticCool: 'rgba(158, 214, 255, 0.16)',
    caustic: 'rgba(255, 255, 255, 0.20)',
    innerEdge: 'rgba(6, 30, 19, 0.10)',
    darkGlassFill: 'rgba(10, 30, 20, 0.34)',
    darkGlassBorder: 'rgba(255, 255, 255, 0.20)',
  },
  dark: {
    blur: 16,
    saturation: 1.5,
    fill: 'rgba(26, 42, 34, 0.66)',
    fillStrong: 'rgba(30, 48, 39, 0.82)',
    fillSubtle: 'rgba(26, 42, 34, 0.45)',
    border: 'rgba(255, 255, 255, 0.14)',
    borderWidth: 0.5,
    rim: 'rgba(255, 255, 255, 0.30)',
    rimShine: 0.13,
    lowerEdge: 'rgba(0, 0, 0, 0.34)',
    shadow: 'rgba(0, 0, 0, 0.55)',
    shadowOpacity: 1,
    shadowRadius: 24,
    shadowOffset: 12,
    elevated: 'rgba(255, 255, 255, 0.06)',
    greenFill: 'rgba(95, 199, 154, 0.14)',
    greenTint: 'rgba(95, 199, 154, 0.18)',
    greenBorder: 'rgba(95, 199, 154, 0.30)',
    specular: 'rgba(255, 255, 255, 0.18)',
    chromaticWarm: 'rgba(255, 216, 176, 0.08)',
    chromaticCool: 'rgba(158, 214, 255, 0.10)',
    caustic: 'rgba(255, 255, 255, 0.10)',
    innerEdge: 'rgba(0, 0, 0, 0.28)',
    darkGlassFill: 'rgba(6, 22, 14, 0.44)',
    darkGlassBorder: 'rgba(255, 255, 255, 0.16)',
  },
};
