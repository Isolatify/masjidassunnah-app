import { RefreshCw } from 'lucide-react-native';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  PanResponder,
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { gutter, tabBarClearance } from '@/constants/spacing';
import { useAppTheme } from '@/providers/ThemeProvider';
import { AppText } from './AppText';
import { Glass } from './Glass';

type ScreenProps = {
  children: React.ReactNode;
  scroll?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
  contentStyle?: StyleProp<ViewStyle>;
  /** Extra bottom room for screens with a sticky footer. */
  bottomSpace?: number;
  horizontalPadding?: number;
};

const THRESHOLD = 58;
const MAX_PULL = 88;

export function Screen({
  children,
  scroll = true,
  refreshing = false,
  onRefresh,
  contentStyle,
  bottomSpace = 0,
  horizontalPadding = gutter,
}: ScreenProps) {
  const insets = useSafeAreaInsets();
  const { colors } = useAppTheme();
  const paddingTop = insets.top + 10;
  // A clear band under the last card so every page ends above the floating
  // tab bar on every phone (gesture bar or three-button nav). This is applied
  // after `contentStyle`, so a screen that sets its own paddingBottom still
  // cannot crowd the bar.
  const paddingBottom = tabBarClearance(insets.bottom, bottomSpace);

  const pull = useSharedValue(0);
  const scrollY = useRef(0);
  const dragging = useRef(false);
  const readyRef = useRef(false);
  const refreshRef = useRef(onRefresh);
  const busyRef = useRef(refreshing);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    refreshRef.current = onRefresh;
  }, [onRefresh]);

  useEffect(() => {
    busyRef.current = refreshing;
    if (refreshing) {
      pull.value = withTiming(THRESHOLD, { duration: 160 });
    } else if (!dragging.current) {
      pull.value = withSpring(0, { damping: 20, stiffness: 220 });
    }
  }, [refreshing, pull]);

  const responder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => false,
        onMoveShouldSetPanResponder: (_, gesture) =>
          Boolean(refreshRef.current) &&
          scrollY.current <= 0 &&
          gesture.dy > 6 &&
          Math.abs(gesture.dy) > Math.abs(gesture.dx) * 1.4,
        onMoveShouldSetPanResponderCapture: (_, gesture) =>
          Boolean(refreshRef.current) &&
          scrollY.current <= 0 &&
          gesture.dy > 6 &&
          Math.abs(gesture.dy) > Math.abs(gesture.dx) * 1.4,
        onPanResponderGrant: () => {
          dragging.current = true;
        },
        onPanResponderMove: (_, gesture) => {
          if (scrollY.current > 0) return;
          const distance = Math.min(
            MAX_PULL,
            Math.max(0, gesture.dy * 0.55),
          );
          pull.value = distance;
          const isReady = distance >= THRESHOLD;
          if (isReady !== readyRef.current) {
            readyRef.current = isReady;
            setReady(isReady);
          }
        },
        onPanResponderRelease: () => {
          const trigger = readyRef.current;
          dragging.current = false;
          readyRef.current = false;
          setReady(false);
          pull.value = withSpring(trigger ? THRESHOLD : 0, {
            damping: 18,
            stiffness: 220,
          });
          if (trigger && refreshRef.current && !busyRef.current) {
            try {
              const result = refreshRef.current();
              Promise.resolve(result).catch(() => undefined);
            } catch {
              // The screen will surface its own error state.
            }
          }
        },
        onPanResponderTerminate: () => {
          dragging.current = false;
          readyRef.current = false;
          setReady(false);
          pull.value = withSpring(0, { damping: 20, stiffness: 220 });
        },
      }),
    [pull],
  );

  const indicatorStyle = useAnimatedStyle(() => ({
    opacity: pull.value > 2 ? 1 : 0,
    transform: [{ translateY: pull.value - 48 }],
  }));

  const iconStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${pull.value * 3}deg` }],
  }));

  if (!scroll) {
    return (
      <View
        style={[
          styles.flex,
          {
            backgroundColor: colors.background,
            paddingTop,
            paddingBottom,
            paddingHorizontal: horizontalPadding,
          },
        ]}
      >
        <View style={styles.maxWidth}>{children}</View>
      </View>
    );
  }

  const showPull = Boolean(onRefresh);

  return (
    <View
      style={[styles.flex, { backgroundColor: colors.background }]}
      {...(showPull ? responder.panHandlers : {})}
    >
      {showPull ? (
        <Animated.View
          pointerEvents="none"
          style={[styles.pullWrap, { top: insets.top + 2 }, indicatorStyle]}
        >
          <Glass radius={22} variant="strong" style={styles.pullPill}>
            <View style={styles.pullRow}>
              {refreshing ? (
                <ActivityIndicator size="small" color={colors.primary} />
              ) : (
                <Animated.View style={iconStyle}>
                  <RefreshCw size={15} color={colors.primary} strokeWidth={2} />
                </Animated.View>
              )}
              <AppText variant="caption" color={colors.textSecondary}>
                {refreshing
                  ? 'Refreshing…'
                  : ready
                    ? 'Release to refresh'
                    : 'Pull to refresh'}
              </AppText>
            </View>
          </Glass>
        </Animated.View>
      ) : null}

      <ScrollView
        style={[styles.flex, { backgroundColor: colors.background }]}
        contentContainerStyle={[
          {
            paddingTop,
            paddingHorizontal: horizontalPadding,
            maxWidth: 620,
            width: '100%',
            alignSelf: 'center',
          },
          contentStyle,
          // Last, so no screen can pull its content under the floating bar.
          { paddingBottom },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        bounces={false}
        overScrollMode="never"
        scrollEventThrottle={16}
        onScroll={(event) => {
          scrollY.current = event.nativeEvent.contentOffset.y;
        }}
      >
        {children}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  maxWidth: { width: '100%', maxWidth: 620, alignSelf: 'center', flex: 1 },
  pullWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 20,
  },
  pullPill: {
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  pullRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
});
