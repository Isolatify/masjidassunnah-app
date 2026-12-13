import { BlurView } from 'expo-blur';
import {
  GlassView,
  isGlassEffectAPIAvailable,
  isLiquidGlassAvailable,
} from 'expo-glass-effect';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import {
  Platform,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { glassTokens } from '@/theme/glass';
import { useAppTheme } from '@/providers/ThemeProvider';

export type GlassVariant = 'subtle' | 'regular' | 'strong' | 'green';

type GlassProps = {
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  radius?: number;
  variant?: GlassVariant;
  /** Use the dark material even when the app is in light mode. */
  forceDark?: boolean;
  /**
   * Android only. A curved (dome) edge reads like a real glass button on
   * press; flat keeps large surfaces calm.
   */
  curvature?: 'flat' | 'lens';
};

/**
 * Liquid glass. iOS uses Apple's own material (`GlassView`). Android has no
 * system glass, so the same photo-physical stack is rebuilt from layers:
 * a translucent tinted body, a bevel that bends light at the rim, a bright
 * specular streak, a faint chromatic fringe and a soft drop shadow — the
 * recipe used by WebGL liquid-glass libraries, drawn with gradients.
 */
export function Glass({
  children,
  style,
  radius = 24,
  variant = 'regular',
  forceDark = false,
  curvature = 'flat',
}: GlassProps) {
  const { isDark, colors } = useAppTheme();
  const dark = forceDark || isDark;
  const tokens = glassTokens[dark ? 'dark' : 'light'];
  const [nativeGlass] = useState(() => {
    if (Platform.OS !== 'ios') return false;
    try {
      return isLiquidGlassAvailable() && isGlassEffectAPIAvailable();
    } catch {
      return false;
    }
  });

  const fill =
    variant === 'strong'
      ? tokens.fillStrong
      : variant === 'subtle'
        ? tokens.fillSubtle
        : variant === 'green'
          ? tokens.greenFill
          : tokens.fill;

  const bevel = curvature === 'lens' ? 12 : 7;

  return (
    <View
      style={[
        styles.wrap,
        {
          borderRadius: radius,
          borderColor:
            variant === 'green' ? tokens.greenBorder : tokens.border,
          shadowColor: tokens.shadow,
          backgroundColor:
            Platform.OS === 'android'
              ? dark
                ? 'rgba(16, 32, 24, 0.72)'
                : 'rgba(255, 255, 255, 0.66)'
              : 'transparent',
        },
        style,
      ]}
    >
      {nativeGlass ? (
        <GlassView
          glassEffectStyle="regular"
          tintColor={variant === 'green' ? colors.primarySoft : undefined}
          colorScheme={dark ? 'dark' : 'light'}
          style={[StyleSheet.absoluteFill, { borderRadius: radius }]}
        />
      ) : Platform.OS !== 'android' ? (
        <BlurView
          intensity={dark ? 34 : 46}
          tint={dark ? 'dark' : 'light'}
          style={[StyleSheet.absoluteFill, { borderRadius: radius }]}
        />
      ) : null}

      {/* Tinted body. */}
      <View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          { backgroundColor: fill, borderRadius: radius },
        ]}
      />

      {Platform.OS === 'android' ? (
        <>
          {/* Bevel: the body curves away from the light at the rim. */}
          <LinearGradient
            pointerEvents="none"
            colors={[
              tokens.chromaticWarm,
              'rgba(255,255,255,0)',
              'rgba(255,255,255,0)',
              tokens.chromaticCool,
            ]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[StyleSheet.absoluteFill, { borderRadius: radius }]}
          />
          <LinearGradient
            pointerEvents="none"
            colors={[tokens.rim, 'rgba(255,255,255,0)']}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={[
              styles.bevelTop,
              { borderTopLeftRadius: radius, borderTopRightRadius: radius },
            ]}
          />
          <LinearGradient
            pointerEvents="none"
            colors={['rgba(0,0,0,0)', tokens.lowerEdge]}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={[
              styles.bevelBottom,
              {
                borderBottomLeftRadius: radius,
                borderBottomRightRadius: radius,
              },
            ]}
          />
          {/* Specular streak: the reflection of a light source. */}
          <LinearGradient
            pointerEvents="none"
            colors={['rgba(255,255,255,0)', tokens.specular, 'rgba(255,255,255,0)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[StyleSheet.absoluteFill, { borderRadius: radius, opacity: 0.9 }]}
          />
          <View
            pointerEvents="none"
            style={[
              StyleSheet.absoluteFill,
              {
                borderRadius: radius,
                borderWidth: StyleSheet.hairlineWidth * 2,
                borderTopColor: tokens.rim,
                borderLeftColor: tokens.rim,
                borderRightColor: 'rgba(255,255,255,0.04)',
                borderBottomColor: 'rgba(255,255,255,0.06)',
              },
            ]}
          />
        </>
      ) : (
        <>
          <LinearGradient
            pointerEvents="none"
            colors={[tokens.rim, 'rgba(255,255,255,0)']}
            start={{ x: 0.1, y: 0 }}
            end={{ x: 0.65, y: 1 }}
            style={[styles.highlight, { borderRadius: radius }]}
          />
          <View
            pointerEvents="none"
            style={[styles.lowerEdge, { backgroundColor: tokens.lowerEdge }]}
          />
        </>
      )}

      <View style={styles.content}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderWidth: StyleSheet.hairlineWidth,
    shadowOpacity: 0.9,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  highlight: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    height: '50%',
    opacity: 0.5,
  },
  bevelTop: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    height: '42%',
    opacity: 0.55,
  },
  bevelBottom: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '34%',
  },
  lowerEdge: {
    position: 'absolute',
    left: '8%',
    right: '8%',
    bottom: 0,
    height: StyleSheet.hairlineWidth,
  },
  content: {
    flexGrow: 1,
    position: 'relative',
    zIndex: 1,
  },
});
