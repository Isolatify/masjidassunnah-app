import { LinearGradient } from 'expo-linear-gradient';
import { Image } from 'expo-image';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  StyleSheet,
  View,
} from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/providers/ThemeProvider';

/**
 * The launch screen: the masjid mark, the brand green and a spinner. It fades
 * away once fonts and saved settings are ready.
 */
export function AppSplash({ visible }: { visible: boolean }) {
  const { colors } = useAppTheme();
  const opacity = useRef(new Animated.Value(1)).current;
  const mark = useRef(new Animated.Value(0.92)).current;
  const [mounted, setMounted] = useState(true);

  useEffect(() => {
    Animated.timing(mark, {
      toValue: 1,
      duration: 520,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [mark]);

  useEffect(() => {
    if (visible) {
      setMounted(true);
      opacity.setValue(1);
      return;
    }
    Animated.timing(opacity, {
      toValue: 0,
      duration: 420,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) setMounted(false);
    });
  }, [visible, opacity]);

  if (!mounted) return null;

  return (
    <Animated.View
      pointerEvents={visible ? 'auto' : 'none'}
      style={[styles.fill, { opacity }]}
    >
      <LinearGradient
        colors={['#036B3B', '#02502C', '#012B19']}
        start={{ x: 0.15, y: 0 }}
        end={{ x: 0.85, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View pointerEvents="none" style={[styles.ring, styles.ringOuter]} />
      <View pointerEvents="none" style={[styles.ring, styles.ringInner]} />

      <Animated.View
        style={[styles.center, { transform: [{ scale: mark }] }]}
      >
        <Image
          source={require('@/assets/images/splash-icon.png')}
          style={styles.logo}
          contentFit="contain"
          accessibilityLabel="Masjid As-Sunnah logo"
        />
      </Animated.View>

      <View style={styles.spinner}>
        <ActivityIndicator size="small" color="#E8C97A" />
        <AppText variant="caption" color="rgba(255,255,255,0.62)">
          Masjid As-Sunnah
        </AppText>
      </View>

      <View style={styles.footer} pointerEvents="none">
        <View style={[styles.hairline, { backgroundColor: colors.heroHairline }]} />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fill: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: { alignItems: 'center', justifyContent: 'center' },
  logo: { width: 168, height: 168 },
  spinner: { position: 'absolute', bottom: 96, alignItems: 'center', gap: 14 },
  footer: {
    position: 'absolute',
    bottom: 48,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  hairline: { width: 46, height: 1.5, borderRadius: 2 },
  ring: {
    position: 'absolute',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(232, 201, 122, 0.16)',
  },
  ringOuter: { width: 420, height: 420 },
  ringInner: { width: 292, height: 292, borderColor: 'rgba(255,255,255,0.08)' },
});
