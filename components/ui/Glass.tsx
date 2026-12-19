import { BlurView } from 'expo-blur';
import {
  isLiquidGlassSupported,
  LiquidGlassView,
} from '@callstack/liquid-glass';
import {
  isGlassEffectAPIAvailable,
  isLiquidGlassAvailable,
} from 'expo-glass-effect';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useMemo, useState } from 'react';
import {
  AccessibilityInfo,
  Platform,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useAppTheme } from '@/providers/ThemeProvider';
import { glassTokens } from '@/theme/glass';

export type GlassVariant = 'subtle' | 'regular' | 'strong' | 'green';

type GlassProps = {
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  radius?: number;
  variant?: GlassVariant;
  /** Use the dark material even when the app is in light mode. */
  forceDark?: boolean;
  /**
   * Phone only. A curved (dome) edge reads like a real glass button on
   * press; flat keeps large surfaces calm.
   */
  curvature?: 'flat' | 'lens';
  /**
   * Let the material carry the page background. Off, the pane keeps an
   * opaque body (used for small pieces floating over unknown content).
   */
  clear?: boolean;
};

/**
 * iOS 26 and later can draw real Liquid Glass. Two ways to reach it:
 * `@callstack/liquid-glass` (the community view, also exposes a container that
 * merges glass, but iOS-only) and `expo-glass-effect` (Expo's own). Prefer the
 * Callstack view where it reports support, fall back to Expo's, and let every
 * other platform rebuild the optics below.
 */
function useNativeGlass(): boolean {
  return useMemo(() => {
    if (Platform.OS !== 'ios') return false;
    try {
      if (isLiquidGlassSupported) return true;
      return isLiquidGlassAvailable() && isGlassEffectAPIAvailable();
    } catch {
      return false;
    }
  }, []);
}

/**
 * The three numbers the liquid-glass engine shapes its rim with
 * (bilalgursen/liquid-glass, `engine.ts`): the bend falls off as
 * `pow(edge, bendCurve)` and reaches `edgeBand / 0.35` of the half size in
 * from the rim. Keeping the same curve here means the fallback lights its
 * edge the way the reference does instead of fading linearly.
 */
const BEND_CURVE = 1.6;
const BEND_DEPTH = 1;
const EDGE_BAND = 0.35;

/** Stops that follow t^1.6, so the rim light pools at the edge like the bend. */
const BEND_STOPS: [number, number, number, number, number] = [0, 0.14, 0.3, 0.52, 1];

/**
 * Liquid Glass.
 *
 * On iOS 26 the system material does the work (`LiquidGlassView` from
 * @callstack/liquid-glass, or Expo's `GlassView` where that reports support):
 * it samples the live backdrop, bends it at the rim and lights it from the
 * top-left, which no combination of static layers can copy. Everything else
 * gets the same optics rebuilt honestly, in this order:
 *
 *   1. a real blur of what is behind (16pt, saturated 1.5×),
 *   2. a translucent tint, thinner for `subtle`, denser for `strong`,
 *   3. a specular streak across the top-left,
 *   4. a warm/cool fringe where the rim bends the image,
 *   5. the rim shine: bright at the corners, fading through the long edges,
 *   6. a darker lower edge and a soft shadow, so the pane floats.
 *
 * When the phone asks for reduced transparency the material becomes a solid
 * surface instead of a blurred one, as the platform guidelines require.
 */
export function Glass({
  children,
  style,
  radius = 24,
  variant = 'regular',
  forceDark = false,
  curvature = 'flat',
  clear = true,
}: GlassProps) {
  const { isDark, colors } = useAppTheme();
  const dark = forceDark || isDark;
  const tokens = glassTokens[dark ? 'dark' : 'light'];
  const [nativeGlass] = useState(useNativeGlass);
  const [reduceTransparency, setReduceTransparency] = useState(false);

  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isReduceTransparencyEnabled()
      .then((enabled) => {
        if (alive) setReduceTransparency(enabled);
      })
      .catch(() => undefined);
    const subscription = AccessibilityInfo.addEventListener(
      'reduceTransparencyChanged',
      setReduceTransparency,
    );
    return () => {
      alive = false;
      subscription.remove();
    };
  }, []);

  const glass = !reduceTransparency;
  const tint =
    variant === 'green'
      ? tokens.greenTint
      : variant === 'strong'
        ? tokens.fillStrong
        : variant === 'subtle'
          ? tokens.fillSubtle
          : tokens.fill;
  const edge =
    variant === 'green'
      ? tokens.greenBorder
      : forceDark
        ? tokens.darkGlassBorder
        : tokens.border;
  const body = forceDark
    ? tokens.darkGlassFill
    : clear
      ? tint
      : dark
        ? '#122019'
        : '#FFFFFF';
  /**
   * How far in from the rim the bend is felt: the engine's edge band, as a
   * share of the pane. A lens pulls more of the pane than a flat tint does.
   */
  const bevelHeight = curvature === 'lens' ? '62%' : '52%';
  const shine =
    Platform.OS === 'android' || Platform.OS === 'ios'
      ? tokens.rimShine
      : tokens.rimShine * 0.8;
  const reachesIn = (EDGE_BAND / 0.35) * (BEND_DEPTH > 0 ? 1 : 0.6);

  return (
    <View
      style={[
        styles.wrap,
        {
          borderRadius: radius,
          borderColor: edge,
          borderWidth: tokens.borderWidth,
          shadowColor: tokens.shadow,
          shadowOpacity: reduceTransparency ? tokens.shadowOpacity * 0.8 : tokens.shadowOpacity,
          shadowRadius: tokens.shadowRadius,
          shadowOffset: { width: 0, height: tokens.shadowOffset },
          elevation: dark ? 10 : 8,
          backgroundColor: glass && clear ? 'transparent' : body,
        },
        style,
      ]}
    >
      {/* 1. The backdrop, sampled live. */}
      {nativeGlass ? (
        <LiquidGlassView
          style={[StyleSheet.absoluteFill, { borderRadius: radius }]}
          effect={clear ? 'clear' : 'regular'}
          interactive={curvature === 'lens'}
          tintColor={variant === 'green' ? tokens.greenTint : undefined}
          colorScheme={dark ? 'dark' : 'light'}
        />
      ) : glass && clear ? (
        <BlurView
          intensity={Platform.OS === 'android' ? (dark ? 40 : 52) : dark ? 46 : 62}
          tint={dark ? 'dark' : 'light'}
          experimentalBlurMethod="dimezisBlurView"
          style={[StyleSheet.absoluteFill, { borderRadius: radius, overflow: 'hidden' }]}
        />
      ) : null}

      {/* 2. Tint: the pane's own colour, still see-through. */}
      {glass && clear ? (
        <View
          pointerEvents="none"
          style={[StyleSheet.absoluteFill, { backgroundColor: body, borderRadius: radius }]}
        />
      ) : null}

      {glass ? (
        <>
          {/* 3. Specular streak from the light source. */}
          <LinearGradient
            pointerEvents="none"
            colors={[
              tokens.specular,
              Platform.OS === 'web' ? 'rgba(255,255,255,0)' : 'rgba(255,255,255,0.02)',
              'rgba(255,255,255,0)',
            ]}
            locations={[0, 0.42, 1]}
            start={{ x: 0.05, y: 0 }}
            end={{ x: 0.85, y: 1 }}
            style={[StyleSheet.absoluteFill, { borderRadius: radius, opacity: 0.86 }]}
          />

          {/* 4. Chromatic fringe: glass splits the image it bends. */}
          <LinearGradient
            pointerEvents="none"
            colors={[
              tokens.chromaticWarm,
              'rgba(255,255,255,0)',
              'rgba(255,255,255,0)',
              tokens.chromaticCool,
            ]}
            locations={[0, 0.22, 0.78, 1]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[StyleSheet.absoluteFill, { borderRadius: radius }]}
          />

          {/* 5. Rim light on the top half of the dome, falling off along the
              engine's bend curve rather than linearly. */}
          <LinearGradient
            pointerEvents="none"
            colors={[
              tokens.rim,
              tokens.rim,
              'rgba(255,255,255,0)',
              'rgba(255,255,255,0)',
              'rgba(255,255,255,0)',
            ]}
            locations={BEND_STOPS}
            style={[
              styles.topBevel,
              {
                height: bevelHeight,
                borderTopLeftRadius: radius,
                borderTopRightRadius: radius,
                opacity: shine * (0.5 + reachesIn * 0.5),
              },
            ]}
          />

          {/* 6. The caustic: light the bent rim drops just inside the bottom
              edge, the brightest thing in real glass after the specular. */}
          <LinearGradient
            pointerEvents="none"
            colors={['rgba(255,255,255,0)', tokens.caustic, 'rgba(255,255,255,0)']}
            locations={[0, 0.72, 1]}
            style={[
              styles.causticBand,
              {
                borderBottomLeftRadius: radius,
                borderBottomRightRadius: radius,
              },
            ]}
          />

          {/* 6b. The dark line under the top edge: the sheet has thickness. */}
          <LinearGradient
            pointerEvents="none"
            colors={[tokens.innerEdge, 'rgba(0,0,0,0)']}
            style={[
              styles.topBevel,
              {
                height: 10,
                borderTopLeftRadius: radius,
                borderTopRightRadius: radius,
                opacity: 0.7,
              },
            ]}
          />

          {/* 7. The lower edge, where the sheet gathers shadow. */}
          <LinearGradient
            pointerEvents="none"
            colors={['rgba(0,0,0,0)', tokens.lowerEdge]}
            style={[
              styles.bottomBevel,
              {
                borderBottomLeftRadius: radius,
                borderBottomRightRadius: radius,
              },
            ]}
          />

          {/* Hairline: brightest across the top and down the left, the way a
              lit rim falls off as it turns away from the light. */}
          <View
            pointerEvents="none"
            style={[
              StyleSheet.absoluteFill,
              {
                borderRadius: radius,
                borderTopWidth: StyleSheet.hairlineWidth,
                borderLeftWidth: StyleSheet.hairlineWidth,
                borderTopColor: tokens.rim,
                borderLeftColor: tokens.rim,
                borderRightColor: 'rgba(255,255,255,0)',
                borderBottomColor: 'rgba(255,255,255,0)',
                opacity: 0.75,
              },
            ]}
          />
        </>
      ) : (
        <View
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            { borderRadius: radius, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border },
          ]}
        />
      )}

      <View style={styles.content}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    shadowOpacity: 1,
  },
  topBevel: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
  },
  causticBand: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '26%',
  },
  bottomBevel: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '32%',
  },
  content: {
    flexGrow: 1,
    position: 'relative',
    zIndex: 1,
  },
});
